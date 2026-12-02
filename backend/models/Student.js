const mongoose = require('mongoose');

const markSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [60, 'Subject name cannot exceed 60 characters'],
    },
    score: {
      type: Number,
      required: [true, 'Score is required'],
      min: [0, 'Score cannot be less than 0'],
      max: [100, 'Score cannot exceed 100'],
    },
  },
  { _id: false }
);

const computeAverageMarks = (marks) => {
  if (!Array.isArray(marks) || marks.length === 0) return 0;
  const total = marks.reduce((sum, item) => sum + Number(item.score || 0), 0);
  return Number((total / marks.length).toFixed(2));
};

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please provide a valid email address',
      ],
    },
    marks: {
      type: [markSchema],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one subject mark is required',
      },
    },
    averageMarks: {
      type: Number,
      default: 0,
      index: true,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

studentSchema.index({ name: 'text', rollNumber: 'text', email: 'text' });

studentSchema.pre('save', function syncAverage(next) {
  this.averageMarks = computeAverageMarks(this.marks);
  next();
});

studentSchema.pre('findOneAndUpdate', function syncAverageOnUpdate(next) {
  const update = this.getUpdate();
  if (update) {
    if (Array.isArray(update.marks)) {
      update.averageMarks = computeAverageMarks(update.marks);
    } else if (update.$set && Array.isArray(update.$set.marks)) {
      update.$set.averageMarks = computeAverageMarks(update.$set.marks);
    }
  }
  next();
});

module.exports = mongoose.model('Student', studentSchema);
module.exports.computeAverageMarks = computeAverageMarks;
