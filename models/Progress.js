const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  chest: Number,
  waist: Number,
  arms: Number,
  thighs: Number,
  calves: Number,
  shoulders: Number,
  neck: Number,
  hips: Number
}, { _id: false });

const personalRecordSchema = new mongoose.Schema({
  exercise: {
    type: String,
    required: true,
    trim: true
  },
  weight: {
    type: Number,
    required: true,
    min: 0
  },
  reps: {
    type: Number,
    default: 1,
    min: 1
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: String
}, { _id: false });

const progressEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  bodyWeight: {
    type: Number,
    min: 0
  },
  bodyFat: {
    type: Number,
    min: 0,
    max: 100
  },
  measurements: measurementSchema,
  personalRecords: [personalRecordSchema],
  notes: {
    type: String,
    maxlength: 1000
  },
  photos: [{
    url: String,
    caption: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Index for efficient queries
progressEntrySchema.index({ user: 1, date: -1 });

const waterIntakeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: () => new Date().toDateString()
  },
  glasses: {
    type: Number,
    default: 0,
    min: 0,
    max: 20
  },
  goal: {
    type: Number,
    default: 8,
    min: 1,
    max: 20
  }
}, {
  timestamps: true
});

// Compound index for user and date
waterIntakeSchema.index({ user: 1, date: 1 }, { unique: true });

const sleepLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  hours: {
    type: Number,
    required: true,
    min: 0,
    max: 24
  },
  quality: {
    type: String,
    required: true,
    enum: ['Excellent 😴', 'Good 🙂', 'Average 😐', 'Poor 😴']
  },
  notes: String
}, {
  timestamps: true
});

// Index for efficient queries
sleepLogSchema.index({ user: 1, date: -1 });

const cardioLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  activity: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  }, // in minutes
  distance: Number, // in km
  calories: {
    type: Number,
    min: 0
  },
  heartRate: {
    average: Number,
    max: Number
  },
  notes: String
}, {
  timestamps: true
});

// Index for efficient queries
cardioLogSchema.index({ user: 1, date: -1 });

module.exports = {
  ProgressEntry: mongoose.model('ProgressEntry', progressEntrySchema),
  WaterIntake: mongoose.model('WaterIntake', waterIntakeSchema),
  SleepLog: mongoose.model('SleepLog', sleepLogSchema),
  CardioLog: mongoose.model('CardioLog', cardioLogSchema)
};