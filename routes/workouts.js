const express = require('express');
const { body, validationResult } = require('express-validator');
const { WorkoutSchedule, WorkoutLog } = require('../models/Workout');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/workouts/schedule
// @desc    Get user's workout schedule
// @access  Private
router.get('/schedule', protect, async (req, res) => {
  try {
    let schedule = await WorkoutSchedule.findOne({ user: req.user._id });

    if (!schedule) {
      // Create default empty schedule
      schedule = await WorkoutSchedule.create({
        user: req.user._id,
        schedule: {
          Monday: { day: 'Monday', type: 'rest', exercises: [] },
          Tuesday: { day: 'Tuesday', type: 'rest', exercises: [] },
          Wednesday: { day: 'Wednesday', type: 'rest', exercises: [] },
          Thursday: { day: 'Thursday', type: 'rest', exercises: [] },
          Friday: { day: 'Friday', type: 'rest', exercises: [] },
          Saturday: { day: 'Saturday', type: 'rest', exercises: [] },
          Sunday: { day: 'Sunday', type: 'rest', exercises: [] }
        }
      });
    }

    res.json({
      schedule: schedule.schedule,
      name: schedule.name,
      updatedAt: schedule.updatedAt
    });
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({
      error: 'Server error getting workout schedule'
    });
  }
});

// @route   PUT /api/workouts/schedule
// @desc    Update user's workout schedule
// @access  Private
router.put('/schedule', protect, [
  body('schedule')
    .isObject()
    .withMessage('Schedule must be an object'),
  body('name')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Schedule name too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { schedule, name } = req.body;

    // Validate schedule structure
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const validTypes = ['push', 'pull', 'legs', 'cardio', 'fullbody', 'rest'];

    for (const day of validDays) {
      if (!schedule[day]) {
        return res.status(400).json({
          error: `Missing schedule for ${day}`
        });
      }

      if (!validTypes.includes(schedule[day].type)) {
        return res.status(400).json({
          error: `Invalid workout type for ${day}`
        });
      }

      // Validate exercises
      if (schedule[day].exercises && Array.isArray(schedule[day].exercises)) {
        for (const exercise of schedule[day].exercises) {
          if (!exercise.name || !exercise.sets || !exercise.reps) {
            return res.status(400).json({
              error: `Invalid exercise data for ${day}`
            });
          }
        }
      }
    }

    const updatedSchedule = await WorkoutSchedule.findOneAndUpdate(
      { user: req.user._id },
      {
        schedule,
        name: name || 'My Workout Schedule'
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: 'Workout schedule updated successfully',
      schedule: updatedSchedule.schedule,
      name: updatedSchedule.name
    });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({
      error: 'Server error updating workout schedule'
    });
  }
});

// @route   POST /api/workouts/log
// @desc    Log a completed workout
// @access  Private
router.post('/log', protect, [
  body('date')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('day')
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Invalid day'),
  body('type')
    .isIn(['push', 'pull', 'legs', 'cardio', 'fullbody', 'rest'])
    .withMessage('Invalid workout type'),
  body('exercises')
    .isArray()
    .withMessage('Exercises must be an array'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 600 })
    .withMessage('Duration must be between 1 and 600 minutes'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { date, day, type, exercises, duration, notes, rating } = req.body;

    // Validate exercises
    for (const exercise of exercises) {
      if (!exercise.name || !exercise.sets || !exercise.reps) {
        return res.status(400).json({
          error: 'Each exercise must have name, sets, and reps'
        });
      }
    }

    const workoutLog = await WorkoutLog.create({
      user: req.user._id,
      date: new Date(date),
      day,
      type,
      exercises,
      duration,
      notes,
      rating
    });

    res.status(201).json({
      message: 'Workout logged successfully',
      workout: workoutLog
    });
  } catch (error) {
    console.error('Log workout error:', error);
    res.status(500).json({
      error: 'Server error logging workout'
    });
  }
});

// @route   GET /api/workouts/logs
// @desc    Get user's workout logs
// @access  Private
router.get('/logs', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    const query = { user: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const logs = await WorkoutLog.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await WorkoutLog.countDocuments(query);

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get workout logs error:', error);
    res.status(500).json({
      error: 'Server error getting workout logs'
    });
  }
});

// @route   GET /api/workouts/stats
// @desc    Get workout statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const totalWorkouts = await WorkoutLog.countDocuments({ user: req.user._id });
    const recentWorkouts = await WorkoutLog.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(30)
      .select('date type duration rating');

    // Calculate workout frequency
    const workoutDays = recentWorkouts.length;
    const totalDays = 30; // Last 30 days
    const frequency = totalDays > 0 ? (workoutDays / totalDays) * 100 : 0;

    // Calculate average duration
    const totalDuration = recentWorkouts.reduce((sum, workout) => sum + (workout.duration || 0), 0);
    const avgDuration = workoutDays > 0 ? totalDuration / workoutDays : 0;

    // Calculate average rating
    const ratedWorkouts = recentWorkouts.filter(w => w.rating);
    const avgRating = ratedWorkouts.length > 0
      ? ratedWorkouts.reduce((sum, w) => sum + w.rating, 0) / ratedWorkouts.length
      : 0;

    res.json({
      stats: {
        totalWorkouts,
        recentWorkouts: workoutDays,
        frequency: Math.round(frequency * 10) / 10,
        avgDuration: Math.round(avgDuration * 10) / 10,
        avgRating: Math.round(avgRating * 10) / 10
      }
    });
  } catch (error) {
    console.error('Get workout stats error:', error);
    res.status(500).json({
      error: 'Server error getting workout statistics'
    });
  }
});

module.exports = router;