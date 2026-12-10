#!/usr/bin/env tsx
// @nx-target-name: serve
import express, { NextFunction, Request, Response } from 'express';
import { config } from './config';
import {
  deleteComment,
  insertComment,
  listComments,
  migrate,
  pool,
} from './db';
import { PollApiUnavailableError, pollExists } from './poll-client';
import { parsePositiveInt, validateCreateComment } from './validation';

const app = express();
app.use(express.json());

// --- Probes (wire these up as liveness/readiness probes in Kubernetes) ---
app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/readyz', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'database unavailable' });
  }
});

// --- REST API ---
app.get('/api/comments', async (req, res) => {
  const pollId = parsePositiveInt(req.query.pollId);
  if (!pollId)
    return res.status(400).json({ error: 'pollId query param is required' });
  res.json(await listComments(pollId));
});

app.post('/api/comments', async (req, res) => {
  const input = validateCreateComment(req.body);
  if (typeof input === 'string') return res.status(400).json({ error: input });

  if (!(await pollExists(input.pollId))) {
    return res.status(404).json({ error: `Poll ${input.pollId} not found` });
  }
  res
    .status(201)
    .json(await insertComment(input.pollId, input.author, input.text));
});

app.delete('/api/comments/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id || !(await deleteComment(id))) return res.status(404).end();
  res.status(204).end();
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof PollApiUnavailableError) {
    console.error(err.message);
    return res.status(503).json({ error: 'poll-api unavailable' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await migrate();
  const server = app.listen(config.port, config.host, () => {
    console.log(`[ ready ] http://${config.host}:${config.port}`);
  });

  const shutdown = () => {
    console.log('Shutting down...');
    server.close(() => pool.end().then(() => process.exit(0)));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch((err) => {
  console.error('Failed to start', err);
  process.exit(1);
});
