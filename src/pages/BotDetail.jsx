import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BrowserFrame from '../components/BrowserFrame.jsx';
import ChatBubble from '../components/ChatBubble.jsx';
import TypingIndicator from '../components/TypingIndicator.jsx';
import ChannelTag from '../components/ChannelTag.jsx';
import { getIconComponent } from '../lib/icons.jsx';

const WA_WALLPAPER_SVG = "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23b2a99a' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

const BOT_GREETINGS = {
  'order-browse':        "Hi! I'm your shopping assistant. Tell me what you're looking for, or browse by category.",
  'appointment':         "Hello! I can help you book, reschedule, or cancel an appointment. What would you like to do?",
  'industrial-amc':      "Hi there. Describe the fault or error code you're seeing and I'll help diagnose it.",
  'front-desk':          "Welcome! Ask me anything — hours, location, pricing, documents required. I've got you.",
  'status-verification': "Hello! Share your reference or application number and I'll pull up the current status.",
  'registration-exam':   "Hi! I can walk you through registration step by step. Which course or exam are you interested in?",
};

const BOT_STARTERS = {
  'order-browse':        ['What products do you have?', 'Show me Electronics', 'I want to place an order'],
  'appointment':         ["I'd like to book an appointment", 'What slots are available?', 'Can I reschedule?'],
  'industrial-amc':      ['Error code E-14 on chiller unit', 'Compressor making a grinding noise', 'I need to escalate a fault'],
  'front-desk':          ['What are your working hours?', 'What documents do I need?', 'Where are you located?'],
  'status-verification': ['Check my application status', 'Track order APP-2024-88341', 'Check document verification'],
  'registration-exam':   ['Register for the June batch', 'What courses are available?', 'How do I sign up?'],
};

