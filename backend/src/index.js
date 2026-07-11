import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth.js';
import { apiRouter } from './routes/api.js';
import { startMqtt } from './mqtt/bridge.js';
import { createMemoryStore } from './services/memoryStore.js';
import { seedMongo } from './seed.js';

const app = express();
const port = Number(process.env.PORT || 5700);

app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

let memory = null;

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'hospitai-backend',
    mode: memory ? 'memory' : 'mongo',
    mqtt: process.env.MQTT_URL || 'mqtt://127.0.0.1:1883',
  });
});

async function boot() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hospitai';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    await seedMongo();
    console.log('[db] MongoDB connecté');
    startMqtt(null);
  } catch (e) {
    console.warn('[db] Mongo indisponible → mode mémoire:', e.message);
    memory = createMemoryStore();
    await memory.seed();
    startMqtt(memory);
  }

  app.use('/api/v1/auth', authRouter(memory));
  app.use('/api/v1', apiRouter(memory));

  app.listen(port, '0.0.0.0', () => {
    console.log(`[api] HospitAI http://0.0.0.0:${port}`);
    console.log('Comptes: admin@hospitai.tn / doctor@hospitai.tn / nurse@hospitai.tn — HospitAI2026!');
  });
}

boot();
