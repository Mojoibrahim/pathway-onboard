import express from 'express';
import { cases, matrix } from './data.js';
import { recommend } from './decision.js';

const app = express();
const port = process.env.PORT || 4000;
const roles = new Set(['employer', 'candidate', 'legal']);

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  const role = req.get('x-user-role') || 'employer';
  if (!roles.has(role)) return res.status(403).json({ error: 'Role not permitted.' });
  req.role = role;
  next();
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/cases', (_req, res) => res.json(cases));
app.get('/api/matrix', (_req, res) => res.json(matrix));
app.post('/api/decision', (req, res) => {
  const { documentation, location, duration, localEntity } = req.body || {};
  const allowed = {
    documentation: ['refugee-id', 'permit', 'asylum', 'pending', 'renewal'],
    location: ['on-site', 'local-remote', 'cross-border'],
    duration: ['permanent', 'fellowship', 'project'],
  };
  for (const [field, values] of Object.entries(allowed)) {
    if (!values.includes(req.body?.[field])) return res.status(400).json({ error: `Invalid ${field}.` });
  }
  if (typeof localEntity !== 'boolean') return res.status(400).json({ error: 'localEntity must be a boolean.' });
  return res.json(recommend({ documentation, location, duration, localEntity }));
});
app.patch('/api/cases/:id/tasks/:taskIndex', (req, res) => {
  if (req.role !== 'employer' && req.role !== 'legal') {
    return res.status(403).json({ error: 'Only employer and legal roles may update checklist items.' });
  }
  const record = cases.find(({ id }) => id === req.params.id);
  const index = Number(req.params.taskIndex);
  const task = record?.tasks[index];
  if (!task) return res.status(404).json({ error: 'Checklist item not found.' });
  const { status, note } = req.body || {};
  if (status && !['Completed', 'In Progress', 'Blocked / Legal Triage'].includes(status)) {
    return res.status(400).json({ error: 'Invalid task status.' });
  }
  if (status) task.status = status;
  if (typeof note === 'string') task.note = note.slice(0, 500);
  res.json(task);
});

app.listen(port, () => console.log(`PathwayOnboard API listening on http://localhost:${port}`));
