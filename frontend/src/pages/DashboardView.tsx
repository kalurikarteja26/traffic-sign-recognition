import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { toast } from '../components/Toast';

import { DashboardSkeleton } from '../components/Skeleton';
import { VehicleOwnershipLookup } from '../components/VehicleOwnershipLookup';

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
  user?: any;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, user: propUser }) => {
  const [summary, setSummary] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicleIndex, setSelectedVehicleIndex] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashData, vehData] = await Promise.all([
        api.getDashboardSummary().catch(() => null),
        api.getVehicles().catch(() => []),
      ]);
      setSummary(dashData);
      setVehicles(vehData || []);
    } catch {
      // Fallback gracefully
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const user = propUser || summary?.user || { full_name: 'Friend', email: 'driver@aerovision.ai' };
  const safetyScore = summary?.safety_score ?? 88;
  const vehiclesCount = summary?.vehicles_count ?? (vehicles.length || 3);
  const pendingChallansCount = summary?.pending_challans_count ?? 1;
  const pendingAmount = summary?.pending_challans_amount ?? 1000;
  const storageUsed = summary?.storage_used_bytes ?? 153325000000;
  const storageQuota = summary?.storage_quota_bytes ?? 536870912000;
  const storageGB = (storageUsed / 1e9).toFixed(1);
  const quotaGB = (storageQuota / 1e9).toFixed(0);
  const storagePct = Math.round((storageUsed / storageQuota) * 100);

  const activeVehicle = vehicles[selectedVehicleIndex] || {
    registration_number: 'DL-01-AB-4092',
    make: 'Tata',
    model: 'Nexon EV Max',
    variant: 'Black Edition',
    status: 'ACTIVE',
    fastag_balance: 1450.0,
    speed: 74,
    battery: 94,
    range: 348,
    last_location: 'Gurugram Expressway',
    ping: '42 min ago',
  };

  return (
    <div className="flex flex-col w-full max-w-full gap-7 relative text-[#EFE7DA] overflow-hidden">
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-[#C9A45C]/8 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-1/2 right-0 w-[460px] h-[460px] bg-[#9A7836]/6 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Simple Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-2 border-b border-[#C9A45C]/15">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#191511] text-[#E2C27D] font-telemetry-sm text-[10px] border border-[#C9A45C]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E2C27D] animate-pulse"></span>
              ONLINE · UP TO DATE
            </span>
            {user?.role === 'admin' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C9A45C]/18 text-[#F0D69A] font-telemetry-sm text-[10px] border border-[#C9A45C]/40 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E2C27D]"></span>
                ADMIN ACCOUNT
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#4FA07B]/12 text-[#80CFA7] font-telemetry-sm text-[10px] border border-[#4FA07B]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6BBF96]"></span>
                DRIVER ACCOUNT
              </span>
            )}
          </div>
          <h1 className="font-heading font-semibold text-3xl sm:text-4xl lg:text-5xl text-[#F5EFE6] tracking-wide leading-tight">
            Hello,{' '}
            <span className="italic gold-text-gradient font-semibold">
              {user.full_name}
            </span>
          </h1>
          <p className="text-sm text-[#B9AFA0] max-w-2xl leading-relaxed">
            {user?.role === 'admin'
              ? 'Check all users, app health, and traffic sign updates from one place.'
              : 'See your cars, pending fines, saved videos, and road safety score at a glance.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {user?.role === 'admin' && (
            <button
              onClick={() => onNavigate('admin')}
              className="btn-secondary px-4 py-2 text-xs border-[#C9A45C]/40 text-[#E2C27D]"
            >
              <span className="material-symbols-outlined text-base text-[#E2C27D]">security</span>
              <span>Admin Panel</span>
            </button>
          )}
          <button onClick={() => fetchDashboardData()} className="btn-secondary px-4 py-2 text-xs">
            <span className="material-symbols-outlined text-base text-[#C9A45C]">sync</span>
            <span>Refresh</span>
          </button>
          <button onClick={() => onNavigate('ai-studio')} className="btn-primary px-5 py-2 text-xs tracking-wide">
            <span className="material-symbols-outlined text-base">videocam</span>
            <span>Scan Road Signs</span>
          </button>
        </div>
      </section>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div
          onClick={() => onNavigate('vehicles')}
          className="titanium-card p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-telemetry-sm text-[10px] text-[#9A8E7D] uppercase tracking-[0.14em]">
              My Cars
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#4FA07B]/12 text-[#80CFA7] font-telemetry-sm text-[9px] flex items-center gap-1 border border-[#4FA07B]/30">
              <span className="material-symbols-outlined text-[12px]">verified_user</span> Insured
            </span>
          </div>
          <div className="my-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="font-heading text-5xl leading-none text-[#F5EFE6] font-semibold">
                {String(vehiclesCount).padStart(2, '0')}
              </span>
              <span className="font-telemetry-sm text-[11px] text-[#C9A45C] uppercase tracking-wider">
                Saved
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#C9A45C]/10 border border-[#C9A45C]/25 flex items-center justify-center text-[#E2C27D] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined">directions_car</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px] pt-2.5 border-t border-[#C9A45C]/12">
            <span>{vehiclesCount} Total</span>
            <span className="text-[#80CFA7]">All Ready</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A45C]/50 to-transparent opacity-70"></div>
        </div>

        <div
          onClick={() => onNavigate('challans')}
          className="titanium-card p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-telemetry-sm text-[10px] text-[#9A8E7D] uppercase tracking-[0.14em]">
              Pending Fines
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#D49B4B]/14 text-[#E4B263] font-telemetry-sm text-[9px] flex items-center gap-1 border border-[#D49B4B]/35">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E4B263] animate-pulse"></span> Check
            </span>
          </div>
          <div className="my-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="font-heading text-5xl leading-none text-[#E4B263] font-semibold">
                {String(pendingChallansCount).padStart(2, '0')}
              </span>
              <span className="font-telemetry-sm text-[11px] text-[#D6CCBE] uppercase tracking-wider">
                Unpaid
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#D49B4B]/12 border border-[#D49B4B]/28 flex items-center justify-center text-[#E4B263] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined">receipt_long</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px] pt-2.5 border-t border-[#C9A45C]/12">
            <span className="text-[#F5EFE6] font-mono">₹{pendingAmount.toLocaleString()} Due</span>
            <span className="text-[#DB7A72]">Camera Fine</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#D49B4B]/60 to-transparent opacity-80"></div>
        </div>

        <div
          onClick={() => onNavigate('vault')}
          className="titanium-card p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-telemetry-sm text-[10px] text-[#9A8E7D] uppercase tracking-[0.14em]">
              Video Storage
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#C9A45C]/12 text-[#E2C27D] font-telemetry-sm text-[9px] border border-[#C9A45C]/28">
              Private
            </span>
          </div>
          <div className="my-3.5">
            <div className="flex items-baseline justify-between">
              <div className="font-telemetry-lg text-[#F5EFE6] font-semibold">
                {storageGB} <span className="text-[#9A8E7D] text-xs font-normal">/ {quotaGB} GB</span>
              </div>
              <span className="font-telemetry-md text-xs text-[#E2C27D] font-semibold">
                {storagePct}%
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1 mt-2.5 h-2 w-full">
              {[...Array(10)].map((_, i) => {
                const filled = i < Math.ceil(storagePct / 10);
                return (
                  <div
                    key={i}
                    className={`rounded-sm transition-all ${
                      filled ? 'bg-gradient-to-t from-[#9A7836] to-[#E2C27D]' : 'bg-[#26201A]'
                    }`}
                  ></div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px] pt-2.5 border-t border-[#C9A45C]/12">
            <span>Saved for 60 Days</span>
            <span className="text-[#F5EFE6]">{(storageQuota / 1e9 - storageUsed / 1e9).toFixed(1)} GB Free</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#C9A45C]/50 to-transparent opacity-70"></div>
        </div>

        <div
          onClick={() => onNavigate('ai-studio')}
          className="titanium-card p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-telemetry-sm text-[10px] text-[#9A8E7D] uppercase tracking-[0.14em]">
              Sign Scanner
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#C9A45C]/15 text-[#E2C27D] font-telemetry-sm text-[9px] border border-[#C9A45C]/30">
              108 Signs
            </span>
          </div>
          <div className="my-4 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="font-heading text-5xl leading-none text-[#F5EFE6] font-semibold">
                98.8<span className="text-2xl text-[#E2C27D]">%</span>
              </span>
              <span className="font-telemetry-sm text-[10px] text-[#80CFA7] uppercase tracking-wider">
                Accurate
              </span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-[#C9A45C]/10 border border-[#C9A45C]/25 flex items-center justify-center text-[#E2C27D] group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined">smart_toy</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px] pt-2.5 border-t border-[#C9A45C]/12">
            <span>Indian Road Signs</span>
            <span className="text-[#80CFA7]">Very Fast</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#4FA07B]/55 to-transparent opacity-75"></div>
        </div>
      </section>

      {/* Legal Consent-Based Vehicle & Challan Lookup */}
      <VehicleOwnershipLookup user={user} onNavigate={onNavigate} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Your Car Camera View */}
          <div className="titanium-panel p-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3 border-b border-[#C9A45C]/15">
              <div className="flex items-center gap-3">
                <span className="pulse-emerald"></span>
                <div>
                  <h2 className="font-heading font-semibold text-2xl text-[#F5EFE6] tracking-wide">
                    My Main Car
                  </h2>
                  <p className="text-xs text-[#9A8E7D]">
                    Sample dashcam view and quick car info
                  </p>
                </div>
              </div>

              <div className="flex items-center p-1 rounded-lg bg-[#0B0A09] border border-[#C9A45C]/18 gap-1 overflow-x-auto max-w-full">
                {vehicles.length > 0 ? (
                  vehicles.map((v, idx) => (
                    <button
                      key={v.id || idx}
                      onClick={() => setSelectedVehicleIndex(idx)}
                      className={`px-3 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
                        selectedVehicleIndex === idx
                          ? 'bg-[#C9A45C] text-[#120F0B] font-bold shadow-sm'
                          : 'text-[#9A8E7D] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {v.registration_number}
                    </button>
                  ))
                ) : (
                  <>
                    <button
                      onClick={() => onNavigate('vehicles')}
                      className="px-3 py-1 rounded bg-[#C9A45C] text-[#120F0B] font-mono text-xs font-bold"
                    >
                      DL-01-AB-4092
                    </button>
                    <button
                      onClick={() => onNavigate('vehicles')}
                      className="px-3 py-1 rounded text-[#9A8E7D] hover:text-[#F5EFE6] font-mono text-xs"
                    >
                      HR-26-DQ-1102
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5">
              <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-[#0B0A09] group border border-[#C9A45C]/25">
                <img loading="lazy" decoding="async"
                  className="w-full h-56 lg:h-64 object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-700 sepia-[0.18]"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBDjbUwffWWXEFG9gvGkS5sJQZkyuDZtJ9MjKpkKTityOvEZqKKqj4pggo7lLr9OMH4PWkMWy-WPw1hUW97z4pG9DgCKy2Y1yow41J2-AEfdY1APvgh8qAjdm0FhFU3DyzSau0CMzNPYhwiwhs1te8o0vb-cGD_wNVflE-M_7CG-qppPAd_P3rlc2-rQjUl5HEF5A_oDRQtvCMK9h6wvKDKNLoYtOfYJTR_TrNl5JWbGJueWfFPCgPUYA"
                  alt="Sample road dashcam view"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-transparent"></div>

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#0B0A09]/85 backdrop-blur-md text-[#E0928C] font-telemetry-sm text-[9px] flex items-center gap-1.5 border border-[#C25A52]/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DB7A72] animate-ping"></span> REC · HD
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#0B0A09]/85 backdrop-blur-md text-[#E2C27D] font-telemetry-sm text-[9px] border border-[#C9A45C]/35">
                    Wide View
                  </span>
                </div>

                <div className="absolute top-1/3 left-1/3 w-36 h-20 pointer-events-none">
                  <div className="w-full h-full border border-[#E2C27D]/90 rounded relative shadow-[0_0_16px_rgba(226,194,125,0.3)]">
                    <span className="absolute -top-5 left-0 bg-[#C9A45C] text-[#120F0B] font-mono text-[9px] px-1.5 py-0.5 font-bold rounded-sm">
                      Speed Limit 50
                    </span>
                    <span className="absolute -bottom-5 right-0 text-[9px] font-mono text-[#E2C27D] bg-[#0B0A09]/92 px-1.5 py-0.5 border border-[#C9A45C]/35 rounded-sm">
                      24 m ahead
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-[#F5EFE6] font-telemetry-sm text-[10px] bg-[#0B0A09]/90 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-[#C9A45C]/22">
                  <span className="flex items-center gap-1 text-[#E2C27D]">
                    <span className="material-symbols-outlined text-[14px]">speed</span> 74 km/h
                  </span>
                  <span className="text-[#C9BFB0]">Smooth Drive</span>
                  <span className="text-[#80CFA7] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span> Connected
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-3.5 bg-[#0E0C0A]/90 rounded-xl p-4 border border-[#C9A45C]/16">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-heading font-semibold text-xl text-[#F5EFE6]">
                      {activeVehicle.make} {activeVehicle.model}
                    </span>
                    <span className="font-mono text-[10px] text-[#E2C27D] font-bold bg-[#C9A45C]/12 px-2 py-0.5 rounded border border-[#C9A45C]/30 shrink-0">
                      {activeVehicle.registration_number}
                    </span>
                  </div>
                  <p className="text-xs text-[#9A8E7D] mt-1">
                    {activeVehicle.variant || 'Black Edition'}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-[#D6CCBE] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[#6BBF96] text-[16px]">battery_charging_full</span>
                      Battery / Fuel
                    </span>
                    <span className="font-mono text-xs text-[#80CFA7] font-semibold">
                      94% · ~348 km left
                    </span>
                  </div>
                  <div className="w-full bg-[#241F1A] h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-[#3A7E60] to-[#6BBF96] h-full w-[94%]"></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="p-2.5 rounded-lg bg-[#161310] border border-[#C9A45C]/14 flex flex-col gap-0.5">
                    <span className="font-telemetry-sm text-[9px] text-[#9A8E7D] uppercase">Front Camera</span>
                    <span className="font-mono text-[11px] text-[#80CFA7] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6BBF96]"></span> Working
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#161310] border border-[#C9A45C]/14 flex flex-col gap-0.5">
                    <span className="font-telemetry-sm text-[9px] text-[#9A8E7D] uppercase">Inside Camera</span>
                    <span className="font-mono text-[11px] text-[#80CFA7] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6BBF96]"></span> Working
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-[#C9A45C]/14 pt-2.5 font-mono">
                  <span className="flex items-center gap-1.5 text-[#D6CCBE]">
                    <span className="material-symbols-outlined text-[15px] text-[#C9A45C]">route</span>
                    Gurugram Highway
                  </span>
                  <span className="text-[#9A8E7D] text-[11px]">42 min ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Traffic Fines */}
          <div className="titanium-panel p-6 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#C9A45C]/15">
              <div>
                <h2 className="font-heading font-semibold text-2xl text-[#F5EFE6] tracking-wide">
                  Recent Traffic Fines
                </h2>
                <p className="text-xs text-[#9A8E7D]">
                  Check and pay using official government Parivahan links
                </p>
              </div>
              <button
                onClick={() => onNavigate('challans')}
                className="btn-secondary px-3.5 py-1.5 text-xs text-[#E2C27D]"
              >
                See All Fines →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[#9A8E7D] font-telemetry-sm text-[10px] uppercase tracking-[0.14em] bg-[#0B0A09]/80 border-b border-[#C9A45C]/18">
                    <th className="py-3 px-3 rounded-l-lg">Receipt No.</th>
                    <th className="py-3 px-3">Vehicle</th>
                    <th className="py-3 px-3">Reason</th>
                    <th className="py-3 px-3">Date &amp; Time</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right rounded-r-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-[#C9A45C]/10">
                  <tr className="hover:bg-[#C9A45C]/[0.05] transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col">
                        <span className="font-mono text-[#E2C27D] font-semibold">CH-TS-HYD-2026-90412</span>
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#C9A45C]/15 text-[#E2C27D] font-mono text-[9px] font-semibold w-fit border border-[#C9A45C]/25">
                          Telangana
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col">
                        <span className="text-[#F5EFE6] font-semibold font-mono">TS-09-EA-4020</span>
                        <span className="text-[#9A8E7D] text-[10px]">Cyberabad Police</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2 text-[#EFE7DA]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E4B263]"></span>
                        Over Speeding (&gt; 80 km/h ORR)
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#9A8E7D] font-mono text-[11px]">28 Sep 2026 · 11:24 AM</td>
                    <td className="py-3.5 px-3 font-mono font-bold text-[#E4B263]">₹1,000</td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#D49B4B]/14 text-[#E4B263] font-mono text-[10px] border border-[#D49B4B]/30">
                        Not Paid
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button onClick={() => onNavigate('challans')} className="btn-primary px-3 py-1 text-[11px]">
                        Check / Dispute
                      </button>
                    </td>
                  </tr>

                  <tr className="hover:bg-[#C9A45C]/[0.05] transition-colors">
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col">
                        <span className="font-mono text-[#D6CCBE] font-medium">CH-DEL-2026-33104</span>
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#241F1A] text-[#B9AFA0] font-mono text-[9px] w-fit">
                          Delhi
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col">
                        <span className="text-[#F5EFE6] font-semibold font-mono">DL-03-EA-8890</span>
                        <span className="text-[#9A8E7D] text-[10px]">Delhi Traffic Police</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2 text-[#EFE7DA]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#6BBF96]"></span>
                        Riding Without Helmet
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-[#9A8E7D] font-mono text-[11px]">14 Aug 2026 · 09:12 AM</td>
                    <td className="py-3.5 px-3 font-mono text-[#9A8E7D] line-through">₹1,000</td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#4FA07B]/12 text-[#80CFA7] font-mono text-[10px] border border-[#4FA07B]/30">
                        Paid
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button onClick={() => onNavigate('challans')} className="btn-secondary px-3 py-1 text-[11px]">
                        View Receipt
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Recently Spotted Road Signs */}
          <div className="titanium-panel p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#C9A45C]/15">
              <div>
                <h2 className="font-heading font-semibold text-2xl text-[#F5EFE6] tracking-wide">
                  Recently Spotted Road Signs
                </h2>
                <p className="text-xs text-[#9A8E7D]">
                  Latest road signs picked up by the camera scanner
                </p>
              </div>
              <span className="font-telemetry-sm text-[10px] text-[#80CFA7] flex items-center gap-1.5">
                <span className="pulse-emerald"></span> READY
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDoAntRgEBL9rFW-rzMO-pMBYxmHXxm0vqXSmUSZao2F6z8AGkb65__7Z9jx4D0E5R-5q7N8iEU2LEcMLejPGS6h3kfffKaYWGYpG0N_UeoejhlacJBb0l6dveaODmOq-VOCyVITwUxHbh944oOtR0kVvCgdzp56YVH8fCw1IjNNekGGW2ooP4INpmtaJb-PrbgZBYAuX5cqGKIcGlHSSgEmtIWZzz6HWBstpIhINnFYjd5wMn7bJ63w',
                  conf: '99%',
                  badge: 'OK SPEED',
                  badgeClass: 'bg-[#4FA07B]/20 text-[#80CFA7] border-[#4FA07B]/35',
                  title: 'Speed Limit 50 km/h',
                  icon: 'speed',
                  loc: 'Cyber City Outer Ring',
                  time: '12:44 PM',
                },
                {
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8Uf6Ii74XZU1JtQ-CIF0mLVqH6SJODFSWasRHwxBySickaL57IJHR-kKaTC1Lo5p9VSQM3r9mE1hkstuCJol4ldBnPaGGX9OQ-TubMdRfBSIjVI3nDNanjOWWWVMNC69P9X1x9fQXkCt5OltWcqXj4-OqSZGWeVrQd3H2v3PmsMLoYdSZio1ALEkmRldP6gbRhiqfEyr8r-MN4mfhNwVzb-h2vV9jD7KM6rP0xE-YnLFKWdxSMQDdNg',
                  conf: '98%',
                  badge: 'NO TURN',
                  badgeClass: 'bg-[#D49B4B]/20 text-[#E4B263] border-[#D49B4B]/35',
                  title: 'No Right Turn',
                  icon: 'turn_right',
                  loc: 'NH-48 Service Road',
                  time: '11:15 AM',
                },
                {
                  img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA1vtBBrpAAW3ID5MQzdR_BxernN9IZdlGZKQN8CFn-ADeByPjNZwWrYdUfRLYLwTaNSKMsCKO3E3rTzAKH6XMYaiFcsVFKyfSJ-B5znHuWQDzukzNIQmzOpSFk69cs1J8guLzpNrCrABpqy1_7v6HfWlSi5JehWnUGlh3V3ppBzkO3ExqikKQwFf62H9rMkoBfKu2ThS34s6R900B8PNI8CyKEeqf4lBFt7BZCO7qtSDxiniaZY7vvSA',
                  conf: '98%',
                  badge: 'SLOW DOWN',
                  badgeClass: 'bg-[#C9A45C]/20 text-[#E2C27D] border-[#C9A45C]/35',
                  title: 'School Zone Ahead',
                  icon: 'school',
                  loc: 'Sector 29 Road',
                  time: '09:02 AM',
                },
              ].map((ev, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#0E0C0A] border border-[#C9A45C]/15 p-3 flex flex-col gap-2.5 hover:border-[#C9A45C]/38 transition-all group"
                >
                  <div className="relative rounded-lg overflow-hidden h-28 bg-[#181410]">
                    <img loading="lazy" decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 sepia-[0.15]"
                      src={ev.img}
                      alt={ev.title}
                    />
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#0B0A09]/92 font-mono text-[9px] text-[#E2C27D] font-semibold border border-[#C9A45C]/30">
                      Sure: {ev.conf}
                    </span>
                    <span className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded font-mono text-[9px] font-semibold border ${ev.badgeClass}`}>
                      {ev.badge}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="font-heading text-lg font-semibold text-[#F5EFE6]">{ev.title}</span>
                    <span className="material-symbols-outlined text-[#C9A45C] text-base">{ev.icon}</span>
                  </div>
                  <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px]">
                    <span>{ev.loc}</span>
                    <span className="text-[#E2C27D] font-mono">{ev.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Cards */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          <div
            onClick={() => onNavigate('nav-alerts')}
            className="rounded-2xl bg-gradient-to-br from-[#1F1A14] via-[#15120E] to-[#1C160F] border border-[#C9A45C]/40 p-6 shadow-[0_18px_48px_rgba(0,0,0,0.65)] flex flex-col gap-4 relative overflow-hidden cursor-pointer group hover:border-[#E2C27D]/65 transition-all"
          >
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E2C27D] to-transparent opacity-80" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#E2C27D] text-xl">navigation</span>
                <h3 className="font-heading font-semibold text-xl text-[#F5EFE6]">Maps &amp; Voice Alerts</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#C9A45C]/18 text-[#E2C27D] font-mono text-[9px] font-semibold border border-[#C9A45C]/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E2C27D] animate-pulse"></span>
                LIVE
              </span>
            </div>

            <p className="text-xs text-[#C9BFB0] leading-relaxed">
              Hear voice alerts before you reach road signs and speed limits (500m, 200m, and 100m ahead).
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-[#C9A45C]/18 font-mono text-xs">
              <span className="text-[#9A8E7D]">English · తెలుగు · हिंदी</span>
              <span className="text-[#E2C27D] group-hover:translate-x-1 transition-transform font-semibold">
                Open Map →
              </span>
            </div>
          </div>

          <div className="titanium-panel p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C9A45C]">school</span>
                <h3 className="font-heading font-semibold text-xl text-[#F5EFE6]">Safety Score</h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#C9A45C]/15 text-[#E2C27D] font-mono text-[9px] font-semibold border border-[#C9A45C]/30 tracking-widest">
                LEVEL 3
              </span>
            </div>

            <div className="flex items-center gap-5 py-1">
              <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-[#26201A]"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="7"
                  ></circle>
                  <circle
                    cx="50"
                    cy="50"
                    fill="none"
                    r="40"
                    stroke="url(#goldRing)"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - safetyScore / 100)}
                    strokeLinecap="round"
                    strokeWidth="7"
                  ></circle>
                  <defs>
                    <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#9A7836" />
                      <stop offset="100%" stopColor="#F0D69A" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-heading text-3xl text-[#F5EFE6] font-semibold leading-none">
                    {safetyScore}%
                  </span>
                  <span className="font-mono text-[8px] text-[#C9A45C] mt-1 tracking-widest">SCORE</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-heading text-xl text-[#F5EFE6] font-semibold truncate">
                  Safe Driver
                </span>
                <p className="text-xs text-[#9A8E7D] leading-relaxed">
                  Next lesson: Lane rules and highway safety
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0B0A09]/80 border border-[#C9A45C]/14 p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#9A8E7D]">Weekly Quiz</span>
                <span className="text-[#80CFA7] font-semibold">4 / 5 Done</span>
              </div>
              <button onClick={() => onNavigate('academy')} className="btn-secondary w-full py-2 text-xs text-[#E2C27D]">
                Take Safety Quiz
              </button>
            </div>
          </div>

          <div className="titanium-panel p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C9A45C]">video_library</span>
                <h3 className="font-heading font-semibold text-xl text-[#F5EFE6]">Latest Video</h3>
              </div>
              <button onClick={() => onNavigate('vault')} className="font-mono text-[11px] text-[#E2C27D] hover:underline">
                See All ({summary?.videos_count ?? 48})
              </button>
            </div>

            <div className="rounded-xl bg-[#0B0A09] border border-[#C9A45C]/18 overflow-hidden flex flex-col group">
              <div className="relative h-36 bg-[#181410] overflow-hidden">
                <img loading="lazy" decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 sepia-[0.18]"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAD7fw3igYKa3OtfB7lr9H0UbYSAlbo9va440OtZTTtDKrUdbhcuL95aXB7FiePQGPq_Tu7qTVHrgRpSegMrdvsZEXWRBE40GgeqOMyu_i4S9JQ7xFXP8seOKDH-e8VwmtE9x7AVVIO-MXstwiaLVgQXbnhm12hFtC8waI8KqzJmDaCC1LRoSTgikAu6kKuIwCZMG4_e_MkvtQXeTNJIOMhv7a4x0MkW-PX4RWTtjcBD3JRVBo4kJvzFg"
                  alt="Dashcam preview"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-transparent"></div>
                <button
                  onClick={() => onNavigate('vault')}
                  className="absolute inset-0 m-auto w-11 h-11 rounded-full crest-emblem text-[#120F0B] flex items-center justify-center group-hover:scale-110 transition-transform"
                >
                  <span className="material-symbols-outlined text-2xl pl-0.5">play_arrow</span>
                </button>
                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-[#0B0A09]/92 font-mono text-[9px] text-[#F5EFE6]">
                  24:18 · 1.84 GB
                </span>
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-[#4FA07B]/20 text-[#80CFA7] font-mono text-[9px] font-semibold border border-[#4FA07B]/35">
                  SCANNED
                </span>
              </div>
              <div className="p-3 flex flex-col gap-1">
                <span className="font-mono text-xs text-[#F5EFE6] font-semibold truncate">
                  Morning_Drive_Ring_Road.mp4
                </span>
                <div className="flex items-center justify-between text-[#9A8E7D] font-telemetry-sm text-[10px]">
                  <span className="flex items-center gap-1 text-[#E2C27D]">
                    <span className="material-symbols-outlined text-[13px]">verified</span>
                    18 Signs Found
                  </span>
                  <span>18 Feb · 8:30 AM</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#B9AFA0] px-1 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#6BBF96] text-base">lock</span>
                Private Storage
              </span>
              <button onClick={() => onNavigate('vault')} className="text-[#E2C27D] hover:text-[#F5EFE6] transition-colors">
                Open Videos →
              </button>
            </div>
          </div>

          <div className="titanium-panel p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#E4B263]">event_upcoming</span>
                <h3 className="font-heading font-semibold text-xl text-[#F5EFE6]">Reminders</h3>
              </div>
              <span className="w-2 h-2 rounded-full bg-[#E4B263] animate-pulse"></span>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="p-3.5 rounded-xl bg-[#0B0A09]/80 border border-[#C9A45C]/14 flex items-start gap-3 hover:border-[#C9A45C]/30 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#D49B4B]/14 text-[#E4B263] flex items-center justify-center shrink-0 mt-0.5 border border-[#D49B4B]/30">
                  <span className="material-symbols-outlined text-base">co2</span>
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F5EFE6]">PUC Certificate Expiring</span>
                    <span className="font-mono text-[10px] text-[#E4B263] font-bold">14 DAYS</span>
                  </div>
                  <p className="text-[11px] text-[#9A8E7D] mt-0.5">
                    Car: <span className="font-mono text-[#EFE7DA]">HR-26-DQ-1102</span>
                  </p>
                  <button
                    onClick={() => {
                      toast.info('Opening official Parivahan PUC center finder...');
                      window.open('https://vahan.parivahan.gov.in/puc/', '_blank');
                    }}
                    className="mt-1.5 font-mono text-[10px] text-[#E2C27D] hover:underline flex items-center gap-1 text-left w-fit"
                  >
                    <span>Find PUC Center</span>
                    <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B0A09]/80 border border-[#C9A45C]/14 flex items-start gap-3 hover:border-[#C9A45C]/30 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-[#C9A45C]/14 text-[#E2C27D] flex items-center justify-center shrink-0 mt-0.5 border border-[#C9A45C]/30">
                  <span className="material-symbols-outlined text-base">security</span>
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F5EFE6]">Car Insurance Renewal</span>
                    <span className="font-mono text-[10px] text-[#E2C27D] font-bold">45 DAYS</span>
                  </div>
                  <p className="text-[11px] text-[#9A8E7D] mt-0.5">
                    Car: <span className="font-mono text-[#EFE7DA]">DL-01-AB-4092</span> · ICICI Lombard
                  </p>
                  <button
                    onClick={() => {
                      toast.success('Safe driver discount (15%) is ready for your renewal.');
                    }}
                    className="mt-1.5 font-mono text-[10px] text-[#E2C27D] hover:underline text-left w-fit"
                  >
                    Check Renewal Offer →
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#C9A45C]/14 flex items-center justify-between font-mono text-[11px] text-[#9A8E7D]">
              <span>DigiLocker Connected</span>
              <span className="text-[#80CFA7] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">check_circle</span> SAVED
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
