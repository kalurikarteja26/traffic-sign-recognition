import React from 'react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: any;
  onOpenAuth: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  user,
  onOpenAuth,
}) => {
  const navItems = [
    { id: 'overview', label: 'Home', icon: 'grid_view', authRequired: false },
    { id: 'vehicles', label: 'My Cars', icon: 'directions_car', authRequired: true },
    { id: 'challans', label: 'Traffic Fines', icon: 'receipt_long', authRequired: true },
    { id: 'academy', label: 'Road Signs & Quiz', icon: 'school', authRequired: false },
    { id: 'nav-alerts', label: 'Maps & Voice Alerts', icon: 'navigation', authRequired: false },
    { id: 'vault', label: 'Dashcam Videos', icon: 'videocam', authRequired: true },
    { id: 'ai-studio', label: 'Sign Scanner Camera', icon: 'smart_toy', authRequired: false },
    { id: 'profile', label: 'My Account', icon: 'person', authRequired: true },
  ];

  if (user && user.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: 'security', authRequired: true });
  }

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 bg-[#100E0C]/95 backdrop-blur-2xl border-r border-[#C9A45C]/20 z-50 flex-col justify-between shadow-[8px_0_40px_rgba(0,0,0,0.65)]">
      <div className="flex flex-col">
        {/* Brand Emblem & Name */}
        <div
          onClick={() => setCurrentTab('overview')}
          className="h-20 px-6 flex items-center gap-3.5 cursor-pointer group border-b border-[#C9A45C]/15"
        >
          <div className="w-11 h-11 rounded-lg crest-emblem p-[1.5px] flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-[#12100D] rounded-[6.5px] flex items-center justify-center text-[#E2C27D]">
              <span className="material-symbols-outlined text-2xl">shield</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-2xl tracking-wide text-[#F5EFE6] font-semibold leading-none group-hover:text-[#E2C27D] transition-colors">
              MyRoad Buddy
            </span>
            <span className="font-telemetry-sm text-[9px] text-[#C9A45C] tracking-[0.18em] uppercase mt-1">
              Road Safety Helper
            </span>
          </div>
        </div>

        {/* Simple Status Bar */}
        <div className="px-4 pt-4 pb-2">
          <div className="px-3.5 py-2 flex items-center justify-between bg-[#0B0A09] rounded-lg border border-[#C9A45C]/18 shadow-inner">
            <span className="font-telemetry-sm text-[10px] text-[#6BBF96] flex items-center gap-2 font-semibold tracking-[0.12em]">
              <span className="pulse-emerald"></span>
              READY TO USE
            </span>
            <span className="font-telemetry-sm text-[10px] text-[#C9A45C]">
              Fast
            </span>
          </div>
        </div>

        <div className="px-6 pt-3 pb-1">
          <span className="font-telemetry-sm text-[9px] text-[#8A7E6E] tracking-[0.2em] uppercase">
            Menu
          </span>
        </div>

        <nav className="flex flex-col gap-1 px-3.5 mt-1">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.authRequired && !user) {
                    onOpenAuth();
                  } else {
                    setCurrentTab(item.id);
                  }
                }}
                className={`relative flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-left group ${
                  isActive
                    ? 'bg-gradient-to-r from-[#C9A45C]/22 via-[#C9A45C]/10 to-transparent text-[#F5EFE6] border border-[#C9A45C]/40 shadow-[inset_0_1px_0_rgba(245,239,230,0.08)]'
                    : 'text-[#B9AFA0] border border-transparent hover:bg-[#1C1814] hover:border-[#C9A45C]/15 hover:text-[#F5EFE6]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-gradient-to-b from-[#F0D69A] via-[#C9A45C] to-[#8C6A2E]" />
                )}
                <span
                  className={`material-symbols-outlined text-[20px] transition-colors ${
                    isActive ? 'text-[#E2C27D]' : 'text-[#8C8070] group-hover:text-[#C9A45C]'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[13px] font-medium tracking-wide">{item.label}</span>
                {item.id === 'admin' && (
                  <span className="ml-auto text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#C9A45C]/15 text-[#E2C27D] border border-[#C9A45C]/35 tracking-wider">
                    ADMIN
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Simple Tip Box */}
      <div className="p-4 border-t border-[#C9A45C]/15">
        <div className="p-4 rounded-xl bg-[#0B0A09]/90 border border-[#C9A45C]/20 shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <span className="font-telemetry-sm text-[9px] text-[#B9AFA0] uppercase tracking-[0.14em]">
              Sign Camera
            </span>
            <span className="font-telemetry-sm text-[11px] text-[#E2C27D] font-semibold">
              100%
            </span>
          </div>
          <div className="w-full bg-[#241F1A] h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-[#8C6A2E] via-[#C9A45C] to-[#F0D69A] h-full w-full"></div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#8A7E6E] font-mono">
            <span>Indian Roads</span>
            <span className="text-[#6BBF96]">108 Signs</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
