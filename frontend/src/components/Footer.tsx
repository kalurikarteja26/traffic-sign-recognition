import React from 'react';
import { Phone, Mail, ExternalLink, ArrowUp, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
  user?: any;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, user }) => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full border-t border-[#C9A45C]/20 bg-[#0D0B09]/92 backdrop-blur-xl text-[#9A8E7D] text-xs mt-16 pt-12 pb-24 lg:pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#C9A45C]/15">
          {/* Column 1: Brand & Helplines */}
          <div className="space-y-4">
            <div
              onClick={() => {
                onNavigate(user ? 'overview' : 'landing');
                scrollToTop();
              }}
              className="flex items-center gap-3 cursor-pointer group w-fit"
              title="Go to Home"
            >
              <div className="w-10 h-10 rounded-lg crest-emblem p-[1.5px] flex items-center justify-center group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#12100D] rounded-[6px] flex items-center justify-center text-[#E2C27D]">
                  <span className="material-symbols-outlined text-xl">shield</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-semibold text-2xl text-[#F5EFE6] group-hover:text-[#E2C27D] transition-colors tracking-wide leading-none">
                  MyRoad Buddy
                </span>
                <span className="font-telemetry-sm text-[9px] text-[#C9A45C] tracking-[0.16em] uppercase mt-1">
                  Road Safety Helper
                </span>
              </div>
            </div>

            <p className="text-xs text-[#B9AFA0] leading-relaxed">
              A simple app for Indian drivers to track cars, check traffic fines, learn 108 road signs, and keep dashcam videos safe.
            </p>

            <div className="pt-2">
              <span className="font-telemetry-sm text-[9px] uppercase font-semibold text-[#C9A45C] tracking-[0.16em] block mb-2">
                24/7 Emergency Numbers
              </span>
              <div className="flex flex-wrap gap-2 text-xs">
                <a
                  href="tel:112"
                  className="px-2.5 py-1 rounded bg-[#C25A52]/12 border border-[#C25A52]/30 text-[#E0928C] hover:bg-[#C25A52]/20 transition-colors flex items-center gap-1.5 font-mono font-semibold"
                >
                  <Phone className="w-3 h-3" />
                  <span>112</span>
                </a>
                <a
                  href="tel:1033"
                  className="px-2.5 py-1 rounded bg-[#D49B4B]/12 border border-[#D49B4B]/30 text-[#E4B263] hover:bg-[#D49B4B]/20 transition-colors flex items-center gap-1.5 font-mono font-semibold"
                >
                  <Phone className="w-3 h-3" />
                  <span>1033 Highway</span>
                </a>
                <a
                  href="tel:1095"
                  className="px-2.5 py-1 rounded bg-[#C9A45C]/12 border border-[#C9A45C]/30 text-[#E2C27D] hover:bg-[#C9A45C]/20 transition-colors flex items-center gap-1.5 font-mono font-semibold"
                >
                  <Phone className="w-3 h-3" />
                  <span>1095 Traffic</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="font-heading font-semibold text-[#F5EFE6] text-lg tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs">
              {[
                { id: 'overview', icon: 'grid_view', label: 'Home' },
                { id: 'vehicles', icon: 'directions_car', label: 'My Cars' },
                { id: 'challans', icon: 'receipt_long', label: 'Traffic Fines' },
                { id: 'academy', icon: 'school', label: 'Road Signs & Quiz' },
                { id: 'nav-alerts', icon: 'navigation', label: 'Maps & Voice Alerts' },
                { id: 'vault', icon: 'videocam', label: 'Dashcam Videos' },
                { id: 'ai-studio', icon: 'smart_toy', label: 'Sign Scanner Camera' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => {
                      onNavigate(link.id);
                      scrollToTop();
                    }}
                    className="hover:text-[#E2C27D] transition-colors flex items-center gap-2 text-left text-[#B9AFA0]"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#C9A45C]">{link.icon}</span>
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Websites */}
          <div className="space-y-3">
            <h3 className="font-heading font-semibold text-[#F5EFE6] text-lg tracking-wide">
              Official Govt Websites
            </h3>
            <ul className="space-y-2 text-xs">
              {[
                { href: 'https://morth.nic.in/', label: 'Ministry of Road Transport (MoRTH)' },
                { href: 'https://parivahan.gov.in/parivahan/', label: 'Parivahan Sewa Portal' },
                { href: 'https://echallan.parivahan.gov.in/', label: 'Pay eChallan Online' },
                { href: 'https://vahan.parivahan.gov.in/puc/', label: 'Check PUC Pollution Status' },
                { href: 'https://irc.nic.in/', label: 'Indian Road Sign Rules' },
                { href: 'https://delhitrafficpolice.nic.in/', label: 'State Traffic Police' },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#E2C27D] transition-colors flex items-center gap-1.5 text-[#B9AFA0]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#9A7836]" />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Help */}
          <div className="space-y-3">
            <h3 className="font-heading font-semibold text-[#F5EFE6] text-lg tracking-wide">
              Need Help?
            </h3>
            <p className="text-xs text-[#B9AFA0] leading-relaxed">
              Have a question about a wrong traffic fine, your saved videos, or your car details? Reach out anytime.
            </p>
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A45C] shrink-0" />
                <div>
                  <span className="text-[9px] text-[#8A7E6E] block uppercase tracking-widest font-mono">Free Help Line</span>
                  <a href="tel:+9118002081033" className="text-xs font-mono font-semibold text-[#F5EFE6] hover:text-[#E2C27D] transition-colors">
                    +91 1800-208-1033
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A45C] shrink-0" />
                <div>
                  <span className="text-[9px] text-[#8A7E6E] block uppercase tracking-widest font-mono">Support Email</span>
                  <a href="mailto:support@myroadbuddy.in" className="text-xs font-mono text-[#E2C27D] hover:text-[#F5EFE6] transition-colors">
                    support@myroadbuddy.in
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D49B4B] shrink-0" />
                <div>
                  <span className="text-[9px] text-[#8A7E6E] block uppercase tracking-widest font-mono">Fine Help Desk</span>
                  <a href="mailto:fines@myroadbuddy.in" className="text-xs font-mono text-[#E4B263] hover:text-[#F5EFE6] transition-colors">
                    fines@myroadbuddy.in
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2 text-xs">
            <span className="text-[#F5EFE6] font-medium">
              © {currentYear} MyRoad Buddy — Road Safety Helper.
            </span>
            <span className="hidden sm:inline text-[#C9A45C]/40">•</span>
            <span className="text-[#9A8E7D]">Student Project (B.Tech AI & ML)</span>
            <span className="hidden sm:inline text-[#C9A45C]/40">•</span>
            <span className="text-[#6BBF96] font-mono text-[11px] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Official Indian Road Signs
            </span>
          </div>

          <button
            onClick={scrollToTop}
            className="px-3 py-1.5 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/25 text-[#E2C27D] transition-colors flex items-center gap-1.5 text-[11px] font-mono tracking-widest"
            title="Scroll to Top"
          >
            <span>TOP</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
