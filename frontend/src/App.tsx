import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './pages/LandingPage';
import { DashboardView } from './pages/DashboardView';
import { GarageView } from './pages/GarageView';
import { ChallanView } from './pages/ChallanView';
import { RulesView } from './pages/RulesView';
import { VaultView } from './pages/VaultView';
import { AIStudioView } from './pages/AIStudioView';
import { ProfileView } from './pages/ProfileView';
import { AdminView } from './pages/AdminView';
import { NavigationAlertsView } from './pages/NavigationAlertsView';
import { NotFoundView } from './pages/NotFoundView';
import { Footer } from './components/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { ToastContainer } from './components/Toast';
import { api } from './api';
import { Shield, Lock, Phone, Mail, X } from 'lucide-react';

// Normalizes tab aliases and strips out query parameters or sub-routes
const normalizeTab = (raw: string): string => {
  const clean = raw
    .replace(/^#\/?/, '')
    .split('?')[0]
    .split('/')[0]
    .trim()
    .toLowerCase();

  if (!clean || clean === '' || clean === 'home') return 'overview';
  if (clean === 'dashboard') return 'overview';
  if (clean === 'garage') return 'vehicles';
  if (clean === 'rules') return 'academy';
  if (clean === 'navigation' || clean === 'nav' || clean === 'map' || clean === 'alerts') return 'nav-alerts';
  if (clean === '404' || clean === 'notfound') return 'notfound';

  const validTabs = [
    'overview',
    'vehicles',
    'challans',
    'academy',
    'vault',
    'ai-studio',
    'nav-alerts',
    'admin',
    'profile',
    'landing',
  ];
  return validTabs.includes(clean) ? clean : 'notfound';
};

const getTabFromLocation = (): string => {
  return normalizeTab(window.location.hash || 'overview');
};

export const App: React.FC = () => {
  const [currentTab, setCurrentTabState] = useState<string>(getTabFromLocation);
  const [user, setUser] = useState<any>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigate function that pushes browser history state
  const setCurrentTab = (tab: string, pushHistory = true) => {
    const target = normalizeTab(tab);
    setCurrentTabState(target);
    setMobileMenuOpen(false);

    const targetHash = `#${target}`;
    if (pushHistory) {
      if (window.location.hash !== targetHash) {
        window.history.pushState({ tab: target }, '', targetHash);
      }
    } else {
      window.history.replaceState({ tab: target }, '', targetHash);
    }
  };

  // Listen to popstate and hashchange events for 100% reliable back/forward navigation
  useEffect(() => {
    const handleUrlNavigation = (event?: PopStateEvent | HashChangeEvent) => {
      const stateTab = (event as PopStateEvent)?.state?.tab;
      const targetTab = stateTab ? normalizeTab(stateTab) : getTabFromLocation();
      setCurrentTabState(targetTab);
      setMobileMenuOpen(false);
    };

    const initialTab = getTabFromLocation();
    if (!window.history.state?.tab) {
      window.history.replaceState({ tab: initialTab }, '', `#${initialTab}`);
    }

    window.addEventListener('popstate', handleUrlNavigation);
    window.addEventListener('hashchange', handleUrlNavigation);

    return () => {
      window.removeEventListener('popstate', handleUrlNavigation);
      window.removeEventListener('hashchange', handleUrlNavigation);
    };
  }, []);

  // Dynamic Document Title and Meta Description Updater (Items 5 & 6)
  useEffect(() => {
    const tabMetadata: Record<string, { title: string; desc: string }> = {
      overview: {
        title: 'Home & Car Summary | MyRoad Buddy',
        desc: 'See your cars, pending fines, safety score, and saved dashcam clips at a glance.',
      },
      vehicles: {
        title: 'My Cars & Documents | MyRoad Buddy',
        desc: 'Manage your cars, bikes, EVs, PUC and insurance expiry dates, and FASTag balance.',
      },
      challans: {
        title: 'Traffic Fines & Challans | MyRoad Buddy',
        desc: 'Check pending traffic challans, dispute wrong fines with video proof, and open official Parivahan payment links.',
      },
      academy: {
        title: 'Road Signs & Safety Quiz | MyRoad Buddy',
        desc: 'Easy guide to 108 Indian road signs, traffic fine amounts, and fun safety quizzes.',
      },
      'nav-alerts': {
        title: 'Maps & Voice Alerts | MyRoad Buddy',
        desc: 'Live route map with voice alerts in English, Hindi, and Telugu for upcoming road signs and speed limits.',
      },
      vault: {
        title: 'Dashcam Video Storage | MyRoad Buddy',
        desc: 'Save and watch your private dashcam videos, add notes, and mark important moments.',
      },
      'ai-studio': {
        title: 'Sign Scanner Camera | MyRoad Buddy',
        desc: 'Scan photos, videos, or live camera to automatically recognize 108 Indian road signs.',
      },
      profile: {
        title: 'My Account & Privacy | MyRoad Buddy',
        desc: 'Update your name, phone, email, password, or download your account data.',
      },
      admin: {
        title: 'Admin Dashboard | MyRoad Buddy',
        desc: 'Manage users, system health, and activity logs.',
      },
      landing: {
        title: 'MyRoad Buddy — Simple Road Safety & Car Helper',
        desc: 'Easy all-in-one app for cars, traffic fines, road signs, and dashcam videos.',
      },
      notfound: {
        title: 'Page Not Found | MyRoad Buddy',
        desc: 'Sorry, we could not find the page you were looking for.',
      },
    };

    const currentMeta = tabMetadata[currentTab] || tabMetadata.notfound || tabMetadata.overview;
    document.title = currentMeta.title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', currentMeta.desc);
    }
  }, [currentTab]);

  // Check stored JWT token on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('aerovision_token');
      if (token) {
        try {
          const profile = await api.getProfile();
          setUser(profile);
        } catch (err) {
          console.error('Session expired or invalid:', err);
          api.logout();
          setUser(null);
        }
      }
      setCheckingAuth(false);
    };

    initAuth();
  }, []);

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login') => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    setAuthModalOpen(false);
    setCurrentTab('overview');
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setCurrentTab('overview');
  };

  // Guard for protected views
  const isProtectedTab = ['vehicles', 'garage', 'challans', 'vault', 'profile', 'admin'].includes(currentTab);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0B0A09] flex flex-col items-center justify-center text-[#D6CCBE]">
        <div className="w-14 h-14 rounded-xl crest-emblem p-[1.5px] flex items-center justify-center animate-pulse mb-5">
          <div className="w-full h-full bg-[#12100D] rounded-[10px] flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#E2C27D]" />
          </div>
        </div>
        <p className="font-heading text-2xl text-[#F5EFE6] tracking-wide mb-1">MyRoad Buddy</p>
        <p className="font-mono text-[10px] text-[#C9A45C] tracking-[0.22em] uppercase">
          Loading your app...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-background-base font-body-md text-body-md text-on-surface antialiased selection:bg-[#C9A45C] selection:text-[#120F0B] min-h-screen flex flex-col w-full max-w-full overflow-x-hidden relative">
      {/* Subtle Royal Heritage Architectural Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="heritage-lattice opacity-85"></div>
        <div className="guilloche-overlay"></div>

        {/* Refined Warm Champagne & Bronze Atmospheric Glows */}
        <div className="ambient-orb-1 absolute -top-48 -left-40 w-[620px] h-[620px] rounded-full bg-gradient-to-br from-[#C9A45C]/10 to-[#9A7836]/5 blur-[150px]" />
        <div className="ambient-orb-2 absolute top-1/3 -right-40 w-[560px] h-[560px] rounded-full bg-gradient-to-bl from-[#8C6A2E]/9 to-[#594320]/5 blur-[160px]" />
        <div className="ambient-orb-3 absolute -bottom-44 left-1/3 w-[680px] h-[680px] rounded-full bg-gradient-to-tr from-[#C9A45C]/7 to-[#4A3820]/6 blur-[170px]" />

        {/* Subtle Top Brass Hairline */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A45C]/40 to-transparent" />
      </div>

      {/* Desktop Fixed Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setMobileMenuOpen(false);
          setCurrentTab(tab);
        }}
        user={user}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      {/* Mobile Drawer Navigation (Item 3, 17, 18, 19) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md lg:hidden flex animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full bg-[#100E0C] border-r border-[#C9A45C]/25 p-5 flex flex-col justify-between overflow-y-auto shadow-[12px_0_40px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Header with Clickable Logo */}
              <div className="flex items-center justify-between pb-4 border-b border-[#C9A45C]/15 mb-4">
                <div
                  onClick={() => {
                    setCurrentTab(user ? 'overview' : 'landing');
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 cursor-pointer group"
                  title="Return to Overview"
                >
                  <div className="w-9 h-9 rounded-lg crest-emblem p-[1.5px] flex items-center justify-center">
                    <div className="w-full h-full bg-[#12100D] rounded-[6px] flex items-center justify-center text-[#E2C27D]">
                      <span className="material-symbols-outlined text-lg">shield</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-heading font-semibold text-[#F5EFE6] text-xl tracking-wide block leading-none">
                      MyRoad Buddy
                    </span>
                    <span className="font-mono text-[9px] text-[#C9A45C] tracking-[0.16em] uppercase block mt-1">
                      Road Safety Helper
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] text-[#9A8E7D] hover:text-[#F5EFE6]"
                  aria-label="Close navigation drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Member Status Header in Mobile Drawer */}
              {user && (
                <div className="mb-4 p-3 rounded-xl bg-[#0B0A09]/80 border border-[#C9A45C]/18 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md crest-emblem flex items-center justify-center font-heading font-bold text-[#120F0B] text-base shrink-0">
                    {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#F5EFE6] truncate">{user.full_name}</div>
                    <div className="text-[10px] text-[#C9A45C] font-mono truncate">{user.email}</div>
                  </div>
                </div>
              )}

              {/* Complete Navigation Items */}
              <nav className="flex flex-col gap-1 text-sm font-medium">
                {[
                  { id: 'overview', label: 'Home', icon: 'grid_view' },
                  { id: 'vehicles', label: 'My Cars', icon: 'directions_car' },
                  { id: 'challans', label: 'Traffic Fines', icon: 'receipt_long' },
                  { id: 'academy', label: 'Road Signs & Quiz', icon: 'school' },
                  { id: 'nav-alerts', label: 'Maps & Voice Alerts', icon: 'navigation' },
                  { id: 'vault', label: 'Dashcam Videos', icon: 'videocam' },
                  { id: 'ai-studio', label: 'Sign Scanner Camera', icon: 'smart_toy' },
                  { id: 'profile', label: 'My Account', icon: 'person' },
                  ...(user && user.role === 'admin'
                    ? [{ id: 'admin', label: 'Admin Panel', icon: 'security' }]
                    : []),
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-left transition-all ${
                      currentTab === item.id
                        ? 'bg-[#C9A45C]/18 text-[#F5EFE6] border border-[#C9A45C]/40 font-semibold'
                        : 'text-[#B9AFA0] border border-transparent hover:bg-[#1A1613] hover:text-[#F5EFE6]'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-lg ${currentTab === item.id ? 'text-[#E2C27D]' : 'text-[#8C8070]'}`}>{item.icon}</span>
                    <span className="text-xs sm:text-sm">{item.label}</span>
                  </button>
                ))}
              </nav>

              {/* Emergency Helplines */}
              <div className="mt-6 pt-4 border-t border-[#C9A45C]/15">
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#C9A45C] font-semibold block mb-2">
                  Emergency Helplines
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href="tel:112"
                    className="p-2 rounded-lg bg-[#C25A52]/12 border border-[#C25A52]/30 text-[#E0928C] flex items-center gap-1.5 font-mono"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>112 (Police)</span>
                  </a>
                  <a
                    href="tel:1033"
                    className="p-2 rounded-lg bg-[#D49B4B]/12 border border-[#D49B4B]/30 text-[#E4B263] flex items-center gap-1.5 font-mono"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>1033 (NHAI)</span>
                  </a>
                </div>
              </div>

              <div className="mt-3">
                <a
                  href="mailto:support@myroadbuddy.in"
                  className="flex items-center gap-2 p-2 rounded-lg bg-[#C9A45C]/10 border border-[#C9A45C]/25 text-[#E2C27D] text-xs font-mono"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span className="truncate">support@myroadbuddy.in</span>
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C9A45C]/15 mt-6">
              {user ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs text-[#DB7A72] rounded-lg hover:bg-[#C25A52]/15 border border-[#C25A52]/30 font-mono font-semibold"
                >
                  <span className="material-symbols-outlined text-base">logout</span>
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleOpenAuth('login');
                    setMobileMenuOpen(false);
                  }}
                  className="btn-primary w-full py-2.5 text-xs"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Cockpit Layout Container (Offset by sidebar width on desktop) */}
      <div className="lg:pl-72 flex-1 flex flex-col relative z-10 w-full max-w-full overflow-x-hidden">
        {/* Fixed Top Header */}
        <Header
          currentTab={currentTab}
          user={user}
          onOpenAuth={() => handleOpenAuth('login')}
          onLogout={handleLogout}
          onNavigate={(tab) => setCurrentTab(tab)}
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Viewport Content Stage (pb-20 on mobile to clear MobileBottomBar) */}
        <main className="w-full pt-16 flex-1 px-3 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 max-w-full overflow-x-hidden">
          {/* Protected View Fallback for non-authenticated state */}
          {isProtectedTab && !user ? (
            <div className="titanium-panel p-6 sm:p-12 text-center max-w-lg mx-auto my-12 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 text-amber-400">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="font-heading font-semibold text-3xl text-[#F5EFE6] mb-2">
                Please Sign In First
              </h2>
              <p className="text-sm text-[#B9AFA0] mb-6">
                Sign in or create a free account to see your cars, traffic fines, saved dashcam videos, and safety score.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="btn-primary text-xs"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setCurrentTab('overview')}
                  className="btn-secondary text-xs"
                >
                  Back to Home
                </button>
              </div>
            </div>
          ) : (
            <div key={currentTab} className="page-transition">
              {currentTab === 'landing' && (
                <LandingPage
                  onOpenAuth={() => handleOpenAuth('login')}
                  onExploreRules={() => setCurrentTab('academy')}
                  onExploreAI={() => setCurrentTab('ai-studio')}
                />
              )}

              {(currentTab === 'overview' || currentTab === 'dashboard') && (
                <DashboardView user={user} onNavigate={(tab) => setCurrentTab(tab)} />
              )}

              {(currentTab === 'vehicles' || currentTab === 'garage') && <GarageView />}

              {currentTab === 'challans' && <ChallanView />}

              {(currentTab === 'academy' || currentTab === 'rules') && <RulesView />}

              {currentTab === 'vault' && <VaultView />}

              {currentTab === 'ai-studio' && <AIStudioView />}

              {currentTab === 'nav-alerts' && <NavigationAlertsView />}

              {currentTab === 'profile' && (
                <ProfileView
                  user={user}
                  onUserUpdated={(u) => setUser(u)}
                  onLogout={handleLogout}
                />
              )}

              {currentTab === 'admin' && <AdminView />}

              {currentTab === 'notfound' && (
                <NotFoundView onNavigate={(tab) => setCurrentTab(tab)} />
              )}
            </div>
          )}

          {/* Global Cockpit Footer (Item 7, 9, 17, 18, 19) */}
          <Footer onNavigate={(tab) => setCurrentTab(tab)} user={user} />
        </main>
      </div>

      {/* Mobile App Bottom Navigation Bar (Item 3 & 20) */}
      <MobileBottomBar
        currentTab={currentTab}
        onNavigate={(tab) => setCurrentTab(tab)}
        user={user}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      {/* Global Toast Notification Container (Item 12 & 13) */}
      <ToastContainer />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleLoginSuccess}
        initialMode={authInitialMode}
      />
    </div>
  );
};

export default App;
