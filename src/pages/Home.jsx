import { useEffect, useState, useRef } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal.js';
import { api } from '../lib/api.js';
import HeroDemo from '../components/HeroDemo.jsx';
import BotCard from '../components/BotCard.jsx';

/* ── Data ──────────────────────────────────────────────────────── */


const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>
      </svg>
    ),
    title: 'Built on your data',
    desc: 'Connected to your actual catalog, calendar, or CRM — not a generic knowledge base.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    title: 'Live integrations',
    desc: 'Real-time data from your systems. Inventory levels, slot availability, application status.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
    title: 'WhatsApp native',
    desc: '2 billion daily users, zero friction. Customers interact in the app they already have open.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
      </svg>
    ),
    title: 'Dual-channel',
    desc: 'One backend, two surfaces. WhatsApp and your website stay perfectly in sync, always.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    title: 'Goes live in 48h',
    desc: 'Scoped, built, and deployed in days — not a six-week enterprise project with spreadsheets.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: 'No flowchart builders',
    desc: 'Actual maintainable code. Versioned, documented, and fully yours when the project is done.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Tell us your process',
    desc: 'Describe how your team handles orders, appointments, or support today. We map the exact flow — nothing gets invented.',
  },
  {
    num: '02',
    title: 'We build on your data',
    desc: 'We connect the bot to your catalog, calendar, knowledge base, or database. No generic templates, no placeholder content.',
  },
  {
    num: '03',
    title: 'Test before it goes live',
    desc: 'You get a staging bot to test on real WhatsApp and your website. We iterate until you\'re confident in every response.',
  },
  {
    num: '04',
    title: 'Go live',
    desc: 'Deploy to your WhatsApp Business number and website in hours. Full handover documentation included.',
  },
];


/* ── Timeline step ──────────────────────────────────────────────── */
function TimelineStep({ step, index, isLast }) {
  const [visible, setVisible] = useState(false);
  const [lineVisible, setLineVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), index * 120);
          setTimeout(() => setLineVisible(true), index * 120 + 300);
        }
      },
      { threshold: 0.3 }
    );
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [index]);

  return (
    <div
      ref={ref}
      className="flex gap-6 md:gap-10"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: 'opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      {/* Left: number circle + connecting line */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-12 h-12 rounded-full border-2 border-brand-500/40 bg-brand-500/10 flex items-center justify-center text-brand-300 font-mono text-sm font-bold flex-shrink-0 relative z-10">
          {step.num}
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-full bg-brand-500/20 blur-md -z-10" style={{ opacity: visible ? 0.8 : 0, transition: 'opacity 0.4s ease 0.3s' }} />
        </div>
        {!isLast && (
          <div className="w-px flex-1 mt-2 overflow-hidden" style={{ minHeight: 64 }}>
            <div
              className="w-full bg-gradient-to-b from-brand-500/40 to-transparent"
              style={{
                height: lineVisible ? '100%' : '0%',
                transition: 'height 1s cubic-bezier(0.16,1,0.3,1) 0.2s',
              }}
            />
          </div>
        )}
      </div>

      {/* Right: content */}
      <div className="pb-12 md:pb-16 pt-2">
        <h3 className="text-white font-semibold text-xl mb-3 leading-snug">{step.title}</h3>
        <p className="text-slate-400 text-base leading-relaxed max-w-lg">{step.desc}</p>
      </div>
    </div>
  );
}

