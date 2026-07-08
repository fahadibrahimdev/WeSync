import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import communityRoutes from './routes/communities';
import invitationRoutes from './routes/invitations';
import memberRoutes from './routes/members';
import taskRoutes from './routes/tasks';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'WeSync API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/communities/:communityId/invitations', invitationRoutes);
app.use('/api/communities/:communityId/members', memberRoutes);
app.use('/api/communities/:communityId/tasks', taskRoutes);
app.use('/api/invitations', invitationRoutes);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  },
);

export default app;
