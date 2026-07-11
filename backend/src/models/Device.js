import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['esp32', 'stm32', 'gateway'], required: true },
    room: String,
    patientCode: String,
    status: { type: String, enum: ['online', 'offline', 'alert'], default: 'offline' },
    lastSeenAt: Date,
    lastPayload: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

export const Device = mongoose.model('Device', deviceSchema);