/* ── Home page ──────────────────────────────────────────────────── */
export default function Home() {
  const [bots, setBots] = useState([]);
  const [botsLoading, setBotsLoading] = useState(true);
  const botsRef    = useScrollReveal({ staggerDelay: 80 });
  const featRef    = useScrollReveal({ staggerDelay: 70 });

  useEffect(() => {
    api.getBots()
      .then(setBots)
      .catch(() => {})
      .finally(() => setBotsLoading(false));
  }, []);

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div>

      {/* ══════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-20 px-6 overflow-hidden">

        {/* Layer 1 — base dark gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-surface-900 to-surface-900" />

        {/* Layer 2 — animated dot grid */}
        <div className="absolute inset-0 dot-grid opacity-60" />

        {/* Layer 3 — glow orbs */}
        <div className="absolute top-24 left-1/4 w-80 h-80 rounded-full bg-brand-600/14 blur-3xl animate-float-slow pointer-events-none" />
        <div className="absolute bottom-32 right-1/4 w-96 h-96 rounded-full bg-violet-600/10 blur-3xl animate-float-slower pointer-events-none" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 rounded-full bg-brand-500/8 blur-2xl animate-float-alt pointer-events-none" />

        {/* Layer 4 — top edge fade */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-brand-950/60 to-transparent pointer-events-none" />
        {/* Layer 5 — bottom edge fade into next section */}
        <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-surface-900 to-transparent pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 w-full max-w-5xl mx-auto text-center">

          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300 text-xs font-mono mb-8"
            style={{ animation: 'fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) 100ms both' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-glow-pulse" />
            WhatsApp + Website — same bot logic, two channels
          </div>

          {/* Headline */}
          <div className="mb-6 overflow-hidden">
            <h1
              className="text-4xl md:text-5xl lg:text-[3.75rem] font-bold text-white leading-tight tracking-tight"
              style={{ animation: 'fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) 200ms both' }}
            >
              Custom bots that work
            </h1>
            <h1
              className="text-4xl md:text-5xl lg:text-[3.75rem] font-bold leading-tight tracking-tight text-gradient"
              style={{ animation: 'fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) 340ms both' }}
            >
              where your customers are
            </h1>
          </div>

          {/* Subtitle */}
          <p
            className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed"
            style={{ animation: 'fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) 460ms both' }}
          >
            WhatsApp and website chatbots built on your actual data —<br className="hidden md:block" />
            for e-commerce, appointments, support, and more.
          </p>

          {/* Live demo */}
          <div
            className="mb-12"
            style={{ animation: 'fadeUp 0.8s cubic-bezier(0.16,1,0.3,1) 580ms both' }}
          >
            <HeroDemo />
          </div>

          {/* CTAs */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            style={{ animation: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 700ms both' }}
          >
            <button
              onClick={() => scrollTo('bots')}
              className="group relative px-7 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl transition-colors duration-200 text-sm overflow-hidden"
            >
              <span className="relative z-10">See all bots</span>
              {/* Button shine */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
            </button>
            <button
              onClick={() => scrollTo('contact')}
              className="px-7 py-3.5 border border-white/12 hover:border-white/28 text-slate-300 hover:text-white font-medium rounded-xl transition-all duration-200 text-sm hover:bg-white/4"
            >
              Get in touch
            </button>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════════════
          BOT CARDS  (2nd section)
      ══════════════════════════════════════════════════════════ */}
      <section id="bots" className="py-24 px-6 border-t border-white/5" ref={botsRef}>
        <div className="max-w-5xl mx-auto">
          <div className="mb-14 text-center" data-reveal>
            <div className="section-label mb-5">Interactive demos</div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
              6 bots, each with a live demo
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
              Every card below opens a working demo — type messages, get replies, see exactly how the bot behaves in production.
            </p>
            {/* Visual cue arrow pointing down to the cards */}
            <div className="mt-6 flex items-center justify-center gap-2 text-brand-400 text-sm font-medium">
              <svg className="w-4 h-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
              <span className="font-mono text-xs text-slate-500">Click any card to open the demo</span>
              <svg className="w-4 h-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {botsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl p-6 bg-surface-800/60 border border-white/5 animate-pulse">
                  <div className="w-12 h-12 rounded-xl bg-white/5 mb-5" />
                  <div className="h-4 bg-white/5 rounded mb-2 w-3/4" />
                  <div className="h-3 bg-white/5 rounded mb-1.5 w-full" />
                  <div className="h-3 bg-white/5 rounded w-4/5" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {bots.map(bot => <BotCard key={bot.id} bot={bot} />)}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          FEATURES / DIFFERENTIATORS  (3rd section)
      ══════════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-surface-800/30 border-t border-white/5" ref={featRef}>
        <div className="max-w-5xl mx-auto">
          <div className="mb-14 text-center" data-reveal>
            <div className="section-label mb-5">What makes it different</div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
              Built like software,<br className="hidden md:block" /> not assembled from blocks
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
              Every bot is scoped, coded, and deployed specifically for your business workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="feature-card"
                data-reveal
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
                  {f.icon}
                </div>
                <h3 className="text-white font-semibold text-sm mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          HOW IT WORKS — vertical timeline
      ══════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-16 text-center">
            <div
              className="section-label mb-5"
              style={{ animation: 'fadeIn 0.5s ease both' }}
            >
              Process
            </div>
            <h2
              className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight"
              style={{ animation: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 100ms both' }}
            >
              From conversation to live bot
            </h2>
            <p
              className="text-slate-400 text-lg leading-relaxed"
              style={{ animation: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 200ms both' }}
            >
              A reliable four-step process — no surprises, no scope creep.
            </p>
          </div>

          <div>
            {STEPS.map((step, i) => (
              <TimelineStep
                key={step.num}
                step={step}
                index={i}
                isLast={i === STEPS.length - 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          CTA SECTION
      ══════════════════════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-surface-800/30 border-t border-white/5">
        <div className="max-w-3xl mx-auto">
          <div className="cta-panel px-8 py-14 md:px-16 md:py-16 text-center relative overflow-hidden">

            {/* Background orb inside panel */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-brand-500/20 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10">
              <div className="section-label mb-6">Ready when you are</div>

              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight leading-tight">
                Ready to automate your<br />
                <span className="text-gradient">customer conversations?</span>
              </h2>

              <p className="text-slate-400 text-base md:text-lg mb-10 leading-relaxed max-w-xl mx-auto">
                Tell us your process — we'll scope it, build it, and have it live within 48 hours.
                No setup fee, no vendor lock-in.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <a
                  href="https://wa.me/919999999999"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-colors duration-200 text-sm overflow-hidden"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span>WhatsApp us now</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                </a>
                <button
                  onClick={() => scrollTo('bots')}
                  className="px-7 py-3.5 border border-white/14 hover:border-white/30 text-slate-300 hover:text-white font-medium rounded-xl transition-all duration-200 text-sm hover:bg-white/4"
                >
                  View demo bots
                </button>
              </div>

              <p className="text-slate-600 text-xs font-mono">
                No setup fee &nbsp;·&nbsp; No vendor lock-in &nbsp;·&nbsp; Deployed in 48 hours
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
