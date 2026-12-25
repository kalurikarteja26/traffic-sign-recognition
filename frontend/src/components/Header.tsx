import React, { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';

interface HeaderProps {
  currentTab: string;
  user: any;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigate: (tab: string) => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  user,
  onOpenAuth,
  onLogout,
  onNavigate,
  onToggleMobileMenu,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const debouncedHeaderSearch = useDebounce(headerSearch, 350);

  useEffect(() => {
    if (debouncedHeaderSearch.trim().length >= 2 && currentTab !== 'academy') {
      // Pre-warm rules cache cleanly only after user pauses typing
      fetch(`/api/rules?search=${encodeURIComponent(debouncedHeaderSearch.trim())}`).catch(() => {});
    }
  }, [debouncedHeaderSearch, currentTab]);

  const getBreadcrumbName = (tab: string) => {
    switch (tab) {
      case 'overview':
      case 'landing':
      case 'dashboard':
        return 'Home';
      case 'vehicles':
      case 'garage':
        return 'My Cars';
      case 'challans':
        return 'Traffic Fines & Challans';
      case 'academy':
      case 'rules':
        return 'Road Signs & Safety Quiz';
      case 'vault':
        return 'Dashcam Videos';
      case 'ai-studio':
        return 'Sign Scanner Camera';
      case 'nav-alerts':
      case 'navigation':
        return 'Maps & Voice Alerts';
      case 'admin':
        return 'Admin Panel';
      case 'profile':
        return 'My Account';
      default:
        return 'Home';
    }
  };

  return (
    <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 bg-[#0F0D0B]/88 backdrop-blur-2xl z-40 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-[#C9A45C]/18 shadow-[0_6px_30px_rgba(0,0,0,0.45)]">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/20 text-[#E2C27D] touch-target flex items-center justify-center shrink-0"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>

        <div
          onClick={() => onNavigate('overview')}
          className="lg:hidden flex items-center gap-2 cursor-pointer shrink-0 group"
          title="Go to Home"
        >
          <div className="w-8 h-8 rounded-md crest-emblem p-[1.5px] flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#12100D] rounded-[5px] flex items-center justify-center text-[#E2C27D]">
              <span className="material-symbols-outlined text-base">shield</span>
            </div>
          </div>
          <span className="font-heading font-semibold text-[#F5EFE6] text-lg tracking-wide hidden sm:inline group-hover:text-[#E2C27D] transition-colors">
            MyRoad Buddy
          </span>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden sm:inline font-telemetry-sm text-[10px] tracking-[0.18em] text-[#9A8E7D] uppercase">
            Menu
          </span>
          <span className="material-symbols-outlined text-sm text-[#C9A45C]/60 hidden sm:inline">
            chevron_right
          </span>
          <span className="font-heading text-lg sm:text-xl font-semibold text-[#F5EFE6] tracking-wide truncate">
            {getBreadcrumbName(currentTab)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden md:flex relative w-56 lg:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8E7D] text-lg">
            search
          </span>
          <input
            type="text"
            value={headerSearch}
            onChange={(e) => setHeaderSearch(e.target.value)}
            placeholder="Search road signs or rules..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#0B0A09]/90 border border-[#C9A45C]/20 rounded-lg text-xs text-[#F5EFE6] placeholder-[#776C5E] focus:outline-none focus:border-[#C9A45C] focus:ring-2 focus:ring-[#C9A45C]/15 transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onNavigate('academy');
              }
            }}
          />
        </div>

        <button
          onClick={() => onNavigate('academy')}
          title="Help & Road Signs Guide"
          className="p-2 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/15 text-[#E2C27D] transition-colors hidden sm:flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-xl">help</span>
        </button>

        {/* Alerts */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/15 text-[#D6CCBE] hover:text-[#E2C27D] transition-colors flex items-center justify-center"
            title="Updates"
          >
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E2C27D] shadow-[0_0_8px_rgba(226,194,125,0.8)] animate-pulse"></span>
          </button>

          {notificationsOpen && (
            <>
              <div
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setNotificationsOpen(false)}
              />
              <div className="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-2rem)] bg-[#14110E] border border-[#C9A45C]/30 rounded-xl p-4 shadow-[0_24px_56px_rgba(0,0,0,0.9)] z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-[#C9A45C]/15">
                  <span className="font-heading text-base font-semibold text-[#F5EFE6] tracking-wide">
                    Recent Updates
                  </span>
                  <span className="font-telemetry-sm text-[9px] text-[#E2C27D] bg-[#C9A45C]/15 px-2 py-0.5 rounded border border-[#C9A45C]/30 tracking-widest">
                    3 NEW
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="p-2.5 rounded-lg bg-[#C9A45C]/10 border border-[#C9A45C]/25">
                    <div className="font-semibold text-[#E2C27D]">Sign Scanner is Ready</div>
                    <div className="text-[11px] text-[#B9AFA0] mt-0.5">Upload any photo or video to detect road signs quickly.</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#D49B4B]/10 border border-[#D49B4B]/25">
                    <div className="font-semibold text-[#E4B263]">Pending Traffic Fine</div>
                    <div className="text-[11px] text-[#B9AFA0] mt-0.5">1 camera fine on Outer Ring Road is waiting for review.</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#4FA07B]/10 border border-[#4FA07B]/25">
                    <div className="font-semibold text-[#6BBF96]">108 Road Signs Updated</div>
                    <div className="text-[11px] text-[#B9AFA0] mt-0.5">All warning, mandatory, and info signs are ready to learn.</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Account / Sign In */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1 pr-3 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/25 transition-colors"
            >
              <div className="w-8 h-8 rounded-md crest-emblem flex items-center justify-center font-heading font-bold text-[#120F0B] text-base">
                {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-[#F5EFE6] truncate max-w-[120px]">
                  {user.full_name || user.email?.split('@')[0]}
                </span>
                <span className="text-[10px] text-[#E2C27D] font-mono">
                  {user.safety_score ? `Score: ${user.safety_score}` : 'Safe Driver'}
                </span>
              </div>
              <span className="material-symbols-outlined text-sm text-[#C9A45C]">
                arrow_drop_down
              </span>
            </button>

            {profileDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2.5 w-64 max-w-[calc(100vw-2rem)] bg-[#14110E] border border-[#C9A45C]/30 rounded-xl p-2.5 shadow-[0_24px_56px_rgba(0,0,0,0.9)] z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2.5 bg-[#0B0A09]/80 rounded-lg border border-[#C9A45C]/15 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-md crest-emblem flex items-center justify-center font-heading font-bold text-[#120F0B] text-lg shrink-0">
                        {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#F5EFE6] truncate">{user.full_name || 'Driver'}</div>
                        <div className="text-[11px] text-[#9A8E7D] truncate">{user.email}</div>
                      </div>
                    </div>
                    {user.role === 'admin' && (
                      <div className="mt-2 pt-1.5 border-t border-[#C9A45C]/12 flex items-center justify-between">
                        <span className="px-1.5 py-0.5 rounded bg-[#C9A45C]/15 border border-[#C9A45C]/35 text-[#E2C27D] font-mono text-[9px] font-bold tracking-widest">
                          ADMIN
                        </span>
                        <span className="text-[10px] text-[#C9A45C] font-mono">Full Access</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <button
                      onClick={() => {
                        onNavigate('profile');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D6CCBE] hover:text-[#F5EFE6] hover:bg-[#C9A45C]/10 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base text-[#C9A45C]">person</span>
                      My Account
                    </button>

                    <button
                      onClick={() => {
                        onNavigate('vehicles');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D6CCBE] hover:text-[#F5EFE6] hover:bg-[#C9A45C]/10 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base text-[#C9A45C]">directions_car</span>
                      My Cars
                    </button>

                    <button
                      onClick={() => {
                        onNavigate('challans');
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#D6CCBE] hover:text-[#F5EFE6] hover:bg-[#C9A45C]/10 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base text-[#E4B263]">receipt_long</span>
                      Traffic Fines
                    </button>
                  </div>

                  <div className="heritage-divider my-2"></div>

                  <button
                    onClick={() => {
                      onLogout();
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#DB7A72] hover:bg-[#C25A52]/15 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="btn-primary px-4 py-2 text-xs tracking-wider"
          >
            <span className="material-symbols-outlined text-base">lock_open</span>
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
