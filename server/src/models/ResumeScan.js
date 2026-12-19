import mongoose from 'mongoose';

const resumeScanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    jobRoleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobRole',
      required: [true, 'Job role reference is required'],
    },
    heuristicScore: {
      type: Number,
      required: [true, 'Heuristic score is required'],
      min: [0, 'Heuristic score must be at least 0'],
      max: [100, 'Heuristic score must not exceed 100'],
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    feedback: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

resumeScanSchema.index({ userId: 1, createdAt: -1 });

const ResumeScan = mongoose.model('ResumeScan', resumeScanSchema);

export default ResumeScan;
