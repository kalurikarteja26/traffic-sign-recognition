import React from 'react';
import { Compass, AlertTriangle, Home, Navigation, BookOpen } from 'lucide-react';

interface NotFoundViewProps {
  onNavigate: (tab: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4 py-12 max-w-2xl mx-auto relative">
      <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-[#C9A45C]/20 animate-ping opacity-30 pointer-events-none" />
        <div className="absolute inset-4 rounded-full border border-[#C9A45C]/35 pointer-events-none" />
        <div className="w-16 h-16 rounded-2xl bg-[#C9A45C]/10 border border-[#C9A45C]/40 flex items-center justify-center text-[#E2C27D]">
          <Compass className="w-8 h-8 animate-spin" style={{ animationDuration: '12s' }} />
        </div>
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C25A52]/12 border border-[#C25A52]/30 text-[#E0928C] font-mono text-xs font-bold uppercase tracking-wider mb-3">
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Error 404 — Page Not Found</span>
      </div>

      <h1 className="font-heading font-semibold text-4xl text-[#F5EFE6] tracking-wide mb-3">
        We Couldn&apos;t Find That Page
      </h1>

      <p className="text-[#B9AFA0] text-sm sm:text-base leading-relaxed max-w-md mb-8">
        The link you opened might be old or typed wrong. Use the buttons below to go back to a working page.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 w-full">
        <button
          onClick={() => onNavigate('overview')}
          className="btn-primary text-xs sm:text-sm px-6 py-3"
        >
          <Home className="w-4 h-4" />
          <span>Go to Home</span>
        </button>

        <button
          onClick={() => onNavigate('nav-alerts')}
          className="btn-secondary text-xs sm:text-sm px-5 py-3 text-[#E2C27D]"
        >
          <Navigation className="w-4 h-4 text-[#E2C27D]" />
          <span>Open Maps & Alerts</span>
        </button>

        <button
          onClick={() => onNavigate('academy')}
          className="btn-secondary text-xs sm:text-sm px-5 py-3"
        >
          <BookOpen className="w-4 h-4 text-[#C9A45C]" />
          <span>See 108 Road Signs</span>
        </button>
      </div>

      <div className="mt-12 pt-6 border-t border-[#C9A45C]/18 w-full flex flex-wrap items-center justify-center gap-6 text-xs text-[#9A8E7D]">
        <button onClick={() => onNavigate('vehicles')} className="hover:text-[#E2C27D] transition-colors">My Cars</button>
        <span>•</span>
        <button onClick={() => onNavigate('challans')} className="hover:text-[#E2C27D] transition-colors">Traffic Fines</button>
        <span>•</span>
        <button onClick={() => onNavigate('vault')} className="hover:text-[#E2C27D] transition-colors">Dashcam Videos</button>
        <span>•</span>
        <button onClick={() => onNavigate('ai-studio')} className="hover:text-[#E2C27D] transition-colors">Sign Scanner</button>
      </div>
    </div>
  );
};
