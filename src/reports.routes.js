import { Router } from 'express';
import {
  createReport,
  getReportById,
  getReportStats,
  listReports,
  updateReportStatus
} from './reports.repository.js';
import { createReportSchema, updateStatusSchema, validateRequest } from './validators.js';

export const reportsRouter = Router();

reportsRouter.post('/', async (request, response, next) => {
  try {
    const payload = validateRequest(createReportSchema, request.body);
    const report = await createReport(payload);
    response.status(201).json({ data: report });
  } catch (error) {
    next(error);
  }
});

reportsRouter.get('/', async (request, response, next) => {
  try {
    const reports = await listReports({
      limit: request.query.limit,
      offset: request.query.offset,
      status: request.query.status,
      studentGrade: request.query.studentGrade,
      classGroup: request.query.classGroup
    });

    response.json({ data: reports });
  } catch (error) {
    next(error);
  }
});

reportsRouter.get('/stats', async (_request, response, next) => {
  try {
    const stats = await getReportStats();
    response.json({ data: stats });
  } catch (error) {
    next(error);
  }
});

reportsRouter.get('/:id', async (request, response, next) => {
  try {
    const report = await getReportById(request.params.id);

    if (!report) {
      return response.status(404).json({ error: 'Denúncia não encontrada.' });
    }

    return response.json({ data: report });
  } catch (error) {
    return next(error);
  }
});

reportsRouter.patch('/:id/status', async (request, response, next) => {
  try {
    const payload = validateRequest(updateStatusSchema, request.body);
    const report = await updateReportStatus(request.params.id, payload);

    if (!report) {
      return response.status(404).json({ error: 'Denúncia não encontrada.' });
    }

    return response.json({ data: report });
  } catch (error) {
    return next(error);
  }
});
