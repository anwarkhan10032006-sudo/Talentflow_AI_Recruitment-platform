const mongoose = require('mongoose');

const projectTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  },
  { _id: true }
);

const personalProjectSchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    techStack: [{ type: String, trim: true }],
    objectives: [{ type: String, trim: true }],
    skillsTargeted: [{ type: String, trim: true }],
    tasks: [projectTaskSchema],
    deadline: {
      type: Date,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Idea', 'Planning', 'In Progress', 'Completed'],
      default: 'In Progress',
    },
    repositoryUrl: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

personalProjectSchema.pre('save', function (next) {
  if (this.tasks && this.tasks.length > 0) {
    const completedCount = this.tasks.filter((t) => t.completed).length;
    this.progress = Math.round((completedCount / this.tasks.length) * 100);
    if (this.progress === 100 && this.status !== 'Completed') {
      this.status = 'Completed';
      this.completedAt = new Date();
    }
  }
  next();
});

module.exports = mongoose.model('PersonalProject', personalProjectSchema);
