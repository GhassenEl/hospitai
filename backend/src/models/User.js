import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'doctor', 'nurse', 'reception', 'patient'],
      default: 'nurse',
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
