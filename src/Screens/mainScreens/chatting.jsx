import { useEffect, useMemo, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';
import { authStorage } from '../../lib/authStorage';

const Chatting = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const currentUser = authStorage.getUser();

  const toArray = (value) =>
    Array.isArray(value)
      ? value
      : Array.isArray(value?.data)
        ? value.data
        : Array.isArray(value?.records)
          ? value.records
          : [];

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await restService.chat.users();
        const list = toArray(response).filter((user) => user.id !== currentUser?.id);
        setUsers(list);
        if (list.length) setSelectedUserId((prev) => prev || list[0].id);
      // eslint-disable-next-line no-unused-vars
      } catch (_error) {
        setError('Unable to load chat users');
      } finally {
        setLoading(false);
      }
    };/*  */

    loadUsers();
  }, [currentUser?.id]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedUserId) {
        setMessages([]);
        return;
      }

      setError('');
      try {
        const response = await restService.chat.messages(selectedUserId);
        setMessages(toArray(response));
      // eslint-disable-next-line no-unused-vars
      } catch (_error) {
        setError('Unable to load messages');
      }
    };

    loadMessages();
  }, [selectedUserId]);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) || null,
    [users, selectedUserId]
  );

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || !selectedUserId) return;

    setSending(true);
    setError('');
    try {
      await restService.chat.sendMessage({
        recipientId: selectedUserId,
        text: trimmed,
      });
      setText('');
      const response = await restService.chat.messages(selectedUserId);
      setMessages(toArray(response));
    // eslint-disable-next-line no-unused-vars
    } catch (_error) {
      setError('Unable to send message');
    } finally {
      setSending(false);
    }
  };

  const isMine = (message) =>
    message.senderId === currentUser?.id ||
    message.sender?.id === currentUser?.id ||
    message.userId === currentUser?.id;

  const formatTimestamp = (value) => {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? ''
      : date.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        });
  };

  const getInitials = (user) =>
    `${(user?.firstName || 'U')[0]}${(user?.lastName || '')[0]}`.toUpperCase();

  const getDisplayName = (user) => `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email || 'Unknown User';

  const styles = {
    page: {
      padding: '1.5rem',
      background: '#f8fafc',
      minHeight: '100vh',
    },
    hero: {
      background: 'linear-gradient(135deg, #f8fbff 0%, #eef4ff 52%, #f5f3ff 100%)',
      color: '#0f172a',
      borderRadius: '24px',
      padding: '1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem',
      flexWrap: 'wrap',
      marginBottom: '1.25rem',
      border: '1px solid #dbe7ff',
      boxShadow: '0 14px 30px rgba(148, 163, 184, 0.12)',
    },
    heroTitle: {
      margin: 0,
      fontSize: '1.75rem',
      fontWeight: 700,
    },
    heroText: {
      margin: '0.45rem 0 0 0',
      color: '#64748b',
      maxWidth: '560px',
      lineHeight: 1.6,
    },
    heroMeta: {
      display: 'flex',
      gap: '0.75rem',
      flexWrap: 'wrap',
      alignItems: 'center',
      alignSelf: 'flex-start',
    },
    heroChip: {
      padding: '0.55rem 0.85rem',
      borderRadius: '999px',
      background: '#ffffff',
      color: '#475569',
      fontSize: '0.82rem',
      border: '1px solid #dbe3f0',
    },
    error: {
      margin: '0 0 1rem 0',
      color: '#b91c1c',
      background: '#fee2e2',
      border: '1px solid #fecaca',
      borderRadius: '12px',
      padding: '0.85rem 1rem',
    },
    chatGrid: {
      display: 'grid',
      gridTemplateColumns: '320px minmax(0, 1fr)',
      gap: '1rem',
      alignItems: 'stretch',
    },
    panel: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '22px',
      boxShadow: '0 12px 32px rgba(15, 23, 42, 0.05)',
      overflow: 'hidden',
      minHeight: '72vh',
    },
    sidebarHeader: {
      padding: '1rem 1rem 0.85rem',
      borderBottom: '1px solid #eef2f7',
      background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
    },
    sidebarTitle: {
      margin: 0,
      color: '#0f172a',
      fontWeight: 700,
      fontSize: '1rem',
    },
    sidebarText: {
      margin: '0.3rem 0 0 0',
      color: '#64748b',
      fontSize: '0.84rem',
    },
    userList: {
      maxHeight: 'calc(72vh - 86px)',
      overflowY: 'auto',
      padding: '0.6rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    },
    userCard: (isActive) => ({
      width: '100%',
      textAlign: 'left',
      background: isActive ? 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 100%)' : '#ffffff',
      border: isActive ? '1px solid #c4b5fd' : '1px solid #eef2f7',
      borderRadius: '16px',
      padding: '0.85rem',
      cursor: 'pointer',
      display: 'flex',
      gap: '0.75rem',
      alignItems: 'center',
      transition: 'all 0.2s ease',
    }),
    avatar: (isActive) => ({
      width: '44px',
      height: '44px',
      borderRadius: '14px',
      background: isActive ? 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)' : 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
      color: isActive ? '#ffffff' : '#334155',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '0.95rem',
      flexShrink: 0,
    }),
    userContent: {
      minWidth: 0,
      flex: 1,
    },
    userName: {
      margin: 0,
      fontWeight: 700,
      color: '#0f172a',
      fontSize: '0.9rem',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    userEmail: {
      margin: '0.2rem 0 0 0',
      fontSize: '0.8rem',
      color: '#64748b',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    chatPanel: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '22px',
      boxShadow: '0 12px 32px rgba(15, 23, 42, 0.05)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      minHeight: '72vh',
    },
    chatHeader: {
      padding: '1rem 1.15rem',
      borderBottom: '1px solid #eef2f7',
      background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      flexWrap: 'wrap',
    },
    chatHeaderInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.8rem',
      minWidth: 0,
    },
    chatHeaderName: {
      margin: 0,
      color: '#0f172a',
      fontWeight: 700,
      fontSize: '1rem',
    },
    chatHeaderEmail: {
      margin: '0.2rem 0 0 0',
      color: '#64748b',
      fontSize: '0.82rem',
    },
    onlineBadge: {
      padding: '0.4rem 0.75rem',
      borderRadius: '999px',
      background: '#dcfce7',
      color: '#166534',
      fontSize: '0.78rem',
      fontWeight: 700,
    },
    messagesArea: {
      flex: 1,
      minHeight: '420px',
      overflowY: 'auto',
      padding: '1.2rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.85rem',
      background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
    },
    messageRow: (mine) => ({
      display: 'flex',
      justifyContent: mine ? 'flex-end' : 'flex-start',
    }),
    messageBubble: (mine) => ({
      maxWidth: '72%',
      borderRadius: mine ? '18px 18px 6px 18px' : '18px 18px 18px 6px',
      background: mine ? 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' : '#ffffff',
      color: mine ? '#ffffff' : '#0f172a',
      padding: '0.8rem 0.95rem',
      boxShadow: mine ? '0 10px 24px rgba(124, 58, 237, 0.18)' : '0 8px 18px rgba(15, 23, 42, 0.06)',
      border: mine ? 'none' : '1px solid #e2e8f0',
    }),
    messageText: {
      margin: 0,
      lineHeight: 1.5,
      fontSize: '0.92rem',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    },
    messageTime: (mine) => ({
      marginTop: '0.35rem',
      fontSize: '0.72rem',
      color: mine ? 'rgba(255,255,255,0.8)' : '#64748b',
    }),
    emptyState: {
      margin: 'auto',
      textAlign: 'center',
      color: '#64748b',
    },
    emptyTitle: {
      margin: 0,
      color: '#0f172a',
      fontWeight: 700,
      fontSize: '1rem',
    },
    emptyText: {
      margin: '0.35rem 0 0 0',
      fontSize: '0.88rem',
      color: '#64748b',
    },
    composer: {
      borderTop: '1px solid #eef2f7',
      padding: '1rem',
      background: '#ffffff',
    },
    composerInner: {
      display: 'flex',
      gap: '0.75rem',
      alignItems: 'flex-end',
    },
    inputWrap: {
      flex: 1,
      border: '1px solid #dbe3f0',
      borderRadius: '16px',
      background: '#f8fafc',
      padding: '0.2rem',
    },
    input: {
      width: '100%',
      border: 'none',
      outline: 'none',
      background: 'transparent',
      padding: '0.85rem 0.95rem',
      fontSize: '0.92rem',
      color: '#0f172a',
    },
    sendButton: {
      border: 'none',
      borderRadius: '16px',
      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      color: '#ffffff',
      padding: '0.9rem 1.2rem',
      fontWeight: 700,
      cursor: 'pointer',
      minWidth: '108px',
      boxShadow: '0 12px 24px rgba(124, 58, 237, 0.18)',
    },
  };

  return (
    <Layout>
      <div style={styles.page}>
        <div style={styles.hero}>
          <div>
            <h1 style={styles.heroTitle}>Team Chat</h1>
            <p style={styles.heroText}>
              Stay connected with employees and HR in a cleaner conversation workspace with better visibility and message flow.
            </p>
          </div>
          <div style={styles.heroMeta}>
            <span style={styles.heroChip}>{users.length} contacts</span>
            <span style={styles.heroChip}>{messages.length} messages</span>
            <span style={styles.heroChip}>{selectedUser ? getDisplayName(selectedUser) : 'No chat selected'}</span>
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.chatGrid}>
          <div style={styles.panel}>
            <div style={styles.sidebarHeader}>
              <p style={styles.sidebarTitle}>Conversations</p>
              <p style={styles.sidebarText}>Choose a teammate to open the chat thread.</p>
            </div>

            <div style={styles.userList}>
              {loading && <p style={{ padding: '0.4rem', color: '#64748b' }}>Loading users...</p>}
              {!loading && !users.length && <p style={{ padding: '0.4rem', color: '#64748b' }}>No users found.</p>}
              {users.map((user, index) => {
                const userId = user.id || user.userId || `${user.email || 'user'}-${index}`;
                const isActive = selectedUserId === userId;
                return (
                  <button key={userId} onClick={() => setSelectedUserId(userId)} style={styles.userCard(isActive)}>
                    <div style={styles.avatar(isActive)}>{getInitials(user)}</div>
                    <div style={styles.userContent}>
                      <p style={styles.userName}>{getDisplayName(user)}</p>
                      <p style={styles.userEmail}>{user.email}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={styles.chatPanel}>
            <div style={styles.chatHeader}>
              <div style={styles.chatHeaderInfo}>
                <div style={styles.avatar(Boolean(selectedUser))}>{selectedUser ? getInitials(selectedUser) : 'C'}</div>
                <div style={{ minWidth: 0 }}>
                  <p style={styles.chatHeaderName}>{selectedUser ? getDisplayName(selectedUser) : 'Select a user'}</p>
                  <p style={styles.chatHeaderEmail}>{selectedUser?.email || 'Start by selecting someone from the conversation list.'}</p>
                </div>
              </div>
              {selectedUser && <span style={styles.onlineBadge}>Conversation Open</span>}
            </div>

            <div style={styles.messagesArea}>
              {!selectedUserId && (
                <div style={styles.emptyState}>
                  <p style={styles.emptyTitle}>No conversation selected</p>
                  <p style={styles.emptyText}>Pick a user from the left side to start messaging.</p>
                </div>
              )}

              {selectedUserId && !messages.length && (
                <div style={styles.emptyState}>
                  <p style={styles.emptyTitle}>No messages yet</p>
                  <p style={styles.emptyText}>Send the first message to start the conversation.</p>
                </div>
              )}

              {messages.map((message, index) => {
                const mine = isMine(message);
                return (
                  <div key={message.id || `${message.createdAt || 'message'}-${index}`} style={styles.messageRow(mine)}>
                    <div style={styles.messageBubble(mine)}>
                      <p style={styles.messageText}>{message.text || message.message || message.content || ''}</p>
                      <div style={styles.messageTime(mine)}>{formatTimestamp(message.createdAt)}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={styles.composer}>
              <div style={styles.composerInner}>
                <div style={styles.inputWrap}>
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSend();
                    }}
                    placeholder={selectedUserId ? 'Type your message...' : 'Select a user to start chatting'}
                    disabled={!selectedUserId}
                    style={styles.input}
                  />
                </div>
                <button onClick={handleSend} disabled={sending || !selectedUserId} style={styles.sendButton}>
                  {sending ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Chatting;
