const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  calories: {
    type: Number,
    required: true,
    min: 0
  },
  protein: {
    type: Number,
    required: true,
    min: 0
  },
  carbs: {
    type: Number,
    required: true,
    min: 0
  },
  fat: {
    type: Number,
    required: true,
    min: 0
  },
  time: {
    type: String,
    required: true,
    match: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  date: {
    type: Date,
    required: true
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'other'],
    default: 'other'
  },
  quantity: {
    type: Number,
    default: 1,
    min: 0.1
  },
  unit: {
    type: String,
    default: 'serving'
  }
}, {
  timestamps: true
});

// Index for efficient queries
mealSchema.index({ user: 1, date: -1 });
mealSchema.index({ user: 1, date: 1, time: 1 });

const foodDatabaseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Protein', 'Carbs', 'Fats', 'Dairy', 'Veggies', 'Fruits', 'Other']
  },
  calories: {
    type: Number,
    required: true,
    min: 0
  },
  protein: {
    type: Number,
    required: true,
    min: 0
  },
  carbs: {
    type: Number,
    required: true,
    min: 0
  },
  fat: {
    type: Number,
    required: true,
    min: 0
  },
  servingSize: {
    type: String,
    default: '100g'
  },
  unit: {
    type: String,
    default: 'per 100g'
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search
foodDatabaseSchema.index({ name: 'text', category: 1 });

module.exports = {
  Meal: mongoose.model('Meal', mealSchema),
  FoodDatabase: mongoose.model('FoodDatabase', foodDatabaseSchema)
};