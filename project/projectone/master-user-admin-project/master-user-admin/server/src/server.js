import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import usersRouter from './routes/users.routes.js';
import { errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: env.clientUrl }));
app.use(express.json());
app.use('/uploads', express.static(path.resolve('uploads')));
app.get('/api/health', async (_req,res) => { await pool.query('SELECT 1'); res.json({ ok: true }); });
app.use('/api', usersRouter);
app.use(errorHandler);
app.listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
