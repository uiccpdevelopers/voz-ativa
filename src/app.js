import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config.js';
import { query } from './db.js';
import { reportsRouter } from './reports.routes.js';

export const app = express();

const corsOptions = config.corsOrigin === '*'
  ? { origin: '*' }
  : { origin: config.corsOrigin.split(',').map((origin) => origin.trim()) };

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(morgan(config.isProduction ? 'combined' : 'dev'));

app.get('/', (_request, response) => {
  response.json({
    name: 'Voz Ativa API',
    status: 'online',
    documentation: {
      health: 'GET /health',
      createReport: 'POST /api/reports',
      listReports: 'GET /api/reports',
      reportStats: 'GET /api/reports/stats'
    }
  });
});

app.get('/health', async (_request, response, next) => {
  try {
    const database = await query('SELECT now() AS now');
    response.json({
      status: 'ok',
      database: 'connected',
      databaseTime: database.rows[0].now
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api/reports', reportsRouter);

app.use((_request, response) => {
  response.status(404).json({ error: 'Rota não encontrada.' });
});

app.use((error, _request, response, _next) => {
  const statusCode = error.statusCode || 500;

  response.status(statusCode).json({
    error: statusCode === 500 ? 'Erro interno do servidor.' : error.message,
    details: error.details
  });
});
