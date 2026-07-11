import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    firstName: String,
    lastName: String,
    birthDate: Date,
    room: String,
    bed: String,
    status: {
      type: String,
      enum: ['admitted', 'stable', 'critical', 'discharged'],
      default: 'admitted',
    },
    diagnosis: String,
    vitalsLatest: {
      heartRate: Number,
      spo2: Number,
      temperature: Number,
      bloodPressure: String,
      updatedAt: Date,
    },
  },
  { timestamps: true }
);

export const Patient = mongoose.model('Patient', patientSchema);
