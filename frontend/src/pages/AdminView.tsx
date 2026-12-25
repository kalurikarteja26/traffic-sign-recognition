import React, { useEffect, useState } from 'react';
import {
  Shield, Users, HardDrive, Activity, AlertTriangle,
  CheckCircle, Database, Cpu, Clock, RefreshCw
} from 'lucide-react';
import { api } from '../api';

export const AdminView: React.FC = () => {
  const [metrics, setMetrics] = useState<any | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [systemHealth, setSystemHealth] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'audit' | 'health'>('users');

  useEffect(() => {
    fetchAdminData();
  }, [activeSubTab]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [m, u, a, h] = await Promise.all([
        api.getAdminMetrics(),
        api.getAdminUsers(),
        api.getAdminAuditLogs(),
        api.getAdminSystemHealth(),
      ]);
      setMetrics(m);
      setUsers(u);
      setAuditLogs(a);
      setSystemHealth(h);
    } catch (err: any) {
      console.error('Failed to load admin operations data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="titanium-panel p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-telemetry text-[#D4B574] uppercase tracking-widest mb-1">
            <span className="pulse-online"></span> ROLE: PLATFORM ADMINISTRATOR
          </div>
          <h1 className="font-heading font-semibold text-2xl sm:text-3xl text-white">
            Administration & Operations Console
          </h1>
          <p className="text-xs sm:text-sm text-[#9A8E7D] mt-1">
            Platform governance, user account directory, system health diagnostics, and immutable audit logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={fetchAdminData} className="btn-secondary text-xs py-2 px-3">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Admin KPI Ribbon */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="titanium-card p-4">
            <div className="text-[11px] font-telemetry uppercase tracking-wider text-[#9A8E7D] font-semibold">Total Users</div>
            <div className="font-telemetry text-3xl font-extrabold text-[#D9BA76] mt-1">{metrics.total_users}</div>
            <div className="text-[11px] text-[#827666] mt-0.5">Active Registered Accounts</div>
          </div>
          <div className="titanium-card p-4">
            <div className="text-[11px] font-telemetry uppercase tracking-wider text-[#9A8E7D] font-semibold">Saved Cars</div>
            <div className="font-telemetry text-3xl font-extrabold text-amber-400 mt-1">{metrics.total_vehicles}</div>
            <div className="text-[11px] text-[#827666] mt-0.5">Under Garage Management</div>
          </div>
          <div className="titanium-card p-4">
            <div className="text-[11px] font-telemetry uppercase tracking-wider text-[#9A8E7D] font-semibold">Saved Videos</div>
            <div className="font-telemetry text-3xl font-extrabold text-[#D4B574] mt-1">{metrics.total_dashcam_videos}</div>
            <div className="text-[11px] text-[#827666] mt-0.5">{metrics.total_user_storage_mb} MB Vault Storage</div>
          </div>
          <div className="titanium-card p-4">
            <div className="text-[11px] font-telemetry uppercase tracking-wider text-[#9A8E7D] font-semibold">Saved Fines</div>
            <div className="font-telemetry text-3xl font-extrabold text-emerald-400 mt-1">{metrics.total_challans}</div>
            <div className="text-[11px] text-[#827666] mt-0.5">Compliance Notices</div>
          </div>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="titanium-panel p-4 flex items-center gap-2">
        <button
          onClick={() => setActiveSubTab('users')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'users' ? 'bg-[#C9A45C] text-white' : 'text-[#9A8E7D] hover:text-white hover:bg-[#221D17]'
          }`}
        >
          User Accounts Directory ({users.length})
        </button>
        <button
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'audit' ? 'bg-[#C9A45C] text-white' : 'text-[#9A8E7D] hover:text-white hover:bg-[#221D17]'
          }`}
        >
          Security Audit Logs ({auditLogs.length})
        </button>
        <button
          onClick={() => setActiveSubTab('health')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            activeSubTab === 'health' ? 'bg-[#C9A45C] text-white' : 'text-[#9A8E7D] hover:text-white hover:bg-[#221D17]'
          }`}
        >
          App Health
        </button>
      </div>

      {/* ── Sub-Tab 1: Users Directory ── */}
      {activeSubTab === 'users' && (
        <div className="titanium-panel p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#14110E]/80 text-[#9A8E7D] font-telemetry uppercase tracking-wider border-b border-[#C9A45C]/18">
                <tr>
                  <th className="py-3 px-4">User ID</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Safety Score</th>
                  <th className="py-3 px-4">Storage Used</th>
                  <th className="py-3 px-4">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#221D17]/40 transition-colors">
                    <td className="py-3 px-4 font-telemetry font-bold text-[#9A8E7D]">#{u.id.toString().padStart(4, '0')}</td>
                    <td className="py-3 px-4 font-semibold text-white">{u.full_name}</td>
                    <td className="py-3 px-4 text-[#C9BFB0] font-telemetry">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-telemetry font-bold uppercase ${
                        u.role === 'admin' ? 'bg-[#C9A45C]/16 text-[#D4B574]' : 'bg-[#C9A45C]/18 text-[#D9BA76]'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-telemetry font-bold text-emerald-400">{u.safety_score}/100</td>
                    <td className="py-3 px-4 font-telemetry text-[#C9BFB0]">
                      {(u.storage_used_bytes / (1024 * 1024)).toFixed(1)} MB
                    </td>
                    <td className="py-3 px-4 font-telemetry text-[#827666]">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Sub-Tab 2: Audit Logs ── */}
      {activeSubTab === 'audit' && (
        <div className="titanium-panel p-6 space-y-3">
          <h3 className="font-heading font-bold text-base text-white mb-2">Immutable Security Audit Trail</h3>
          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-lg bg-[#14110E] border border-[#C9A45C]/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-telemetry font-bold text-[#D9BA76] px-2 py-0.5 rounded bg-[#C9A45C]/10">
                    {log.action}
                  </span>
                  <span className="text-[#E6DDD0]">{log.details_json || 'System operation executed.'}</span>
                </div>
                <div className="text-[11px] font-telemetry text-[#827666] shrink-0">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Sub-Tab 3: System Health ── */}
      {activeSubTab === 'health' && systemHealth && (
        <div className="titanium-panel p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#C9A45C]/18">
            <div>
              <h3 className="font-heading font-bold text-lg text-white">App Health Check</h3>
              <p className="text-xs text-[#9A8E7D]">Core server runtime, PyTorch engine, and storage adapters</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-telemetry font-bold">
              <span className="pulse-online"></span> ALL SERVICES NOMINAL
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#14110E] border border-[#C9A45C]/18 space-y-2">
              <span className="text-xs font-telemetry text-[#9A8E7D] uppercase font-semibold">Sign Scanner Engine</span>
              <div className="text-sm font-bold text-white flex items-center justify-between">
                <span>PyTorch Version:</span>
                <span className="font-telemetry text-[#D9BA76]">{systemHealth.pytorch_version}</span>
              </div>
              <div className="text-sm font-bold text-white flex items-center justify-between">
                <span>Execution Device:</span>
                <span className="font-telemetry text-emerald-400">{systemHealth.cuda_device}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#14110E] border border-[#C9A45C]/18 space-y-2">
              <span className="text-xs font-telemetry text-[#9A8E7D] uppercase font-semibold">Active Subsystem Status</span>
              {systemHealth.active_services?.map((s: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between text-xs text-[#C9BFB0]">
                  <span>{s.service}</span>
                  <span className="text-emerald-400 font-telemetry font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> UP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
