const express = require('express');
const { body, validationResult } = require('express-validator');
const { ProgressEntry, WaterIntake, SleepLog, CardioLog } = require('../models/Progress');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/progress
// @desc    Add a progress entry
// @access  Private
router.post('/', protect, [
  body('bodyWeight')
    .optional()
    .isFloat({ min: 20, max: 500 })
    .withMessage('Body weight must be between 20 and 500 kg'),
  body('bodyFat')
    .optional()
    .isFloat({ min: 1, max: 50 })
    .withMessage('Body fat must be between 1 and 50 percent'),
  body('measurements.chest')
    .optional()
    .isFloat({ min: 50, max: 200 })
    .withMessage('Chest measurement must be between 50 and 200 cm'),
  body('measurements.waist')
    .optional()
    .isFloat({ min: 40, max: 200 })
    .withMessage('Waist measurement must be between 40 and 200 cm'),
  body('measurements.arms')
    .optional()
    .isFloat({ min: 15, max: 60 })
    .withMessage('Arm measurement must be between 15 and 60 cm'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const progressData = {
      ...req.body,
      user: req.user._id
    };

    if (progressData.date) {
      progressData.date = new Date(progressData.date);
    }

    const progress = await ProgressEntry.create(progressData);

    res.status(201).json({
      message: 'Progress entry added successfully',
      progress
    });
  } catch (error) {
    console.error('Add progress error:', error);
    res.status(500).json({
      error: 'Server error adding progress entry'
    });
  }
});

// @route   GET /api/progress
// @desc    Get user's progress entries
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, startDate, endDate } = req.query;

    let query = { user: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const progress = await ProgressEntry.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await ProgressEntry.countDocuments(query);

    res.json({
      progress,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      error: 'Server error getting progress entries'
    });
  }
});

// @route   PUT /api/progress/:id
// @desc    Update a progress entry
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const progress = await ProgressEntry.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!progress) {
      return res.status(404).json({
        error: 'Progress entry not found'
      });
    }

    const updates = { ...req.body };
    Object.keys(updates).forEach(key => {
      if (updates[key] === undefined) delete updates[key];
    });

    const updatedProgress = await ProgressEntry.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Progress entry updated successfully',
      progress: updatedProgress
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      error: 'Server error updating progress entry'
    });
  }
});

// @route   DELETE /api/progress/:id
// @desc    Delete a progress entry
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const progress = await ProgressEntry.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!progress) {
      return res.status(404).json({
        error: 'Progress entry not found'
      });
    }

    res.json({
      message: 'Progress entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete progress error:', error);
    res.status(500).json({
      error: 'Server error deleting progress entry'
    });
  }
});

// WATER INTAKE ROUTES

// @route   GET /api/progress/water
// @desc    Get water intake for today
// @access  Private
router.get('/water', protect, async (req, res) => {
  try {
    const today = new Date().toDateString();

    let waterIntake = await WaterIntake.findOne({
      user: req.user._id,
      date: today
    });

    if (!waterIntake) {
      waterIntake = await WaterIntake.create({
        user: req.user._id,
        date: today,
        glasses: 0,
        goal: 8
      });
    }

    res.json({
      waterIntake: {
        glasses: waterIntake.glasses,
        goal: waterIntake.goal,
        date: waterIntake.date
      }
    });
  } catch (error) {
    console.error('Get water intake error:', error);
    res.status(500).json({
      error: 'Server error getting water intake'
    });
  }
});

// @route   PUT /api/progress/water
// @desc    Update water intake
// @access  Private
router.put('/water', protect, [
  body('glasses')
    .isInt({ min: 0, max: 20 })
    .withMessage('Glasses must be between 0 and 20'),
  body('goal')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Goal must be between 1 and 20')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const today = new Date().toDateString();
    const { glasses, goal } = req.body;

    const waterIntake = await WaterIntake.findOneAndUpdate(
      { user: req.user._id, date: today },
      { glasses, goal },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: 'Water intake updated successfully',
      waterIntake: {
        glasses: waterIntake.glasses,
        goal: waterIntake.goal,
        date: waterIntake.date
      }
    });
  } catch (error) {
    console.error('Update water intake error:', error);
    res.status(500).json({
      error: 'Server error updating water intake'
    });
  }
});

// SLEEP LOG ROUTES

// @route   POST /api/progress/sleep
// @desc    Log sleep
// @access  Private
router.post('/sleep', protect, [
  body('hours')
    .isFloat({ min: 0, max: 24 })
    .withMessage('Hours must be between 0 and 24'),
  body('quality')
    .isIn(['Excellent 😴', 'Good 🙂', 'Average 😐', 'Poor 😴'])
    .withMessage('Invalid sleep quality'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const sleepData = {
      ...req.body,
      user: req.user._id,
      date: req.body.date ? new Date(req.body.date) : new Date()
    };

    const sleepLog = await SleepLog.create(sleepData);

    res.status(201).json({
      message: 'Sleep logged successfully',
      sleep: sleepLog
    });
  } catch (error) {
    console.error('Log sleep error:', error);
    res.status(500).json({
      error: 'Server error logging sleep'
    });
  }
});

// @route   GET /api/progress/sleep
// @desc    Get sleep logs
// @access  Private
router.get('/sleep', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    let query = { user: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const sleepLogs = await SleepLog.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await SleepLog.countDocuments(query);

    // Calculate average sleep
    const recentLogs = await SleepLog.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(30);

    const avgHours = recentLogs.length > 0
      ? recentLogs.reduce((sum, log) => sum + log.hours, 0) / recentLogs.length
      : 0;

    res.json({
      sleepLogs,
      stats: {
        averageHours: Math.round(avgHours * 10) / 10,
        totalEntries: total
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get sleep logs error:', error);
    res.status(500).json({
      error: 'Server error getting sleep logs'
    });
  }
});

// CARDIO LOG ROUTES

// @route   POST /api/progress/cardio
// @desc    Log cardio session
// @access  Private
router.post('/cardio', protect, [
  body('activity')
    .isLength({ min: 1, max: 100 })
    .withMessage('Activity name must be between 1 and 100 characters'),
  body('duration')
    .isInt({ min: 1, max: 600 })
    .withMessage('Duration must be between 1 and 600 minutes'),
  body('distance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('calories')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Calories must be a positive number'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const cardioData = {
      ...req.body,
      user: req.user._id,
      date: req.body.date ? new Date(req.body.date) : new Date()
    };

    const cardioLog = await CardioLog.create(cardioData);

    res.status(201).json({
      message: 'Cardio session logged successfully',
      cardio: cardioLog
    });
  } catch (error) {
    console.error('Log cardio error:', error);
    res.status(500).json({
      error: 'Server error logging cardio'
    });
  }
});

// @route   GET /api/progress/cardio
// @desc    Get cardio logs
// @access  Private
router.get('/cardio', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    let query = { user: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const cardioLogs = await CardioLog.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await CardioLog.countDocuments(query);

    res.json({
      cardioLogs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get cardio logs error:', error);
    res.status(500).json({
      error: 'Server error getting cardio logs'
    });
  }
});

module.exports = router;