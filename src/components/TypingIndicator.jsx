export default function TypingIndicator({ theme = 'dark' }) {
  const dotBase = theme === 'whatsapp'
    ? 'w-2 h-2 rounded-full bg-gray-400'
    : 'w-2 h-2 rounded-full bg-slate-400';

  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className={`${dotBase} animate-dot-bounce`}
          style={{ animationDelay: `${i * 160}ms` }}
        />
      ))}
    </div>
  );
}