/* ── Hint bubble — points at input on page load, hides on first action ── */
function HintBubble({ visible, theme = 'dark' }) {
  if (!visible) return null;

  const bubble = theme === 'whatsapp'
    ? 'bg-white text-gray-800 border border-gray-200 shadow-xl'
    : 'bg-surface-600 text-white border border-brand-500/40 shadow-xl shadow-brand-500/10';

  const arrow = theme === 'whatsapp'
    ? 'border-b border-r border-gray-200 bg-white'
    : 'border-b border-r border-brand-500/40 bg-surface-600';

  return (
    <div
      className="absolute bottom-14 left-0 right-0 z-30 flex flex-col items-center pointer-events-none"
      style={{ animation: 'fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both' }}
    >
      {/* Cloud bubble */}
      <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl ${bubble}`}>
        {/* Chat bubble icon */}
        <svg className={`w-4 h-4 flex-shrink-0 ${theme === 'whatsapp' ? 'text-[#25D366]' : 'text-brand-400'}`} viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
        <span className="text-xs font-semibold whitespace-nowrap">Type here to chat with bot</span>
      </div>

      {/* Arrow pointing down toward input */}
      <div
        className={`w-3 h-3 rotate-45 -mt-[7px] ${arrow}`}
        style={{ boxShadow: 'none' }}
      />

      {/* Bouncing chevron below arrow */}
      <svg
        className={`w-4 h-4 mt-1 ${theme === 'whatsapp' ? 'text-[#25D366]' : 'text-brand-400'}`}
        style={{ animation: 'dotBounce 1s ease-in-out infinite', animationDelay: '0ms' }}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
}

/* ── Starter suggestions ─────────────────────────────────────── */
function StarterPills({ starters, onSelect, theme = 'dark' }) {
  if (!starters?.length) return null;

  if (theme === 'whatsapp') {
    return (
      <div className="px-3 pt-2 pb-3">
        <div className="flex items-center gap-1.5 mb-2.5">
          <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/>
          </svg>
          <span className="text-[10px] text-gray-400 font-medium">Tap to send</span>
        </div>
        <div className="flex flex-col gap-1.5">
          {starters.map(q => (
            <button
              key={q}
              onClick={() => onSelect(q)}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-white border border-[#25D366]/30 text-gray-700 text-[10px] font-medium hover:border-[#25D366]/70 hover:bg-[#f0fff4] active:scale-[0.98] transition-all duration-150 flex items-center justify-between group"
            >
              <span>{q}</span>
              <svg className="w-3 h-3 text-[#25D366] opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 pt-2 pb-3">
      <div className="flex items-center gap-1.5 mb-2.5">
        <svg className="w-3 h-3 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/>
        </svg>
        <span className="text-[11px] text-slate-400 font-medium">Tap to send</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {starters.map(q => (
          <button
            key={q}
            onClick={() => onSelect(q)}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-brand-500/8 border border-brand-500/25 text-brand-200 text-xs font-medium hover:bg-brand-500/18 hover:border-brand-500/55 active:scale-[0.98] transition-all duration-150 flex items-center justify-between group"
          >
            <span>{q}</span>
            <svg className="w-3.5 h-3.5 text-brand-400 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-150" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Chat interface ───────────────────────────────────────────── */
function ChatInterface({ botId, channel, activeView, starters }) {
  const [messages, setMessages]   = useState([]);
  const [isTyping, setIsTyping]   = useState(false);
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [greeted, setGreeted]     = useState(false);
  const [showHint, setShowHint]   = useState(false);
  const sessionId          = useRef(`session-${botId}-${Date.now()}`);
  const scrollContainerRef = useRef(null);

  // Scroll within container only
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isTyping]);

  // Auto-greeting on mount — shows the bot is alive
  useEffect(() => {
    const greeting = BOT_GREETINGS[botId];
    if (!greeting || greeted) return;
    setGreeted(true);
    setIsTyping(true);
    const t1 = setTimeout(() => {
      setIsTyping(false);
      setMessages([{ sender: 'bot', text: greeting, id: Date.now(), timestamp: new Date().toISOString() }]);
      // Show hint bubble 400ms after greeting appears
      const t2 = setTimeout(() => setShowHint(true), 400);
      return () => clearTimeout(t2);
    }, 1300);
    return () => clearTimeout(t1);
  }, [botId, greeted]);

  // Dismiss hint on any user interaction
  function dismissHint() { setShowHint(false); }

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;
    dismissHint();
    setMessages(prev => [...prev, {
      sender: 'user', text: text.trim(),
      timestamp: new Date().toISOString(), id: Date.now(),
    }]);
    setInput('');
    setIsTyping(true);
    setIsLoading(true);

    try {
      const response = await api.sendMessage(botId, sessionId.current, text.trim());
      const delay = Math.min(Math.max(response.text.length * 16, 700), 2200);
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { ...response, id: Date.now() }]);
        setIsLoading(false);
      }, delay);
    } catch {
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          sender: 'bot', text: 'Connection issue. Please try again.',
          id: Date.now(), timestamp: new Date().toISOString(),
        }]);
        setIsLoading(false);
      }, 800);
    }
  }, [botId, isLoading]);

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  }

  function handleReset() {
    setMessages([]); setIsTyping(false); setIsLoading(false);
    setGreeted(false); setShowHint(false);
    api.resetSession(botId, sessionId.current).catch(() => {});
    sessionId.current = `session-${botId}-${Date.now()}`;
  }

  const showStarters = !messages.some(m => m.sender === 'user');
  const isWA = activeView === 'WA';

  /* ── WhatsApp view ── */
  if (isWA) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-0">
        <PhoneFrame>
          {/* WA header */}
          <div className="bg-[#075E54] pt-7 pb-3 px-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-300/30 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
              </svg>
            </div>
            <div className="flex-1">
              <div className="text-white text-xs font-semibold">Business Bot</div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-emerald-200 text-[10px]">online</span>
              </div>
            </div>
            <button onClick={handleReset} className="text-white/50 hover:text-white text-[10px] px-2 py-1 rounded transition-colors">
              Restart
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollContainerRef}
            className="overflow-y-auto py-3"
            style={{
              height: showStarters ? 'calc(100% - 232px)' : 'calc(100% - 112px)',
              background: '#e5ddd5',
              backgroundImage: WA_WALLPAPER_SVG,
            }}
          >
            <div className="px-3 space-y-0.5">
              {messages.map(msg => (
                <ChatBubble key={msg.id} sender={msg.sender} text={msg.text} timestamp={msg.timestamp} theme="whatsapp" />
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-sm shadow-sm">
                    <TypingIndicator theme="whatsapp" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Starters */}
          {showStarters && !isTyping && (
            <div style={{ background: '#f0f0f0' }} className="border-t border-gray-200">
              <StarterPills starters={starters} onSelect={sendMessage} theme="whatsapp" />
            </div>
          )}

          {/* Hint bubble — floats above the input bar */}
          <HintBubble visible={showHint} theme="whatsapp" />

          {/* Input */}
          <div className="absolute bottom-0 left-0 right-0 bg-[#f0f0f0] border-t border-gray-200 px-3 py-2.5 flex items-center gap-2">
            <input
              className={`flex-1 bg-white rounded-full px-4 py-2 text-[11px] text-gray-700 placeholder-gray-400 outline-none transition-shadow duration-300 ${
                showHint ? 'shadow-[0_0_0_2px_#25D366]' : 'focus:shadow-[0_0_0_1.5px_#25D366]'
              }`}
              placeholder="Type a message…"
              value={input}
              onChange={e => { dismissHint(); setInput(e.target.value); }}
              onFocus={dismissHint}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              autoComplete="off"
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="w-8 h-8 rounded-full bg-[#075E54] flex items-center justify-center disabled:opacity-40 hover:bg-[#128C7E] active:scale-95 transition-all duration-150"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </PhoneFrame>
      </div>
    );
  }

  /* ── Web widget view ── */
  return (
    <BrowserFrame url="yourbusiness.com" className="flex-1 min-h-0 w-full">
      <div className="flex-shrink-0 bg-slate-100 h-14 flex items-center justify-center">
        <div className="text-slate-300 text-xs">Website content</div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 bg-surface-700 relative">
        {/* Widget header */}
        <div className="flex-shrink-0 bg-brand-700 px-4 py-3 flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div className="flex-1">
            <div className="text-white text-xs font-semibold">Support Bot</div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-brand-200 text-[10px]">online — replies instantly</span>
            </div>
          </div>
          <button onClick={handleReset} className="text-white/50 hover:text-white text-xs px-2 py-1 rounded transition-colors">
            Restart
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto min-h-0 px-3 py-3 space-y-1"
        >
          {messages.map(msg => (
            <ChatBubble key={msg.id} sender={msg.sender} text={msg.text} timestamp={msg.timestamp} theme="dark" />
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-surface-600 rounded-2xl rounded-tl-sm border border-white/5">
                <TypingIndicator theme="dark" />
              </div>
            </div>
          )}
        </div>

        {/* Starters */}
        {showStarters && !isTyping && (
          <div className="flex-shrink-0 border-t border-white/5 bg-surface-800/40">
            <StarterPills starters={starters} onSelect={sendMessage} theme="dark" />
          </div>
        )}

        {/* Hint bubble — floats above the input bar */}
        <HintBubble visible={showHint} theme="dark" />

        {/* Input */}
        <div className="flex-shrink-0 px-3 py-2.5 border-t border-white/5 flex items-center gap-2">
          <input
            className={`flex-1 bg-surface-600 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none border transition-all duration-300 ${
              showHint
                ? 'border-brand-500/70 shadow-[0_0_0_3px_rgba(99,102,241,0.18)]'
                : 'border-white/5 focus:border-brand-500/50 focus:shadow-[0_0_0_2px_rgba(99,102,241,0.12)]'
            }`}
            placeholder="Type a message and hit Enter…"
            value={input}
            onChange={e => { dismissHint(); setInput(e.target.value); }}
            onFocus={dismissHint}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            autoComplete="off"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="w-9 h-9 flex-shrink-0 rounded-lg bg-brand-600 flex items-center justify-center disabled:opacity-40 hover:bg-brand-500 active:scale-95 transition-all duration-150"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    </BrowserFrame>
  );
}

/* ── Bot detail page ─────────────────────────────────────────── */
export default function BotDetail() {
  const { id } = useParams();
  const [bot, setBot]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [mobileTab, setMobileTab]     = useState('demo');
  const [channelView, setChannelView] = useState(null);

  useEffect(() => {
    setLoading(true); setError(null);
    api.getBot(id)
      .then(data => {
        setBot(data);
        setChannelView(data.channel === 'WA' || data.channel === 'WA+WEB' ? 'WA' : 'WEB');
      })
      .catch(() => setError('Bot not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-slate-400 text-sm">Loading...</div>
    </div>
  );

  if (error || !bot) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="text-slate-400">Bot not found.</div>
      <Link to="/" className="text-brand-400 text-sm hover:underline">Back to home</Link>
    </div>
  );

  const Icon = getIconComponent(bot.icon);
  const starters = BOT_STARTERS[bot.id] || [];

  return (
    <div className="pt-20 pb-24">
      <div className="max-w-6xl mx-auto px-6">

        {/* Page header */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm mb-6 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
            All bots
          </Link>
          <div className="flex flex-wrap items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Icon size={28} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-bold text-white">{bot.name}</h1>
                <ChannelTag channel={bot.channel} size="md" />
              </div>
              <p className="text-slate-400 text-base">{bot.tagline}</p>
            </div>
          </div>
        </div>

        {/* Mobile tabs — demo first */}
        <div className="flex md:hidden border border-white/10 rounded-xl overflow-hidden mb-6">
          {[['demo', 'Try the bot'], ['info', 'How it works']].map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setMobileTab(tab)}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                mobileTab === tab ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'demo' ? (
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                  </span>
                  {label}
                </span>
              ) : label}
            </button>
          ))}
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">

          {/* LEFT — scrolls with page */}
          <div className={mobileTab === 'demo' ? 'hidden md:block' : 'block'}>
            <div className="mb-8">
              <h2 className="text-white font-semibold text-lg mb-3">Overview</h2>
              <p className="text-slate-400 text-sm leading-relaxed">{bot.description}</p>
            </div>
            <div className="mb-8">
              <h2 className="text-white font-semibold text-lg mb-4">How it works</h2>
              <ol className="space-y-4">
                {bot.steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-500/15 border border-brand-500/25 text-brand-400 text-xs font-mono font-semibold flex items-center justify-center mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-slate-300 text-sm leading-relaxed pt-1">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mb-8">
              <h2 className="text-white font-semibold text-lg mb-4">Key benefits</h2>
              <ul className="space-y-3">
                {bot.benefits.map((benefit, i) => (
                  <li key={i} className="flex gap-3 text-slate-300 text-sm">
                    <svg className="flex-shrink-0 w-4 h-4 text-brand-400 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 glass rounded-2xl">
              <h3 className="text-white font-semibold text-sm mb-2">Want this bot for your business?</h3>
              <p className="text-slate-400 text-sm mb-4">Get in touch — we'll scope it and build it on your data.</p>
              <Link
                to="/"
                onClick={e => {
                  e.preventDefault();
                  window.scrollTo(0, 0);
                  setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 120);
                }}
                className="inline-block px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Contact us
              </Link>
            </div>
          </div>

          {/* RIGHT — sticky on desktop, natural height on mobile */}
          <div
            className={`${mobileTab === 'info' ? 'hidden md:flex' : 'flex'} flex-col gap-3 md:sticky md:top-20 md:h-[calc(100vh-88px)]`}
          >
            {/* Demo header — always visible above the chat frame */}
            <div className="flex-shrink-0 flex items-start justify-between gap-4 px-1">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-white font-semibold text-sm">Interactive Demo</span>
                </div>
                <p className="text-slate-500 text-xs ml-4">
                  The bot is live — type a message or tap a suggestion
                </p>
              </div>

              {/* Channel toggle for WA+WEB bots */}
              {bot.channel === 'WA+WEB' && (
                <div className="flex border border-white/10 rounded-lg overflow-hidden flex-shrink-0">
                  {['WA', 'WEB'].map(ch => (
                    <button
                      key={ch}
                      onClick={() => setChannelView(ch)}
                      className={`px-4 py-1.5 text-xs font-mono font-medium transition-colors ${
                        channelView === ch ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {ch === 'WA' ? 'WhatsApp' : 'Website'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Chat — fills remaining height on desktop */}
            <ChatInterface
              key={`${bot.id}-${channelView}`}
              botId={bot.id}
              channel={bot.channel}
              activeView={channelView}
              starters={starters}
            />
          </div>

        </div>
      </div>
    </div>
  );
}
