/** Fallback mémoire si MongoDB indisponible — démo locale. */
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

export function createMemoryStore() {
  const users = [];
  const patients = [];
  const devices = [];
  const alerts = [];
  const aiJobs = [];

  async function seed() {
    if (users.length) return;
    const passwordHash = await bcrypt.hash('HospitAI2026!', 8);
    users.push(
      { _id: 'u1', email: 'admin@hospitai.tn', passwordHash, name: 'Admin Hôpital', role: 'admin' },
      { _id: 'u2', email: 'doctor@hospitai.tn', passwordHash, name: 'Dr. Ben Ali', role: 'doctor' },
      { _id: 'u3', email: 'nurse@hospitai.tn', passwordHash, name: 'Inf. Trabelsi', role: 'nurse' }
    );
    patients.push(
      {
        _id: 'p1',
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
        _id: 'p2',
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
        _id: 'p3',
        code: 'PAT-1003',
        firstName: 'Karim',
        lastName: 'Mansouri',
        room: 'C-07',
        bed: '1',
        status: 'admitted',
        diagnosis: 'Observation',
        vitalsLatest: { heartRate: 72, spo2: 98, temperature: 36.6, bloodPressure: '118/76', updatedAt: new Date() },
      }
    );
    devices.push(
      { deviceId: 'ESP32-WARD-A12', type: 'esp32', room: 'A-12', patientCode: 'PAT-1001', status: 'online', lastSeenAt: new Date(), lastPayload: { vitals: patients[0].vitalsLatest } },
      { deviceId: 'STM32-ICU-B03', type: 'stm32', room: 'B-03', patientCode: 'PAT-1002', status: 'alert', lastSeenAt: new Date(), lastPayload: { vitals: patients[1].vitalsLatest } }
    );
    alerts.push({
      _id: 'a1',
      type: 'vital',
      severity: 'critical',
      message: 'SpO2 bas — PAT-1002 (89%)',
      patientCode: 'PAT-1002',
      deviceId: 'STM32-ICU-B03',
      acknowledged: false,
      createdAt: new Date(),
    });
  }

  return {
    mode: 'memory',
    seed,
    findUserByEmail: (email) => users.find((u) => u.email === email.toLowerCase()) || null,
    listPatients: () => [...patients],
    getPatient: (code) => patients.find((p) => p.code === code) || null,
    listDevices: () => [...devices],
    listAlerts: () => [...alerts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    ackAlert: (id) => {
      const a = alerts.find((x) => x._id === id);
      if (a) a.acknowledged = true;
      return a;
    },
    createAiJob: (job) => {
      const row = { _id: randomUUID(), status: 'queued', createdAt: new Date(), ...job };
      aiJobs.unshift(row);
      return row;
    },
    updateAiJob: (id, patch) => {
      const j = aiJobs.find((x) => x._id === id);
      if (j) Object.assign(j, patch);
      return j;
    },
    listAiJobs: () => [...aiJobs],
    upsertDeviceFromMqtt: (deviceId, payload, kind) => {
      let d = devices.find((x) => x.deviceId === deviceId);
      if (!d) {
        d = { deviceId, type: payload.type || 'esp32', room: payload.room, patientCode: payload.patientCode };
        devices.push(d);
      }
      d.status = kind === 'alert' ? 'alert' : 'online';
      d.lastSeenAt = new Date();
      d.lastPayload = payload;
      if (payload.patientCode && payload.vitals) {
        const p = patients.find((x) => x.code === payload.patientCode);
        if (p) p.vitalsLatest = { ...payload.vitals, updatedAt: new Date() };
      }
      if (kind === 'alert' || payload.alert) {
        alerts.unshift({
          _id: randomUUID(),
          type: 'iot',
          severity: payload.severity || 'warning',
          message: payload.message || `Alerte IoT ${deviceId}`,
          patientCode: payload.patientCode,
          deviceId,
          acknowledged: false,
          createdAt: new Date(),
          meta: payload,
        });
      }
    },
    stats: () => ({
      patients: patients.length,
      critical: patients.filter((p) => p.status === 'critical').length,
      devicesOnline: devices.filter((d) => d.status === 'online').length,
      devicesAlert: devices.filter((d) => d.status === 'alert').length,
      openAlerts: alerts.filter((a) => !a.acknowledged).length,
      aiJobs: aiJobs.length,
      mode: 'memory',
    }),
  };
}
