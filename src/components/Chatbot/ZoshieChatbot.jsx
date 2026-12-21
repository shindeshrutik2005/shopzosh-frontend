import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import zoshieLogo from './zoshie-logo.png';
import ZoshieBot from './chatbotEngine';
import './ZoshieChatbot.css';

const QUICK_ACTION_ICONS = {
  trackOrder: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 8h13v8H1z" />
      <path d="M14 11h4l3 3v2h-7z" />
      <circle cx="6" cy="18" r="1.8" />
      <circle cx="17.5" cy="18" r="1.8" />
    </svg>
  ),
  tryAndBuy: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7V6a6 6 0 0 1 12 0v1" />
      <path d="M4 7h16l-1.2 13H5.2L4 7z" />
    </svg>
  ),
  productsShopping: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="20" r="1.6" />
      <circle cx="17" cy="20" r="1.6" />
      <path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .6h8.9a1 1 0 0 0 1-.8L20.5 7H6" />
    </svg>
  ),
  paymentHelp: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  ),
  returnsRefunds: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 2.6-6.3" />
      <path d="M3 4v5h5" />
    </svg>
  ),
  myAccount: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  ),
  customerSupport: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 13a8 8 0 0 1 16 0" />
      <rect x="2.5" y="13" width="4" height="6" rx="1.8" />
      <rect x="17.5" y="13" width="4" height="6" rx="1.8" />
      <path d="M19.5 19a4 4 0 0 1-4 2h-2" />
    </svg>
  ),
};

