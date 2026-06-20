import { useEffect, useState, useRef } from 'react';
import PhoneFrame from './PhoneFrame.jsx';
import BrowserFrame from './BrowserFrame.jsx';
import ChatBubble from './ChatBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';

const WA_WALLPAPER_SVG = "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23b2a99a' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

// postDelay = pause after this message before next action starts
const WA_SCRIPT = [
  { sender: 'user', text: 'Hi, I need to book a consultation', postDelay: 500 },
  { sender: 'bot',  text: 'Sure! Which service are you looking for?\n\n1. Consultation\n2. Follow-up\n3. Full Assessment', postDelay: 700 },
  { sender: 'user', text: 'General consultation please', postDelay: 500 },
  { sender: 'bot',  text: 'Got it. Available slots for tomorrow:\n\n• 10:00 AM\n• 1:30 PM\n• 4:00 PM', postDelay: 650 },
  { sender: 'user', text: '10 AM works for me', postDelay: 450 },
  { sender: 'bot',  text: 'Confirmed! ✓\n\nMon, 23 Jun — 10:00 AM\nRef: APT-2847\n\nYou\'ll get a reminder tonight.', postDelay: 3000 },
];

const WEB_SCRIPT = [
  { sender: 'user', text: 'What are your office hours?', postDelay: 500 },
  { sender: 'bot',  text: 'We\'re open:\n\nMon – Fri    9 AM – 6 PM\nSaturday    10 AM – 2 PM\nSunday      Closed', postDelay: 700 },
  { sender: 'user', text: 'Do I need to bring any documents?', postDelay: 500 },
  { sender: 'bot',  text: 'Yes — please bring:\n\n• A government photo ID\n• Your reference number\n• Any prior correspondence', postDelay: 650 },
  { sender: 'user', text: 'Where is the nearest branch?', postDelay: 450 },
  { sender: 'bot',  text: '42, Business Park, Sector 18, Gurugram.\n\n5-min walk from Sector 18 Metro. Parking available.', postDelay: 3000 },
];

const CHAR_DELAY = 52; // ms per character — feels natural, not robotic

// Bot typing duration based on response length
function botTypingDuration(text) {
  return Math.min(Math.max(text.length * 20, 900), 2600);
}

// Core hook — runs a realistic back-and-forth simulation that loops forever
function useConversationSim(script, startDelay = 0) {
  const [messages, setMessages]     = useState([]);
  const [botTyping, setBotTyping]   = useState(false);
  const [inputText, setInputText]   = useState('');
  const [fading, setFading]         = useState(false);
  const scrollRef = useRef(null);
  const cancelRef = useRef(false);

  function scrollBottom() {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }

  useEffect(() => {
    cancelRef.current = false;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setMessages(script.map((m, i) => ({ ...m, id: i, timestamp: new Date().toISOString() })));
      return;
    }

    const ids = [];
    function sch(fn, ms) {
      const id = setTimeout(() => { if (!cancelRef.current) fn(); }, ms);
      ids.push(id);
      return id;
    }

    function runSequence() {
      if (cancelRef.current) return;
      let cursor = startDelay;

      script.forEach((msg, msgIdx) => {
        if (msg.sender === 'user') {
          // Type each character one by one into the fake input bar
          [...msg.text].forEach((char, charIdx) => {
            sch(() => {
              setInputText(prev => prev + char);
            }, cursor + charIdx * CHAR_DELAY);
          });

          const doneTyping = cursor + msg.text.length * CHAR_DELAY + 220;

          // "Send" — clear input, bubble appears
          sch(() => {
            setInputText('');
            setMessages(prev => [
              ...prev,
              { ...msg, id: msgIdx, timestamp: new Date().toISOString() },
            ]);
            scrollBottom();
          }, doneTyping);

          cursor = doneTyping + msg.postDelay;

        } else {
          // Show typing indicator
          sch(() => setBotTyping(true), cursor);

          const typingMs = botTypingDuration(msg.text);

          // Hide indicator, show message
          sch(() => {
            setBotTyping(false);
            setMessages(prev => [
              ...prev,
              { ...msg, id: msgIdx, timestamp: new Date().toISOString() },
            ]);
            scrollBottom();
          }, cursor + typingMs);

          cursor = cursor + typingMs + msg.postDelay;
        }
      });

      // End of script — fade out, then restart
      sch(() => setFading(true), cursor);
      sch(() => {
        setMessages([]);
        setBotTyping(false);
        setInputText('');
        setFading(false);
        runSequence();
      }, cursor + 700);
    }

    runSequence();
    return () => {
      cancelRef.current = true;
      ids.forEach(clearTimeout);
    };
  }, []); // run once on mount

  return { messages, botTyping, inputText, fading, scrollRef };
}

// Blinking cursor for the fake input bar while user is "typing"
function InputCursor() {
  return <span className="inline-block w-px h-3 bg-current ml-0.5 animate-pulse align-middle" />;
}

