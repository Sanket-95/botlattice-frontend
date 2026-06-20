// flex-col + h-full so children can use flex-1 to fill available height
export default function BrowserFrame({ children, url = 'yourbusiness.com', className = '' }) {
  return (
    <div className={`rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-surface-700 flex flex-col ${className}`}>
      {/* Browser chrome bar */}
      <div className="flex-shrink-0 bg-surface-600 border-b border-white/10 px-4 py-3 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
        </div>
        <div className="flex-1 bg-surface-800 rounded-md px-3 py-1 flex items-center gap-2">
          <svg className="w-3 h-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span className="text-slate-400 text-xs font-mono">{url}</span>
        </div>
      </div>
      {/* Content area — flex-1 so the widget panel can fill remaining height */}
      <div className="flex-1 flex flex-col min-h-0">
        {children}
      </div>
    </div>
  );
}
