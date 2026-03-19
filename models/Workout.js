const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  sets: {
    type: String,
    required: true
  },
  reps: {
    type: String,
    required: true
  },
  weight: {
    type: String,
    default: '—'
  },
  rest: {
    type: String,
    default: '90'
  },
  completed: {
    type: Boolean,
    default: false
  },
  actualSets: [{
    reps: Number,
    weight: Number,
    completed: { type: Boolean, default: false }
  }]
}, { _id: false });

const workoutDaySchema = new mongoose.Schema({
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  type: {
    type: String,
    required: true,
    enum: ['push', 'pull', 'legs', 'cardio', 'fullbody', 'rest']
  },
  exercises: [exerciseSchema],
  completed: {
    type: Boolean,
    default: false
  },
  completedAt: Date
}, { _id: false });

const workoutLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  type: {
    type: String,
    enum: ['push', 'pull', 'legs', 'cardio', 'fullbody', 'rest']
  },
  exercises: [exerciseSchema],
  duration: Number, // in minutes
  notes: String,
  rating: {
    type: Number,
    min: 1,
    max: 5
  }
}, {
  timestamps: true
});

// Index for efficient queries
workoutLogSchema.index({ user: 1, date: -1 });

const workoutScheduleSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  name: {
    type: String,
    default: 'My Workout Schedule'
  },
  schedule: {
    Monday: workoutDaySchema,
    Tuesday: workoutDaySchema,
    Wednesday: workoutDaySchema,
    Thursday: workoutDaySchema,
    Friday: workoutDaySchema,
    Saturday: workoutDaySchema,
    Sunday: workoutDaySchema
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = {
  WorkoutSchedule: mongoose.model('WorkoutSchedule', workoutScheduleSchema),
  WorkoutLog: mongoose.model('WorkoutLog', workoutLogSchema)
};