export default function HeroDemo() {
  const wa  = useConversationSim(WA_SCRIPT,  400);
  const web = useConversationSim(WEB_SCRIPT, 1400);

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 w-full">

      {/* ── WhatsApp phone ──────────────────────────────────────── */}
      <div className="flex flex-col items-center gap-3">
        <PhoneFrame>
          {/* WA header */}
          <div className="bg-[#075E54] pt-7 pb-3 px-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-300/30 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
              </svg>
            </div>
            <div>
              <div className="text-white text-xs font-semibold">Business Bot</div>
              <div className="text-emerald-200 text-[10px]">online</div>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={wa.scrollRef}
            className="overflow-y-auto py-3 transition-opacity duration-500"
            style={{
              height: 'calc(100% - 112px)',
              background: '#e5ddd5',
              backgroundImage: WA_WALLPAPER_SVG,
              opacity: wa.fading ? 0 : 1,
            }}
          >
            <div className="px-3 space-y-0.5">
              {wa.messages.map(msg => (
                <ChatBubble
                  key={msg.id}
                  sender={msg.sender}
                  text={msg.text}
                  timestamp={msg.timestamp}
                  theme="whatsapp"
                />
              ))}
              {wa.botTyping && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-sm shadow-sm">
                    <TypingIndicator theme="whatsapp" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Fake input bar — shows live typing */}
          <div className="absolute bottom-0 left-0 right-0 bg-[#f0f0f0] border-t border-gray-200 px-3 py-2.5 flex items-center gap-2">
            <div className="flex-1 bg-white rounded-full px-4 py-1.5 text-[11px] text-gray-700 flex items-center min-w-0 overflow-hidden">
              {wa.inputText ? (
                <span className="truncate">
                  {wa.inputText}
                  <InputCursor />
                </span>
              ) : (
                <span className="text-gray-400">Message</span>
              )}
            </div>
            <div
              className={`w-8 h-8 rounded-full bg-[#075E54] flex items-center justify-center transition-opacity duration-150 ${wa.inputText ? 'opacity-100' : 'opacity-50'}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </div>
          </div>
        </PhoneFrame>

        <span className="text-xs text-slate-500 font-mono tracking-wide">WhatsApp</span>
      </div>

      {/* ── Centre divider ──────────────────────────────────────── */}
      <div className="hidden md:flex flex-col items-center gap-2">
        <div className="w-px h-16 bg-gradient-to-b from-transparent via-slate-600 to-transparent" />
        <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">same bot</span>
        <div className="w-px h-16 bg-gradient-to-b from-slate-600 via-slate-600 to-transparent" />
      </div>

      {/* ── Website widget ──────────────────────────────────────── */}
      <div className="flex flex-col items-center gap-3">
        <BrowserFrame url="yourbusiness.com" className="w-72">
          {/* Faux page content */}
          <div className="bg-slate-100 h-24 relative flex-shrink-0">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="space-y-2 w-40 opacity-20">
                <div className="h-2.5 bg-slate-400 rounded w-full" />
                <div className="h-2.5 bg-slate-400 rounded w-4/5" />
                <div className="h-2.5 bg-slate-400 rounded w-3/5" />
              </div>
            </div>
            {/* Chat bubble FAB */}
            <div className="absolute bottom-3 right-3">
              <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center shadow-lg">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Chat widget */}
          <div className="bg-surface-700 border-t border-white/10 flex flex-col" style={{ height: 290 }}>
            {/* Widget header */}
            <div className="flex-shrink-0 bg-brand-700 px-4 py-3 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <div>
                <div className="text-white text-xs font-semibold">Support Bot</div>
                <div className="text-brand-200 text-[10px]">Typically replies instantly</div>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={web.scrollRef}
              className="flex-1 overflow-y-auto px-3 py-3 space-y-1 min-h-0 transition-opacity duration-500"
              style={{ opacity: web.fading ? 0 : 1 }}
            >
              {web.messages.map(msg => (
                <ChatBubble
                  key={msg.id}
                  sender={msg.sender}
                  text={msg.text}
                  timestamp={msg.timestamp}
                  theme="dark"
                />
              ))}
              {web.botTyping && (
                <div className="flex justify-start">
                  <div className="bg-surface-600 rounded-2xl rounded-tl-sm border border-white/5">
                    <TypingIndicator theme="dark" />
                  </div>
                </div>
              )}
            </div>

            {/* Fake input bar — shows live typing */}
            <div className="flex-shrink-0 px-3 py-2 border-t border-white/5 flex items-center gap-2">
              <div className="flex-1 bg-surface-600 rounded-lg px-3 py-1.5 text-[11px] flex items-center min-w-0 overflow-hidden border border-white/5">
                {web.inputText ? (
                  <span className="text-slate-200 truncate">
                    {web.inputText}
                    <InputCursor />
                  </span>
                ) : (
                  <span className="text-slate-500">Ask anything...</span>
                )}
              </div>
              <div
                className={`w-7 h-7 flex-shrink-0 rounded-lg bg-brand-600 flex items-center justify-center transition-opacity duration-150 ${web.inputText ? 'opacity-100' : 'opacity-50'}`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </div>
            </div>
          </div>
        </BrowserFrame>

        <span className="text-xs text-slate-500 font-mono tracking-wide">Website Widget</span>
      </div>
    </div>
  );
}
