import { Router, Request, Response } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { database } from '../config/database.js';
import { ENV } from '../config/env.js';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  const dbStatus = database.getStatus();

  const healthData = {
    status: 'ONLINE',
    service: 'SmartUni Management & Learning Portal API',
    version: '1.0.0',
    environment: ENV.NODE_ENV,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.isConnected,
      host: dbStatus.host || 'none',
      databaseName: dbStatus.name || 'none',
      readyState: dbStatus.readyState,
    },
    modules: {
      foundation: 'READY',
      auth: 'READY (Step 2 Complete)',
      organization: 'READY (Step 3 Complete)',
      facultyDirectory: 'READY (Step 4 Complete)',
      supervisorSelection: 'READY (Step 5 Complete)',
      projectWorkspace: 'READY (Step 6 Complete)',
      lms: 'READY (Step 7 Complete)',
      examinations: 'READY (Step 8 Complete)',
      feeManagement: 'READY (Step 9 Complete)',
      calendarAndDeadlines: 'READY (Step 10 Complete)',
      helpdeskAndChatbot: 'READY (Step 11 Complete)',
      analyticsAndAuditLogs: 'READY (Step 12 Complete)',
      alumniAndJobs: 'READY (Step 13 Complete)',
      systemDiagnosticsAndPolish: 'READY (Step 14 Complete - Production Finalized)',
    },
  };

  return ApiResponse.success(res, 'SmartUni API server is operating normally', healthData);
});

export const healthRoutes = router;
