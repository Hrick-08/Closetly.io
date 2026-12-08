import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services/stylistService';
import { FLOATING_CHAT_KEY } from '../../utils/storage';
import { OutfitCard } from '../cards/OutfitCard';

const WELCOME_MESSAGE = "Hey! I'm your Closetly AI stylist. What are you looking for today?";
const SUGGESTIONS = ['Suggest an outfit', 'What should I wear?', 'Style my wardrobe'];

function readHistory() {
  try {
    const raw = sessionStorage.getItem(FLOATING_CHAT_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Floating "Closetly AI" assistant shown on every page (previously
 * components/assistant.html + script/assistant.js). Uses the non-persistent
 * `POST /api/microservice/chat` endpoint and keeps the transcript in
 * sessionStorage under the original key.
 */
export function AssistantWidget({ showForGuests = false }) {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState(readHistory);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    try {
      if (messages.length) sessionStorage.setItem(FLOATING_CHAT_KEY, JSON.stringify(messages.slice(-40)));
      else sessionStorage.removeItem(FLOATING_CHAT_KEY);
    } catch {
      /* sessionStorage unavailable */
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight });
    return undefined;
  }, [open, messages]);

  useEffect(() => () => requestRef.current?.abort(), []);

  const send = async (rawMessage) => {
    const message = rawMessage.trim();
    if (!message || sending || !isAuthenticated) return;

    const history = messages
      .filter((entry) => entry.kind === 'text' || entry.kind === 'assistant')
      .map((entry) => ({ role: entry.role, content: entry.text }));

    setMessages((current) => [...current, { id: `u-${Date.now()}`, role: 'user', text: message }]);
    setInput('');
    setSending(true);

    const controller = new AbortController();
    requestRef.current = controller;
    try {
      const data = await aiService.chat(message, history, { signal: controller.signal });
      setMessages((current) => [...current, {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data?.response || '',
        outfits: Array.isArray(data?.outfits) ? data.outfits : [],
      }]);
    } catch (error) {
      if (error?.name !== 'CanceledError' && error?.status !== 0) {
        setMessages((current) => [...current, {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: error?.message && error.message !== 'Request cancelled'
            ? `Something went wrong. ${error.message}`
            : 'Something went wrong. Please try again.',
        }]);
      }
    } finally {
      requestRef.current = null;
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    send(input);
  };

  if (!isAuthenticated && !showForGuests) return null;

  return (
    <div className="ai-assistant">
      <button
        type="button"
        className={`ai-assistant-button${open ? ' active' : ''}`}
        aria-label={open ? 'Close AI Assistant' : 'Open AI Assistant'}
        aria-expanded={open}
        aria-controls="aiChatbox"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon className={open ? 'bi bi-x-lg' : 'bi bi-stars'} />
      </button>

      <div className={`ai-chatbox${open ? ' open' : ''}`} id="aiChatbox" role="dialog" aria-label="Closetly AI assistant" aria-hidden={!open}>
        <div className="ai-chat-header">
          <div className="ai-chat-title">
            <div className="ai-chat-avatar">
              <Icon className="bi bi-stars" />
            </div>
            <div>
              <strong>Closetly AI</strong>
              <small>Your personal stylist</small>
            </div>
          </div>
          <button type="button" className="ai-chat-close" aria-label="Close chat" onClick={() => setOpen(false)}>
            <Icon className="bi bi-x-lg" />
          </button>
        </div>

        <div className="ai-chat-messages" ref={listRef} aria-live="polite">
          {!isAuthenticated ? (
            <div className="ai-message ai-message-bot">
              <div className="ai-message-avatar"><Icon className="bi bi-stars" /></div>
              <div className="ai-message-content">
                <p>Log in or sign up to chat with your AI stylist.</p>
                <Link to="/login" className="ai-suggestion">Log In</Link>
              </div>
            </div>
          ) : (
            <>
              <div className="ai-message ai-message-bot">
                <div className="ai-message-avatar"><Icon className="bi bi-stars" /></div>
                <div className="ai-message-content">{WELCOME_MESSAGE}</div>
              </div>

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`ai-message ${message.role === 'user' ? 'ai-message-user' : 'ai-message-bot'}`}
                >
                  <div className="ai-message-avatar">
                    <Icon className={message.role === 'user' ? 'bi bi-person-fill' : 'bi bi-stars'} />
                  </div>
                  <div className={`ai-message-content${message.role === 'assistant' ? ' ai-assistant-response' : ''}`}>
                    <p className="ai-response-text">{message.text}</p>
                    {message.outfits?.map((outfit, index) => (
                      <OutfitCard
                        key={`${message.id}-outfit-${index}`}
                        outfit={outfit}
                        actions={(
                          <button
                            type="button"
                            onClick={() => send('Show me another outfit from my wardrobe.')}
                            disabled={sending}
                          >
                            Try another
                          </button>
                        )}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="ai-message ai-message-bot" aria-label="Stylist is thinking">
                  <div className="ai-message-avatar"><Icon className="bi bi-stars" /></div>
                  <div className="ai-message-content">
                    <div className="ai-typing"><span /><span /><span /></div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {isAuthenticated && (
          <>
            <div className="ai-chat-suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="ai-suggestion"
                  onClick={() => send(suggestion)}
                  disabled={sending}
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form className="ai-chat-input-area" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask your stylist..."
                autoComplete="off"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={sending}
                aria-label="Message your stylist"
              />
              <button type="submit" aria-label="Send message" disabled={sending || !input.trim()}>
                <Icon className="bi bi-arrow-up" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default AssistantWidget;
