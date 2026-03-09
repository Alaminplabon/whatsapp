import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { rateLimiter } from './middlewares/rateLimiter';
import { requestLogger } from './middlewares/requestLogger';
import { errorHandler } from './middlewares/errorHandler';
import messageRoutes from './routes/messageRoutes';
import statusRoutes from './routes/statusRoutes';

const app = express();

app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json());
app.use(requestLogger);
app.use(rateLimiter);

app.use('/api', statusRoutes);
app.use('/api/messages', messageRoutes);

app.use(errorHandler);

export default app;
