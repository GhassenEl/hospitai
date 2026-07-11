import mqtt from 'mqtt';
import { Device } from '../models/Device.js';
import { Patient } from '../models/Patient.js';
import { Alert } from '../models/Alert.js';

let client = null;

export function getMqttClient() {
  return client;
}

export function startMqtt(memory = null) {
  const url = process.env.MQTT_URL || 'mqtt://127.0.0.1:1883';
  client = mqtt.connect(url, {
    clientId: `hospitai-api-${Math.random().toString(16).slice(2, 8)}`,
    reconnectPeriod: 3000,
  });

  client.on('connect', () => {
    console.log(`[mqtt] connected ${url}`);
    client.subscribe(['hospitai/iot/+/telemetry', 'hospitai/iot/+/alert']);
  });

  client.on('error', (err) => {
    console.warn('[mqtt] error:', err.message);
  });

  client.on('message', async (topic, buf) => {
    try {
      const payload = JSON.parse(buf.toString());
      const parts = topic.split('/');
      const deviceId = parts[2];
      const kind = parts[3];

      if (memory) {
        memory.upsertDeviceFromMqtt(deviceId, payload, kind);
        return;
      }

      const device = await Device.findOneAndUpdate(
        { deviceId },
        {
          deviceId,
          type: payload.type || 'esp32',
          room: payload.room,
          patientCode: payload.patientCode,
          status: kind === 'alert' ? 'alert' : 'online',
          lastSeenAt: new Date(),
          lastPayload: payload,
        },
        { upsert: true, new: true }
      );

      if (payload.patientCode && payload.vitals) {
        await Patient.findOneAndUpdate(
          { code: payload.patientCode },
          {
            vitalsLatest: {
              ...payload.vitals,
              updatedAt: new Date(),
            },
          }
        );
      }

      if (kind === 'alert' || payload.alert) {
        await Alert.create({
          type: 'iot',
          severity: payload.severity || 'warning',
          message: payload.message || `Alerte IoT ${deviceId}`,
          patientCode: payload.patientCode,
          deviceId,
          meta: payload,
        });
      }

      void device;
    } catch (e) {
      console.warn('[mqtt] bad message', e.message);
    }
  });

  return client;
}

export function publishCommand(deviceId, command) {
  if (!client?.connected) return false;
  client.publish(`hospitai/iot/${deviceId}/cmd`, JSON.stringify(command));
  return true;
}
