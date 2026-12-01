import { useEffect, useState } from 'react';
import { ShieldCheck, Activity, Users, Server } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { api } from '../services/api';

export function AdminPage() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getAdminOverview()
      .then((res) => setOverview(res))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <AppShell
      title="Admin Dashboard"
      subtitle="Platform activity, integration status, and multi-agent execution logs"
    >
      {error ? (
        <div className="ks-card p-6 text-sm text-red-700 bg-red-50 border-red-200">
          {error} (Sign in as Demo Admin on the Login page to inspect admin telemetry.)
        </div>
      ) : !overview ? (
        <div className="ks-card p-8 text-center text-sm text-[#738078]">Loading platform overview...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="ks-card p-5 space-y-1">
              <div className="text-xs text-[#738078] flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#237A4B]" /> Registered Users
              </div>
              <div className="text-2xl font-extrabold text-[#123D2B]">{overview.stats.totalUsers}</div>
            </div>
            <div className="ks-card p-5 space-y-1">
              <div className="text-xs text-[#738078] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#237A4B]" /> Agent Executions
              </div>
              <div className="text-2xl font-extrabold text-[#123D2B]">{overview.stats.agentRunsRecorded}</div>
            </div>
            <div className="ks-card p-5 space-y-1">
              <div className="text-xs text-[#738078] flex items-center gap-1.5">
                <Server className="w-4 h-4 text-[#237A4B]" /> Mode
              </div>
              <div className="pt-1">
                {overview.integrations.demoMode ? (
                  <DemoBadge label="DEMO MODE ACTIVE" />
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF5EC] text-[#237A4B] text-xs font-bold">
                    LIVE INTEGRATIONS
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="ks-card p-5 space-y-3">
            <h2 className="font-bold text-[#123D2B] text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#237A4B]" /> Integration Status
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {Object.entries(overview.integrations).map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10">
                  <div className="text-[#738078]">{k}</div>
                  <div className="font-bold text-[#123D2B] mt-0.5">{String(v)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="ks-card p-5 space-y-3 overflow-x-auto">
            <h2 className="font-bold text-[#123D2B] text-sm">Recent Agent Execution Logs</h2>
            {overview.recentLogs.length === 0 ? (
              <p className="text-xs text-[#738078]">No agent executions recorded yet in this session.</p>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF9F3] text-[#738078]">
                  <tr>
                    <th className="p-2.5">Agent</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Duration</th>
                    <th className="p-2.5">Summary</th>
                    <th className="p-2.5">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#123D2B]/10">
                  {overview.recentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-2.5 font-bold text-[#123D2B]">{log.agentName}</td>
                      <td className="p-2.5 capitalize">{log.status}</td>
                      <td className="p-2.5">{log.durationMs} ms</td>
                      <td className="p-2.5">{log.summary}</td>
                      <td className="p-2.5 text-[#738078]">{new Date(log.timestamp).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
