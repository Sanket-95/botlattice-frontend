const CHANNEL_CONFIG = {
  WA: { label: 'WhatsApp', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  WEB: { label: 'Website', color: 'text-sky-400 bg-sky-400/10 border-sky-400/20' },
  'WA+WEB': { label: 'WA + Web', color: 'text-violet-400 bg-violet-400/10 border-violet-400/20' },
};

export default function ChannelTag({ channel, size = 'sm' }) {
  const config = CHANNEL_CONFIG[channel] || CHANNEL_CONFIG.WEB;
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`inline-block font-mono font-medium rounded border ${config.color} ${sizeClass}`}>
      {config.label}
    </span>
  );
}
