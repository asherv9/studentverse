import { Sparkles } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 p-[1px] shadow-glow-sm">
        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-slate-950/90">
          <Sparkles className="h-4 w-4 text-cyan-300" />
        </div>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-display text-lg font-bold tracking-wider text-white">
            STUDENT<span className="neon-text">VERSE</span>
          </span>
          <span className="block text-[10px] font-medium tracking-[0.18em] text-cyan-400/80 uppercase">
            Intelligent Platform
          </span>
        </div>
      )}
    </div>
  );
}