export default function ZoshieChatbot() {
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const storedJwt = typeof window !== 'undefined' ? window.localStorage.getItem('jwt') : null;
  const activeJwt = auth.jwt || storedJwt || '';
  const activeUserId = auth.user?.id ? String(auth.user.id) : '';
  const authIdentity = `${activeUserId}:${activeJwt}`;

  const KB = useMemo(() => ZoshieBot.knowledgeBase || {}, []);
  const quickActions = useMemo(() => (Array.isArray(KB.quickActions) ? KB.quickActions : []), [KB]);

  const [isOpen, setIsOpen] = useState(false);
  const [welcomed, setWelcomed] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const sessionRef = useRef(ZoshieBot.createConversation());
  const prevAuthRef = useRef(authIdentity);
  const timerRef = useRef(null);
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);
  const nextIdRef = useRef(1);

  // Clear conversation state cleanly when authenticated customer logs in, switches, or logs out
  useEffect(() => {
    if (prevAuthRef.current !== authIdentity) {
      prevAuthRef.current = authIdentity;
      if (timerRef.current) clearTimeout(timerRef.current);
      sessionRef.current = ZoshieBot.createConversation();
      setIsTyping(false);
      setInputValue('');
      setMessages(welcomed ? [{
        id: `bot-${nextIdRef.current++}`,
        sender: 'bot',
        text: KB.welcomeMessage,
        isWelcome: true,
        links: [],
        faqs: [],
      }] : []);
    }
  }, [authIdentity, welcomed, KB.welcomeMessage]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const appendMessage = (sender, text, extra = {}) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${sender}-${nextIdRef.current++}`,
        sender,
        text,
        links: extra.links || [],
        faqs: extra.faqs || [],
        isWelcome: Boolean(extra.isWelcome),
      },
    ]);
  };

  const scheduleBotReply = (richResult) => {
    setIsTyping(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsTyping(false);
      appendMessage('bot', richResult.answer, {
        links: richResult.links || [],
        faqs: richResult.faqs || [],
      });
    }, 280);
  };

  const openChat = () => {
    setIsOpen(true);
    if (!welcomed) {
      setWelcomed(true);
      appendMessage('bot', KB.welcomeMessage, { isWelcome: true });
    }
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const closeChat = () => {
    setIsOpen(false);
    setTimeout(() => {
      toggleRef.current?.focus();
    }, 50);
  };

  const submitQuery = (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return;
    appendMessage('user', trimmed);
    const rich = ZoshieBot.processUserMessageRich(sessionRef.current, trimmed);
    scheduleBotReply(rich);
  };

  const handleQuickAction = (qa) => {
    appendMessage('user', qa.label);
    const rich = ZoshieBot.handleQuickActionRich(sessionRef.current, qa.id, qa.label);
    scheduleBotReply(rich);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setInputValue('');
    submitQuery(trimmed);
  };

  const handleNavClick = (path) => {
    if (!path) return;
    navigate(path);
  };

  const welcomeMessage = messages.find((m) => m.isWelcome);
  const transcriptMessages = messages.filter((m) => !m.isWelcome);

  return (
    <div className="zoshie-chatbot-root" data-testid="zoshie-chatbot">
      <button
        ref={toggleRef}
        id="chatbotToggle"
        className={`zoshie-toggle${isOpen ? ' is-open' : ''}`}
        type="button"
        aria-label={isOpen ? 'Close Zoshie chat' : 'Open Zoshie chat'}
        aria-expanded={isOpen}
        aria-controls="chatbotWindow"
        onClick={() => (isOpen ? closeChat() : openChat())}
      >
        {isOpen ? (
          <span className="zoshie-toggle-close" aria-hidden="true">&times;</span>
        ) : (
          <img src={zoshieLogo} alt="Zoshie" className="zoshie-toggle-logo" />
        )}
        <span className="zoshie-toggle-dot" aria-hidden="true" />
      </button>

      <section
        id="chatbotWindow"
        className={`zoshie-window${isOpen ? ' is-open' : ''}`}
        aria-label="Zoshie chat window"
        aria-hidden={!isOpen}
      >
        <header className="zoshie-header">
          <div className="zoshie-identity">
            <span className="zoshie-avatar-wrap">
              <img src={zoshieLogo} alt="Zoshie logo" className="zoshie-avatar-logo" />
            </span>
            <div className="zoshie-title">
              <strong>Zoshie</strong>
              <span className="zoshie-status">
                <span className="zoshie-status-dot" aria-hidden="true" /> Online
              </span>
            </div>
          </div>
          <button
            id="closeChatbot"
            className="zoshie-close-btn"
            type="button"
            aria-label="Close chat"
            onClick={closeChat}
          >
            &times;
          </button>
        </header>

        <div
          ref={logRef}
          id="chatMessages"
          className="zoshie-messages"
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
        >
          {welcomeMessage && (
            <div className="zoshie-message-row bot">
              <div className="zoshie-bubble">{welcomeMessage.text}</div>
            </div>
          )}

          <div id="quickActions" className="zoshie-quick-actions" aria-label="Quick actions">
            {quickActions.map((qa) => (
              <button
                key={qa.id}
                type="button"
                className="zoshie-quick-action-btn"
                data-action={qa.id}
                data-label={qa.label}
                onClick={() => handleQuickAction(qa)}
              >
                {QUICK_ACTION_ICONS[qa.id] || null}
                <span>{qa.label}</span>
              </button>
            ))}
          </div>

          {transcriptMessages.map((msg) => (
            <div key={msg.id} className={`zoshie-message-row ${msg.sender}`}>
              <div className="zoshie-bubble">
                {msg.text}
                {msg.sender === 'bot' && msg.links.length > 0 && (
                  <div className="zoshie-nav-links">
                    {msg.links.map((lnk) => (
                      <button
                        key={lnk.path + lnk.label}
                        type="button"
                        className="zoshie-nav-link-btn"
                        onClick={() => handleNavClick(lnk.path)}
                      >
                        Open {lnk.label}
                      </button>
                    ))}
                  </div>
                )}
                {msg.sender === 'bot' && msg.faqs.length > 0 && (
                  <div className="zoshie-faq-chips">
                    {msg.faqs.map((faq) => (
                      <button
                        key={faq.id}
                        type="button"
                        className="zoshie-faq-chip-btn"
                        onClick={() => submitQuery(faq.question)}
                      >
                        {faq.question}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {isTyping && (
          <div id="typingIndicator" className="zoshie-typing-indicator" aria-label="Zoshie is typing">
            <span />
            <span />
            <span />
          </div>
        )}

        <form id="chatForm" className="zoshie-chat-form" autoComplete="off" onSubmit={handleFormSubmit}>
          <input
            ref={inputRef}
            id="userInput"
            className="zoshie-chat-input"
            type="text"
            placeholder="Type your message..."
            maxLength={500}
            aria-label="Type your message"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button id="sendButton" className="zoshie-send-btn" type="submit" aria-label="Send message">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M3.4 20.4 21.85 12 3.4 3.6l2.63 6.36L14 12 6.03 14.04 3.4 20.4Z" />
            </svg>
          </button>
        </form>
      </section>
    </div>
  );
}
