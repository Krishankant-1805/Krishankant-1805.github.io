const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/stats
// @desc    Get user fitness statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const user = req.user;

    // Calculate BMI if height and weight are available
    let bmi = null;
    let bmiCategory = null;
    if (user.profile.height && user.profile.weight) {
      bmi = user.profile.weight / Math.pow(user.profile.height / 100, 2);
      if (bmi < 18.5) bmiCategory = 'Underweight';
      else if (bmi < 25) bmiCategory = 'Normal';
      else if (bmi < 30) bmiCategory = 'Overweight';
      else bmiCategory = 'Obese';
    }

    // Calculate TDEE (Total Daily Energy Expenditure)
    let tdee = null;
    if (user.profile.height && user.profile.weight && user.profile.age && user.profile.gender) {
      const bmr = user.profile.gender === 'male'
        ? 10 * user.profile.weight + 6.25 * user.profile.height - 5 * user.profile.age + 5
        : 10 * user.profile.weight + 6.25 * user.profile.height - 5 * user.profile.age - 161;

      const activityMultipliers = {
        sedentary: 1.2,
        lightly_active: 1.375,
        moderately_active: 1.55,
        very_active: 1.725,
        extremely_active: 1.9
      };

      tdee = Math.round(bmr * (activityMultipliers[user.profile.activityLevel] || 1.55));
    }

    res.json({
      stats: {
        bmi: bmi ? Math.round(bmi * 10) / 10 : null,
        bmiCategory,
        tdee,
        calorieGoal: user.profile.calorieGoal || 2500,
        profile: user.profile,
        preferences: user.preferences
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      error: 'Server error getting statistics'
    });
  }
});

// @route   PUT /api/users/calorie-goal
// @desc    Update user's calorie goal
// @access  Private
router.put('/calorie-goal', protect, [
  body('calorieGoal')
    .isInt({ min: 500, max: 10000 })
    .withMessage('Calorie goal must be between 500 and 10000')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { calorieGoal } = req.body;

    await User.findByIdAndUpdate(req.user._id, {
      'profile.calorieGoal': calorieGoal
    });

    res.json({
      message: 'Calorie goal updated successfully',
      calorieGoal
    });
  } catch (error) {
    console.error('Update calorie goal error:', error);
    res.status(500).json({
      error: 'Server error updating calorie goal'
    });
  }
});

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', protect, [
  body('preferences')
    .isObject()
    .withMessage('Preferences must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { preferences } = req.body;

    // Validate preference values
    const validUnits = {
      weight: ['kg', 'lbs'],
      height: ['cm', 'ft'],
      distance: ['km', 'miles']
    };

    if (preferences.units) {
      for (const [unit, value] of Object.entries(preferences.units)) {
        if (validUnits[unit] && !validUnits[unit].includes(value)) {
          return res.status(400).json({
            error: `Invalid value for ${unit} unit`
          });
        }
      }
    }

    if (preferences.theme && !['light', 'dark'].includes(preferences.theme)) {
      return res.status(400).json({
        error: 'Theme must be either light or dark'
      });
    }

    await User.findByIdAndUpdate(req.user._id, { preferences });

    res.json({
      message: 'Preferences updated successfully',
      preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      error: 'Server error updating preferences'
    });
  }
});

module.exports = router;