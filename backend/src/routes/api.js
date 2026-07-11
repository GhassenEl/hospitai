import { Router } from 'express';
import { Patient } from '../models/Patient.js';
import { Device } from '../models/Device.js';
import { Alert } from '../models/Alert.js';
import { AiJob } from '../models/AiJob.js';
import { authRequired } from '../middleware/auth.js';
import { publishCommand } from '../mqtt/bridge.js';

export function apiRouter(memory) {
  const router = Router();
  router.use(authRequired);

  router.get('/stats', async (_req, res) => {
    if (memory) return res.json(memory.stats());
    const [patients, critical, devices, openAlerts, aiJobs] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: 'critical' }),
      Device.find(),
      Alert.countDocuments({ acknowledged: false }),
      AiJob.countDocuments(),
    ]);
    res.json({
      patients,
      critical,
      devicesOnline: devices.filter((d) => d.status === 'online').length,
      devicesAlert: devices.filter((d) => d.status === 'alert').length,
      openAlerts,
      aiJobs,
      mode: 'mongo',
    });
  });

  router.get('/patients', async (_req, res) => {
    if (memory) return res.json(memory.listPatients());
    res.json(await Patient.find().sort({ updatedAt: -1 }));
  });

  router.get('/patients/:code', async (req, res) => {
    const p = memory
      ? memory.getPatient(req.params.code)
      : await Patient.findOne({ code: req.params.code });
    if (!p) return res.status(404).json({ error: 'Patient introuvable' });
    res.json(p);
  });

  router.get('/devices', async (_req, res) => {
    if (memory) return res.json(memory.listDevices());
    res.json(await Device.find().sort({ lastSeenAt: -1 }));
  });

  router.post('/devices/:id/cmd', async (req, res) => {
    const ok = publishCommand(req.params.id, req.body || { action: 'ping' });
    res.json({ published: ok, deviceId: req.params.id, command: req.body });
  });

  router.get('/alerts', async (_req, res) => {
    if (memory) return res.json(memory.listAlerts());
    res.json(await Alert.find().sort({ createdAt: -1 }).limit(100));
  });

  router.post('/alerts/:id/ack', async (req, res) => {
    if (memory) {
      const a = memory.ackAlert(req.params.id);
      if (!a) return res.status(404).json({ error: 'Alerte introuvable' });
      return res.json(a);
    }
    const a = await Alert.findByIdAndUpdate(req.params.id, { acknowledged: true }, { new: true });
    if (!a) return res.status(404).json({ error: 'Alerte introuvable' });
    res.json(a);
  });

  router.get('/ai/jobs', async (_req, res) => {
    if (memory) return res.json(memory.listAiJobs());
    res.json(await AiJob.find().sort({ createdAt: -1 }).limit(50));
  });

  router.post('/ai/analyze', async (req, res) => {
    const kind = req.body?.kind || 'xray';
    const inputLabel = req.body?.inputLabel || 'sample-chest-xray';
    const aiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:5800';

    let job;
    if (memory) {
      job = memory.createAiJob({ kind, inputLabel, requestedBy: req.user.email });
    } else {
      job = await AiJob.create({ kind, inputLabel, requestedBy: req.user.email });
    }

    try {
      const r = await fetch(`${aiUrl}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, inputLabel, jobId: job._id }),
      });
      const result = await r.json();
      if (memory) memory.updateAiJob(job._id, { status: 'done', result });
      else await AiJob.findByIdAndUpdate(job._id, { status: 'done', result });
      res.json({ jobId: job._id, status: 'done', result });
    } catch (e) {
      const fallback = {
        engine: 'heuristic-fallback',
        kind,
        label: kind === 'xray' ? 'opacity_suspect' : kind === 'ppe' ? 'mask_missing' : 'no_fall',
        confidence: 0.71,
        findings: ['Service IA offline — résultat heuristique local'],
      };
      if (memory) memory.updateAiJob(job._id, { status: 'done', result: fallback });
      else await AiJob.findByIdAndUpdate(job._id, { status: 'done', result: fallback });
      res.json({ jobId: job._id, status: 'done', result: fallback, warning: e.message });
    }
  });

  return router;
}
