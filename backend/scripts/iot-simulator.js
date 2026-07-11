/**
 * Simulateur IoT logiciel — publie comme ESP32/STM32 sur MQTT.
 * Usage: node scripts/iot-simulator.js
 */
import mqtt from 'mqtt';

const url = process.env.MQTT_URL || 'mqtt://127.0.0.1:1883';
const client = mqtt.connect(url, { clientId: `hospitai-sim-${Math.random().toString(16).slice(2, 6)}` });

const devices = [
  { id: 'ESP32-WARD-A12', type: 'esp32', room: 'A-12', patientCode: 'PAT-1001', base: { hr: 78, spo2: 97, temp: 36.8, bp: '120/80' } },
  { id: 'STM32-ICU-B03', type: 'stm32', room: 'B-03', patientCode: 'PAT-1002', base: { hr: 112, spo2: 89, temp: 38.4, bp: '95/60' } },
];

function jitter(n, d) {
  return Math.round((n + (Math.random() * 2 - 1) * d) * 10) / 10;
}

client.on('connect', () => {
  console.log('[iot-sim] connected', url);
  devices.forEach((d) => client.subscribe(`hospitai/iot/${d.id}/cmd`));
  setInterval(() => {
    for (const d of devices) {
      const vitals = {
        heartRate: jitter(d.base.hr, 3),
        spo2: jitter(d.base.spo2, 1.5),
        temperature: jitter(d.base.temp, 0.2),
        bloodPressure: d.base.bp,
      };
      const payload = {
        type: d.type,
        room: d.room,
        patientCode: d.patientCode,
        vitals,
      };
      client.publish(`hospitai/iot/${d.id}/telemetry`, JSON.stringify(payload));
      if (vitals.spo2 < 92) {
        client.publish(
          `hospitai/iot/${d.id}/alert`,
          JSON.stringify({
            ...payload,
            alert: true,
            severity: 'critical',
            message: `SpO2 bas ${d.id} (${vitals.spo2}%)`,
          })
        );
      }
    }
  }, 5000);
});

client.on('message', (topic, buf) => {
  console.log('[iot-sim] cmd', topic, buf.toString());
});

client.on('error', (e) => console.warn('[iot-sim]', e.message));
