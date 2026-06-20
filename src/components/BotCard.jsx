import { useNavigate } from 'react-router-dom';
import ChannelTag from './ChannelTag.jsx';
import { getIconComponent } from '../lib/icons.jsx';

export default function BotCard({ bot }) {
  const navigate = useNavigate();
  const Icon = getIconComponent(bot.icon);

  return (
    <button
      onClick={() => navigate(`/bots/${bot.id}`)}
      className="group w-full text-left card-shine border-glow rounded-2xl bg-surface-800/60 hover:scale-[1.02] hover:bg-surface-700/60 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-transform duration-200 overflow-hidden"
      data-reveal
    >
      {/* Top band: subtle gradient + LIVE DEMO badge */}
      <div className="relative px-6 pt-5 pb-4 border-b border-white/5 flex items-center justify-between">
        {/* Ambient glow behind icon */}
        <div className="absolute top-0 left-0 w-32 h-16 bg-brand-500/8 blur-2xl rounded-full pointer-events-none" />

        {/* Icon */}
        <div className="relative w-11 h-11 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 group-hover:bg-brand-500/20 group-hover:border-brand-500/40 group-hover:text-brand-300 transition-all duration-200">
          <Icon size={20} />
        </div>

        {/* LIVE DEMO pill — the key signal */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/12 border border-brand-500/25 group-hover:bg-brand-500/22 group-hover:border-brand-500/50 transition-all duration-200">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-400" />
          </span>
          <span className="text-[10px] font-mono font-semibold text-brand-300 tracking-wide uppercase">
            Live demo
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {/* Channel tag + name */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-white font-semibold text-base leading-snug group-hover:text-brand-200 transition-colors duration-200">
            {bot.name}
          </h3>
          <ChannelTag channel={bot.channel} />
        </div>

        {/* Tagline */}
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-5">
          {bot.tagline}
        </p>

        {/* CTA row — looks like a button inside the card */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-brand-600/10 border border-brand-500/20 group-hover:bg-brand-600/20 group-hover:border-brand-500/40 transition-all duration-200">
          <span className="text-brand-300 text-xs font-semibold">
            Try it — type a message
          </span>
          <div className="flex items-center gap-1 text-brand-400 group-hover:text-brand-200 group-hover:translate-x-0.5 transition-all duration-200">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </button>
  );
}
