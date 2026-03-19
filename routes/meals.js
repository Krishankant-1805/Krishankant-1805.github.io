const express = require('express');
const { body, validationResult } = require('express-validator');
const { Meal, FoodDatabase } = require('../models/Meal');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/meals
// @desc    Add a new meal
// @access  Private
router.post('/', protect, [
  body('name')
    .isLength({ min: 1, max: 200 })
    .withMessage('Meal name must be between 1 and 200 characters'),
  body('calories')
    .isFloat({ min: 0 })
    .withMessage('Calories must be a positive number'),
  body('protein')
    .isFloat({ min: 0 })
    .withMessage('Protein must be a positive number'),
  body('carbs')
    .isFloat({ min: 0 })
    .withMessage('Carbs must be a positive number'),
  body('fat')
    .isFloat({ min: 0 })
    .withMessage('Fat must be a positive number'),
  body('time')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format'),
  body('date')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('mealType')
    .optional()
    .isIn(['breakfast', 'lunch', 'dinner', 'snack', 'other'])
    .withMessage('Invalid meal type'),
  body('quantity')
    .optional()
    .isFloat({ min: 0.1 })
    .withMessage('Quantity must be greater than 0')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const mealData = {
      ...req.body,
      user: req.user._id,
      date: new Date(req.body.date)
    };

    const meal = await Meal.create(mealData);

    res.status(201).json({
      message: 'Meal added successfully',
      meal
    });
  } catch (error) {
    console.error('Add meal error:', error);
    res.status(500).json({
      error: 'Server error adding meal'
    });
  }
});

// @route   GET /api/meals
// @desc    Get user's meals for a specific date or date range
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { date, startDate, endDate, page = 1, limit = 50 } = req.query;

    let query = { user: req.user._id };

    if (date) {
      const targetDate = new Date(date);
      query.date = {
        $gte: new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()),
        $lt: new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1)
      };
    } else if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const meals = await Meal.find(query)
      .sort({ date: -1, time: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await Meal.countDocuments(query);

    // Calculate daily totals if querying for a specific date
    let dailyTotals = null;
    if (date) {
      const dayMeals = await Meal.find(query);
      dailyTotals = dayMeals.reduce((totals, meal) => ({
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        carbs: totals.carbs + meal.carbs,
        fat: totals.fat + meal.fat
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    }

    res.json({
      meals,
      dailyTotals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({
      error: 'Server error getting meals'
    });
  }
});

// @route   PUT /api/meals/:id
// @desc    Update a meal
// @access  Private
router.put('/:id', protect, [
  body('name')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Meal name must be between 1 and 200 characters'),
  body('calories')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Calories must be a positive number'),
  body('protein')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Protein must be a positive number'),
  body('carbs')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Carbs must be a positive number'),
  body('fat')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Fat must be a positive number'),
  body('time')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format'),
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

    const meal = await Meal.findOne({ _id: req.params.id, user: req.user._id });

    if (!meal) {
      return res.status(404).json({
        error: 'Meal not found'
      });
    }

    const updates = { ...req.body };
    if (updates.date) updates.date = new Date(updates.date);

    Object.keys(updates).forEach(key => {
      if (updates[key] === undefined) delete updates[key];
    });

    const updatedMeal = await Meal.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Meal updated successfully',
      meal: updatedMeal
    });
  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({
      error: 'Server error updating meal'
    });
  }
});

// @route   DELETE /api/meals/:id
// @desc    Delete a meal
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const meal = await Meal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!meal) {
      return res.status(404).json({
        error: 'Meal not found'
      });
    }

    res.json({
      message: 'Meal deleted successfully'
    });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({
      error: 'Server error deleting meal'
    });
  }
});

// @route   GET /api/meals/nutrition/totals
// @desc    Get nutrition totals for a date range
// @access  Private
router.get('/nutrition/totals', protect, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'startDate and endDate are required'
      });
    }

    const meals = await Meal.find({
      user: req.user._id,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    });

    const totals = meals.reduce((acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
      meals: acc.meals + 1
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, meals: 0 });

    // Calculate averages
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
    const averages = {
      calories: Math.round((totals.calories / days) * 10) / 10,
      protein: Math.round((totals.protein / days) * 10) / 10,
      carbs: Math.round((totals.carbs / days) * 10) / 10,
      fat: Math.round((totals.fat / days) * 10) / 10
    };

    res.json({
      totals,
      averages,
      period: {
        startDate,
        endDate,
        days
      }
    });
  } catch (error) {
    console.error('Get nutrition totals error:', error);
    res.status(500).json({
      error: 'Server error getting nutrition totals'
    });
  }
});

// @route   GET /api/meals/foods/search
// @desc    Search food database
// @access  Private
router.get('/foods/search', protect, async (req, res) => {
  try {
    const { q, category, page = 1, limit = 20 } = req.query;

    let query = {};

    if (q) {
      query.$text = { $search: q };
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    const foods = await FoodDatabase.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await FoodDatabase.countDocuments(query);

    res.json({
      foods,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Search foods error:', error);
    res.status(500).json({
      error: 'Server error searching foods'
    });
  }
});

module.exports = router;