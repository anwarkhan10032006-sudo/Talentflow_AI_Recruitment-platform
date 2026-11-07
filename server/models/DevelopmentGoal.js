const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    dueDate: { type: Date },
  },
  { _id: true }
);

const developmentGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Technical Skill',
        'Leadership',
        'Architecture',
        'Communication',
        'Certification',
        'Domain Knowledge',
        'Other',
      ],
      default: 'Technical Skill',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    targetDate: {
      type: Date,
    },
    relatedSkills: [{ type: String, trim: true }],
    milestones: [milestoneSchema],
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed', 'Deferred'],
      default: 'In Progress',
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-calculate progress if milestones exist
developmentGoalSchema.pre('save', function (next) {
  if (this.milestones && this.milestones.length > 0) {
    const completedCount = this.milestones.filter((m) => m.completed).length;
    this.progress = Math.round((completedCount / this.milestones.length) * 100);
    if (this.progress === 100 && this.status !== 'Completed') {
      this.status = 'Completed';
      this.completedAt = new Date();
    }
  }
  next();
});

module.exports = mongoose.model('DevelopmentGoal', developmentGoalSchema);
