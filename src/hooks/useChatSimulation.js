import { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../lib/api.js';

export function useChatSimulation({ botId, initialMessages = [], autoPlay = false, autoPlayDelay = 1200 }) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const sessionId = useRef(`session-${botId}-${Date.now()}`);
  const autoPlayIndex = useRef(0);
  const autoPlayTimer = useRef(null);

  const addMessage = useCallback((message) => {
    setMessages(prev => [...prev, { ...message, id: Date.now() + Math.random() }]);
  }, []);

  useEffect(() => {
    if (!autoPlay || initialMessages.length === 0) return;

    function playNext() {
      const idx = autoPlayIndex.current;
      if (idx >= initialMessages.length) {
        autoPlayTimer.current = setTimeout(() => {
          setMessages([]);
          autoPlayIndex.current = 0;
          playNext();
        }, 2500);
        return;
      }

      const msg = initialMessages[idx];
      const delay = msg.sender === 'bot' ? 900 : 0;

      if (msg.sender === 'bot') setIsTyping(true);

      autoPlayTimer.current = setTimeout(() => {
        if (msg.sender === 'bot') setIsTyping(false);
        addMessage(msg);
        autoPlayIndex.current = idx + 1;
        autoPlayTimer.current = setTimeout(playNext, autoPlayDelay);
      }, delay);
    }

    const startTimer = setTimeout(playNext, 600);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(autoPlayTimer.current);
    };
  }, [autoPlay, initialMessages, addMessage, autoPlayDelay]);

  const sendMessage = useCallback(async (text) => {
    if (isLoading) return;
    addMessage({ sender: 'user', text, timestamp: new Date().toISOString() });
    setIsTyping(true);
    setIsLoading(true);

    try {
      const response = await api.sendMessage(botId, sessionId.current, text);
      const typingDelay = Math.min(Math.max(response.text.length * 18, 800), 2400);
      setTimeout(() => {
        setIsTyping(false);
        addMessage(response);
        setIsLoading(false);
      }, typingDelay);
    } catch {
      setTimeout(() => {
        setIsTyping(false);
        addMessage({ sender: 'bot', text: 'Sorry, I had trouble connecting. Please try again.', timestamp: new Date().toISOString() });
        setIsLoading(false);
      }, 800);
    }
  }, [botId, addMessage, isLoading]);

  const reset = useCallback(async () => {
    setMessages([]);
    setIsTyping(false);
    setIsLoading(false);
    try {
      await api.resetSession(botId, sessionId.current);
    } catch {}
    sessionId.current = `session-${botId}-${Date.now()}`;
  }, [botId]);

  return { messages, isTyping, isLoading, sendMessage, reset };
}
