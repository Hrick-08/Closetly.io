import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { stylistService } from '../services/stylistService';

function ConversationRow({ conversation, active, onSelect, onDelete, deletingId }) {
  return (
    <div className={`conversation-item ${active ? ' active' : ''}`} role="listitem">
      <button
        type="button"
        className="conversation-select"
        onClick={() => onSelect(conversation._id)}
        aria-current={active ? 'true' : 'false'}
      >
        <Icon className="bi bi-chat-left-text" />
        <span>{conversation.title || 'New conversation'}</span>
      </button>
      <div className="conversation-menu-toggle-wrap">
        <button
          type="button"
          className="conversation-menu-toggle"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(conversation._id);
          }}
          disabled={deletingId === conversation._id}
          title="Delete conversation"
        >
          <Icon className="bi bi-three-dots-vertical" />
        </button>
      </div>
    </div>
  );
}

export default function Stylist() {
  usePageTitle('AI Stylist');
  const { isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) loadConversations();
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeId) loadConversation(activeId);
  }, [activeId]);

  useEffect(() => {
    if (messages.length) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  async function loadConversations() {
    try {
      const { conversations: list } = await stylistService.getConversations();
      setConversations(list);
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  }

  async function loadConversation(id) {
    try {
      const conversation = await stylistService.getConversation(id);
      setMessages(conversation.messages || []);
    } catch (err) {
      console.error('Failed to load conversation', err);
    }
  }

  async function startNewChat() {
    try {
      const conversation = await stylistService.createConversation();
      setConversations([conversation, ...conversations]);
      setActiveId(conversation._id);
      setMessages([]);
    } catch (err) {
      console.error('Failed to create chat', err);
    }
  }

  async function sendMessage(text) {
    if (!text.trim() || isResponding) return;
    const msgId = `msg-${Date.now()}`;
    const userMsg = { role: 'user', content: text, clientMessageId: msgId, status: 'complete' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsResponding(true);

    try {
      const result = await stylistService.sendMessage(activeId, text, msgId);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: result.conversation.messages.find(m => m.clientMessageId === msgId && m.role === 'assistant')?.content || result.response?.response || '',
        responseData: result.response,
        status: 'complete'
      }]);
      await loadConversations();
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', isError: true }]);
    } finally {
      setIsResponding(false);
    }
  }

  async function deleteChat(id) {
    if (!window.confirm('Delete this conversation?')) return;
    setDeletingId(id);
    try {
      await stylistService.deleteConversation(id);
      setConversations(prev => prev.filter(c => c._id !== id));
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
    } finally {
      setDeletingId(null);
    }
  }

  if (!isAuthenticated) return <div className="search-empty"><Icon className="bi bi-lock" size={48} /><h2 style={{marginTop: 20}}>Please Sign In</h2><Link to="/login" className="btn-primary-custom" style={{display:'inline-block', marginTop:20, textDecoration:'none'}}>Log In</Link></div>;

  return (
    <div className="stylist-layout">
      <aside className={`stylist-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Stylist conversations">
        <div className="sidebar-heading">
          <div>
            <p className="stylist-eyebrow">YOUR STYLE SPACE</p>
            <h1>Conversations</h1>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}><Icon className="bi bi-x-lg" /></button>
        </div>

        <button className="new-chat-button" onClick={startNewChat}>
          <Icon className="bi bi-plus-lg" /> <span>New Chat</span>
        </button>

        <div className="recent-heading">
          <span>Recent conversations</span>
          <span className="conversation-count">{conversations.length}</span>
        </div>
        <div className="conversation-list">
          {conversations.map(c => (
            <ConversationRow key={c._id} conversation={c} active={activeId === c._id} onSelect={setActiveId} onDelete={deleteChat} deletingId={deletingId} />
          ))}
          {conversations.length === 0 && (
            <div className="conversation-empty">
              <Icon className="bi bi-chat-square-text" />
              <p>Your conversations will appear here.</p>
              <span>Start a new chat to begin.</span>
            </div>
          )}
        </div>
      </aside>

      <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />

      <section className="stylist-chat">
        <div className="chat-topline">
          <button className="sidebar-open" onClick={() => setSidebarOpen(true)}><Icon className="bi bi-layout-sidebar" /></button>
          <div className="chat-title">
            <span className="chat-title-mark"><Icon className="bi bi-stars" /></span>
            <div>
              <strong>{activeId ? 'Your Personal AI Stylist' : 'Your Personal AI Stylist'}</strong>
              <span><span className="online-dot" /> Style ideas, made personal</span>
            </div>
          </div>
          <span className="privacy-pill"><span></span> PRIVATE CHAT</span>
        </div>

        <div className="chat-scroll-area" ref={listRef}>
          {!activeId ? (
            <div className="welcome-screen">
              <div className="welcome-icon"><Icon className="bi bi-stars" /></div>
              <p className="stylist-eyebrow">A LITTLE INSPIRATION GOES A LONG WAY</p>
              <h2>Your Personal <span>AI Stylist</span></h2>
              <p className="welcome-copy">From everyday outfits to special occasions, get thoughtful styling ideas and make more of what’s already in your wardrobe.</p>
              <div className="suggestion-grid">
                {['Help me style an outfit for college', 'What can I wear for a party?', 'Suggest outfits from my wardrobe', 'Help me match colors'].map(p => (
                  <button key={p} className="suggestion-card" onClick={() => {
                    setActiveId(null);
                    startNewChat().then(() => sendMessage(p));
                  }}>
                    <span className="suggestion-icon"><Icon className="bi bi-stars" /></span>
                    <span><strong>{p}</strong><small>Click to ask</small></span>
                    <Icon className="bi bi-arrow-up-right" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((m, i) => (
                <div key={i} className={`message-row ${m.role}`}>
                  <span className="message-avatar"><Icon className={m.role === 'user' ? 'bi bi-person-fill' : 'bi bi-stars'} /></span>
                  <div className="message-content">
                    <span className="message-meta">{m.role === 'user' ? 'You' : 'Closetly Stylist'}</span>
                    <div className="message-text">{m.content}</div>
                  </div>
                </div>
              ))}
              {isResponding && (
                <div className="message-row assistant typing-row">
                  <span className="message-avatar"><Icon className="bi bi-stars" /></span>
                  <div className="message-content typing-indicator"><span /><span /><span /></div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="message-composer" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              rows="1"
              placeholder="Ask about an outfit, an occasion, or a piece you love…"
              disabled={!activeId || isResponding}
            />
            <button type="submit" disabled={!input.trim() || isResponding}>
              <Icon className="bi bi-arrow-up" />
            </button>
          </form>
          <div className="composer-hint"><span>Enter to send</span><span className="hint-dot" /><span>Shift + Enter for a new line</span><span className="stylist-label">AI Stylist</span></div>
        </div>
      </section>

    </div>
  );
}
