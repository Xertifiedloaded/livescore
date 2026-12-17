import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { corsOrigins } from './config/env';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error.middleware';
import { proxyHeaders } from './proxy';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(proxyHeaders);
app.use(cors({
  origin(origin, callback) {
    if (!origin || corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true,
}));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.status(200).json({
  success: true,
  service: 'livescore-api',
  timestamp: new Date().toISOString(),
}));
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

export default app;