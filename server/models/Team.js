const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      maxlength: [100, 'Team name cannot exceed 100 characters'],
    },
    department: {
      type: String,
      default: 'Engineering',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    purpose: {
      type: String,
      default: '',
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    tags: [{ type: String, trim: true }],
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    projects: [
      {
        name: { type: String, required: true },
        status: { type: String, enum: ['Active', 'Completed', 'Planning', 'On Hold'], default: 'Active' },
        description: { type: String, default: '' },
      },
    ],
    responsibilities: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

teamSchema.index({ organization: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Team', teamSchema);
