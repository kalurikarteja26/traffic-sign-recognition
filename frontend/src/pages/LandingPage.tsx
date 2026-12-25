import React from 'react';
import {
  Shield, Car, FileText, BookOpen, Video, Camera,
  CheckCircle, ArrowRight, Sparkles
} from 'lucide-react';

interface LandingPageProps {
  onOpenAuth: () => void;
  onExploreRules: () => void;
  onExploreAI: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  onExploreRules,
  onExploreAI,
}) => {
  const sampleSigns = [
    { id: 0, name: 'Stop Sign', tier: 'IMPORTANT', icon: '🛑', action: 'Stop your vehicle fully before the white line.' },
    { id: 1, name: 'Give Way', tier: 'IMPORTANT', icon: '⚠️', action: 'Let cars on the main road pass first.' },
    { id: 2, name: 'Speed Limit 50', tier: 'WARNING', icon: '⏱️', action: 'Do not drive faster than 50 km/h here.' },
    { id: 43, name: 'Pedestrian Crossing', tier: 'IMPORTANT', icon: '🚶', action: 'Slow down and let people walk across safely.' },
    { id: 44, name: 'School Ahead', tier: 'WARNING', icon: '🏫', action: 'Slow down — children may be crossing.' },
    { id: 87, name: 'Hospital', tier: 'INFO', icon: '🏥', action: 'Hospital nearby — do not honk.' },
  ];

  return (
    <div className="space-y-24 py-10">
      <section className="relative max-w-5xl mx-auto px-4 text-center pt-8 sm:pt-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C9A45C]/10 border border-[#C9A45C]/35 text-[#E2C27D] text-[10px] font-mono font-semibold tracking-[0.18em] uppercase mb-8">
          <Sparkles className="w-3.5 h-3.5 text-[#E2C27D]" />
          <span>Simple Road Safety App for India</span>
        </div>

        <h1 className="font-heading font-semibold text-5xl sm:text-6xl lg:text-7xl tracking-wide text-[#F5EFE6] max-w-4xl mx-auto leading-[1.08]">
          Easy Road Safety for{' '}
          <span className="italic gold-text-gradient">Every Indian Driver</span>
        </h1>

        <div className="heritage-divider w-36 mx-auto my-7" />

        <p className="text-base sm:text-lg text-[#C9BFB0] max-w-2xl mx-auto leading-relaxed font-light">
          One friendly app to manage <span className="text-[#E2C27D] font-medium">your cars</span>,{' '}
          <span className="text-[#E4B263] font-medium">traffic fines</span>,{' '}
          <span className="text-[#80CFA7] font-medium">road sign learning</span>, and{' '}
          <span className="text-[#F5EFE6] font-medium">dashcam videos</span>.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button onClick={onOpenAuth} className="btn-primary text-sm px-8 py-3.5 tracking-wide">
            <span>Open MyRoad Buddy</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={onExploreRules} className="btn-secondary text-sm px-6 py-3.5">
            <BookOpen className="w-4 h-4 text-[#C9A45C]" />
            <span>See 108 Road Signs</span>
          </button>
          <button onClick={onExploreAI} className="btn-secondary text-sm px-6 py-3.5">
            <Camera className="w-4 h-4 text-[#E2C27D]" />
            <span>Try Sign Scanner</span>
          </button>
        </div>

        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {[
            { val: '108', label: 'Indian Road Signs' },
            { val: '3', label: 'Voice Alert Languages' },
            { val: '100%', label: 'Private Video Storage' },
            { val: 'Fast', label: 'Instant Sign Scanning' },
          ].map((m) => (
            <div key={m.label} className="titanium-card p-5 text-center">
              <div className="font-heading text-4xl font-semibold text-[#E2C27D] leading-none">{m.val}</div>
              <div className="text-[10px] text-[#9A8E7D] mt-2 uppercase tracking-[0.14em] font-mono">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <span className="font-mono text-[10px] text-[#C9A45C] tracking-[0.22em] uppercase block mb-2">
            What&apos;s Inside
          </span>
          <h2 className="font-heading font-semibold text-4xl sm:text-5xl text-[#F5EFE6]">
            Everything a Driver Needs
          </h2>
          <div className="heritage-divider w-24 mx-auto my-4" />
          <p className="text-[#9A8E7D] max-w-xl mx-auto text-sm">
            Built to be simple, clear, and helpful on every daily drive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'My Cars',
              icon: Car,
              desc: 'Save details for your family cars, bikes, or EVs. Remember when your PUC and insurance expire.',
              tag: 'Multiple Vehicles',
            },
            {
              num: '02',
              title: 'Traffic Fines',
              icon: FileText,
              desc: 'Keep track of paid, pending, and wrong fines. Save receipt photos and open the official Parivahan site to pay.',
              tag: 'Official Payment Links',
            },
            {
              num: '03',
              title: 'Road Signs & Quiz',
              icon: BookOpen,
              desc: 'Learn 108 official Indian road signs with simple meanings, fine amounts, common mistakes, and fun quizzes.',
              tag: 'Easy to Understand',
            },
            {
              num: '04',
              title: 'Dashcam Videos',
              icon: Video,
              desc: 'Keep your dashcam clips safe in one private folder. Play them back anytime and add notes or bookmarks.',
              tag: 'Private & Safe',
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <div key={mod.num} className="titanium-panel p-7 flex flex-col justify-between group hover:border-[#C9A45C]/45 transition-colors">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#C9A45C]/12 border border-[#C9A45C]/30 flex items-center justify-center text-[#E2C27D]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-heading italic text-3xl text-[#C9A45C]/40">{mod.num}</span>
                  </div>
                  <h3 className="font-heading font-semibold text-2xl text-[#F5EFE6]">{mod.title}</h3>
                  <p className="text-sm text-[#B9AFA0] mt-2.5 leading-relaxed">{mod.desc}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#C9A45C]/14 text-[11px] font-mono text-[#E2C27D] flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#6BBF96]" /> {mod.tag}
                </div>
              </div>
            );
          })}

          <div className="titanium-panel p-7 flex flex-col justify-between md:col-span-2 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E2C27D] to-transparent opacity-60" />
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-[#C9A45C]/12 border border-[#C9A45C]/30 flex items-center justify-center text-[#E2C27D]">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="font-heading italic text-3xl text-[#C9A45C]/40">05</span>
              </div>
              <h3 className="font-heading font-semibold text-2xl text-[#F5EFE6]">Automatic Sign Scanner</h3>
              <p className="text-sm text-[#B9AFA0] mt-2.5 leading-relaxed max-w-2xl">
                Upload a road photo, dashcam video, or turn on your live camera. The app automatically spots Indian road signs, tells you what each sign means, and saves snapshots with timestamps.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#C9A45C]/14 text-[11px] font-mono text-[#E2C27D] flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-[#6BBF96]" /> Works with Photos, Videos & Live Camera
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4">
        <div className="titanium-panel p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#C9A45C]/15">
            <div>
              <h2 className="font-heading font-semibold text-3xl text-[#F5EFE6]">108 Indian Road Signs Guide</h2>
              <p className="text-xs sm:text-sm text-[#9A8E7D]">Clear meanings and official fine rules from the Motor Vehicles Act</p>
            </div>
            <button onClick={onExploreRules} className="btn-secondary text-xs sm:text-sm">
              <span>See All 108 Signs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {sampleSigns.map((s) => (
              <div key={s.id} className="titanium-card p-4 flex items-start gap-3">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-heading font-semibold text-lg text-[#F5EFE6]">{s.name}</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                      s.tier === 'IMPORTANT' ? 'bg-[#C25A52]/14 text-[#E0928C] border-[#C25A52]/30' :
                      s.tier === 'WARNING' ? 'bg-[#D49B4B]/14 text-[#E4B263] border-[#D49B4B]/30' :
                      'bg-[#C9A45C]/14 text-[#E2C27D] border-[#C9A45C]/30'
                    }`}>
                      {s.tier}
                    </span>
                  </div>
                  <p className="text-xs text-[#9A8E7D] mt-1 line-clamp-2">{s.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4">
        <div className="titanium-card p-6 sm:p-8 border-[#C9A45C]/25 flex items-start gap-4">
          <Shield className="w-6 h-6 text-[#C9A45C] shrink-0 mt-1" />
          <div className="space-y-1.5">
            <h4 className="font-heading font-semibold text-2xl text-[#F5EFE6]">Honest &amp; Helpful</h4>
            <p className="text-xs sm:text-sm text-[#B9AFA0] leading-relaxed">
              MyRoad Buddy is a helper tool to make learning road signs and managing your car easier. Alerts are only suggestions — always pay attention to the road. For paying traffic fines, we link you directly to official government Parivahan websites.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 pb-6">
        <div className="titanium-panel p-10 text-center space-y-5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E2C27D] to-transparent" />
          <h3 className="font-heading font-semibold text-3xl sm:text-4xl text-[#F5EFE6]">
            Ready to Try <span className="italic gold-text-gradient">MyRoad Buddy</span>?
          </h3>
          <p className="text-[#B9AFA0] text-sm max-w-lg mx-auto">
            Add your car, check your fines, and learn Indian road signs in one simple place.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button onClick={onOpenAuth} className="btn-primary text-sm px-7 py-3">
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={onExploreRules} className="btn-secondary text-sm px-6 py-3">
              <span>See 108 Road Signs</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
