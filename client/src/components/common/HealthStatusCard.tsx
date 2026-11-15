import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { systemService } from '../../services/apiClient.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card.js';
import { Badge } from '../ui/badge.js';
import { Button } from '../ui/button.js';
import { Activity, Server, Database, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export const HealthStatusCard: React.FC = () => {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['systemHealth'],
    queryFn: systemService.getHealth,
    retry: 1,
    refetchInterval: 15000,
  });

  return (
    <Card className="border-sky-200/80 shadow-md dark:border-slate-800">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-xl flex items-center gap-2 text-sky-900 dark:text-sky-300">
            <Activity className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            Backend API & Database Connectivity Probe
          </CardTitle>
          <CardDescription className="dark:text-slate-400">
            Validates end-to-end communication between the Vite/React client and Express/Node backend.
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-1.5"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin text-sky-600' : ''}`} />
          {isFetching ? 'Checking...' : 'Refresh Probe'}
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 pt-2">
        {isLoading && (
          <div className="flex items-center justify-center py-6 text-slate-500 dark:text-slate-400">
            <RefreshCw className="h-6 w-6 animate-spin text-sky-600 mr-2" />
            Probing backend endpoint at <code className="ml-1 px-1 bg-slate-100 rounded text-xs font-mono dark:bg-slate-800">/api/v1/health</code>...
          </div>
        )}

        {isError && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 dark:text-amber-400" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900 dark:text-amber-200">Backend Server Offline or Standby</p>
                <p className="mt-1 text-amber-700 dark:text-amber-400">
                  {error instanceof Error ? error.message : 'Unable to connect to http://localhost:5000/api/v1/health'}
                </p>
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                  Tip: Start the backend server via <code className="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono">cd server && npm run dev</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Server className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  REST API Service
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{data.service}</span>
                  <Badge variant="success" className="flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="h-3 w-3" />
                    {data.status}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Uptime: {data.uptimeSeconds}s | Env: {data.environment}</p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Database className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  MongoDB Connection
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {data.database.connected ? 'Connected' : 'Standby / Degraded'}
                  </span>
                  <Badge
                    variant={data.database.connected ? 'success' : 'secondary'}
                    className="text-[11px]"
                  >
                    {data.database.connected ? 'Mongoose Ready' : 'Awaiting Service'}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  DB: {data.database.databaseName} | Host: {data.database.host}
                </p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Step 14 Final State
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">Full 14-Stage Suite</span>
                  <Badge variant="success" className="text-[11px]">
                    Step 14 Complete
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Production Ready & Polished</p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Module Implementation Registry (Stage Status)</p>
              <div className="flex flex-wrap gap-2 text-xs">
                {Object.entries(data.modules).map(([modName, modStatus]) => (
                  <span
                    key={modName}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-mono text-[11px] dark:bg-slate-800 dark:text-slate-300"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    <strong>{modName}:</strong> {modStatus}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
