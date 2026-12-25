import React from 'react';

interface MobileBottomBarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  user?: any;
  onOpenAuth?: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  currentTab,
  onNavigate,
  user,
  onOpenAuth,
}) => {
  const tabs = [
    { id: 'overview', label: 'Home', icon: 'grid_view', auth: false },
    { id: 'vehicles', label: 'My Cars', icon: 'directions_car', auth: true },
    { id: 'challans', label: 'Fines', icon: 'receipt_long', auth: true },
    { id: 'academy', label: 'Signs', icon: 'school', auth: false },
    { id: 'nav-alerts', label: 'Maps', icon: 'navigation', auth: false },
  ];

  const handleSelect = (tabId: string, authRequired: boolean) => {
    if (authRequired && !user && onOpenAuth) {
      onOpenAuth();
      return;
    }
    onNavigate(tabId);
  };

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0F0D0B]/95 backdrop-blur-2xl border-t border-[#C9A45C]/22 px-2 py-1 safe-area-bottom shadow-[0_-10px_30px_rgba(0,0,0,0.75)]">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleSelect(tab.id, tab.auth)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all touch-target relative ${
                isActive ? 'text-[#E2C27D] font-semibold' : 'text-[#8C8070] hover:text-[#F5EFE6]'
              }`}
              aria-label={tab.label}
            >
              {isActive && (
                <div className="absolute -top-1 w-8 h-[2px] rounded-full bg-gradient-to-r from-[#8C6A2E] via-[#F0D69A] to-[#8C6A2E] shadow-[0_0_8px_rgba(226,194,125,0.6)]" />
              )}
              <span
                className={`material-symbols-outlined text-2xl transition-transform ${
                  isActive ? 'scale-105 text-[#E2C27D]' : 'text-[#8C8070]'
                }`}
              >
                {tab.icon}
              </span>
              <span className="text-[10px] tracking-wide mt-0.5 leading-none font-medium">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
