import mongoose from 'mongoose';

const aiJobSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['xray', 'ppe', 'fall'], default: 'xray' },
    status: { type: String, enum: ['queued', 'done', 'error'], default: 'queued' },
    inputLabel: String,
    result: mongoose.Schema.Types.Mixed,
    requestedBy: String,
  },
  { timestamps: true }
);

export const AiJob = mongoose.model('AiJob', aiJobSchema);
