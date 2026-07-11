import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { Patient } from './models/Patient.js';
import { Device } from './models/Device.js';
import { Alert } from './models/Alert.js';

export async function seedMongo() {
  const passwordHash = await bcrypt.hash('HospitAI2026!', 8);
  const users = [
    { email: 'admin@hospitai.tn', passwordHash, name: 'Admin Hôpital', role: 'admin' },
    { email: 'doctor@hospitai.tn', passwordHash, name: 'Dr. Ben Ali', role: 'doctor' },
    { email: 'nurse@hospitai.tn', passwordHash, name: 'Inf. Trabelsi', role: 'nurse' },
  ];
  for (const u of users) {
    await User.updateOne({ email: u.email }, u, { upsert: true });
  }

  const patients = [
    {
      code: 'PAT-1001',
      firstName: 'Amine',
      lastName: 'Gharbi',
      room: 'A-12',
      bed: '1',
      status: 'stable',
      diagnosis: 'Surveillance post-op',
      vitalsLatest: { heartRate: 78, spo2: 97, temperature: 36.8, bloodPressure: '120/80', updatedAt: new Date() },
    },
    {
      code: 'PAT-1002',
      firstName: 'Sara',
      lastName: 'Jebali',
      room: 'B-03',
      bed: '2',
      status: 'critical',
      diagnosis: 'Insuffisance respiratoire',
      vitalsLatest: { heartRate: 112, spo2: 89, temperature: 38.4, bloodPressure: '95/60', updatedAt: new Date() },
    },
    {
      code: 'PAT-1003',
      firstName: 'Karim',
      lastName: 'Mansouri',
      room: 'C-07',
      bed: '1',
      status: 'admitted',
      diagnosis: 'Observation',
      vitalsLatest: { heartRate: 72, spo2: 98, temperature: 36.6, bloodPressure: '118/76', updatedAt: new Date() },
    },
  ];
  for (const p of patients) {
    await Patient.updateOne({ code: p.code }, p, { upsert: true });
  }

  await Device.updateOne(
    { deviceId: 'ESP32-WARD-A12' },
    {
      deviceId: 'ESP32-WARD-A12',
      type: 'esp32',
      room: 'A-12',
      patientCode: 'PAT-1001',
      status: 'online',
      lastSeenAt: new Date(),
    },
    { upsert: true }
  );
  await Device.updateOne(
    { deviceId: 'STM32-ICU-B03' },
    {
      deviceId: 'STM32-ICU-B03',
      type: 'stm32',
      room: 'B-03',
      patientCode: 'PAT-1002',
      status: 'alert',
      lastSeenAt: new Date(),
    },
    { upsert: true }
  );

  const count = await Alert.countDocuments();
  if (count === 0) {
    await Alert.create({
      type: 'vital',
      severity: 'critical',
      message: 'SpO2 bas — PAT-1002 (89%)',
      patientCode: 'PAT-1002',
      deviceId: 'STM32-ICU-B03',
    });
  }

  console.log('[seed] MongoDB prêt');
}
