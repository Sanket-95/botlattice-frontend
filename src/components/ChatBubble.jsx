export default function ChatBubble({ sender, text, timestamp, theme = 'dark' }) {
  const isBot = sender === 'bot';
  const time = timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  if (theme === 'whatsapp') {
    return (
      <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-1`}>
        <div
          className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm animate-bubble-in ${
            isBot
              ? 'bg-white text-gray-800 rounded-tl-sm'
              : 'bg-[#dcf8c6] text-gray-800 rounded-tr-sm'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{text}</p>
          {time && (
            <span className="text-[10px] text-gray-400 float-right ml-2 mt-0.5">{time}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-2`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed animate-bubble-in ${
          isBot
            ? 'bg-surface-600 text-slate-200 rounded-tl-sm border border-white/5'
            : 'bg-brand-600 text-white rounded-tr-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{text}</p>
        {time && (
          <span className="text-[10px] text-slate-500 float-right ml-2 mt-0.5">{time}</span>
        )}
      </div>
    </div>
  );
}
