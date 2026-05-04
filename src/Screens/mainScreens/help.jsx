import { useEffect, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';

const Help = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '' });

  const loadTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.support.tickets();
      const list = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : [];
      setTickets(list);
    } catch (_error) {
      setError('Unable to load support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const createTicket = async () => {
    if (!form.subject.trim() || !form.description.trim()) return;
    setSaving(true);
    setError('');
    try {
      await restService.support.createTicket({
        subject: form.subject.trim(),
        description: form.description.trim(),
      });
      setForm({ subject: '', description: '' });
      await loadTickets();
    } catch (_error) {
      setError('Unable to create support ticket');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div style={{ padding: '1.5rem', background: '#f8fafc', minHeight: '100vh' }}>
        <h1 style={{ color: '#1f2937', fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>Help & Support</h1>
        <p style={{ color: '#6b7280', marginTop: 0 }}>Create and track support tickets from server.</p>
        {loading && <p>Loading tickets...</p>}
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1rem' }}>
            <h3 style={{ marginTop: 0 }}>Create Ticket</h3>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input
                type="text"
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem' }}
              />
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={5}
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem', resize: 'vertical' }}
              />
              <button
                onClick={createTicket}
                disabled={saving}
                style={{ border: 'none', borderRadius: '8px', background: '#8b5cf6', color: '#fff', padding: '0.6rem 1rem', cursor: 'pointer' }}
              >
                {saving ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1rem' }}>
            <h3 style={{ marginTop: 0 }}>My Tickets</h3>
            <div style={{ display: 'grid', gap: '0.6rem', maxHeight: '60vh', overflowY: 'auto' }}>
              {tickets.map((ticket) => (
                <div key={ticket.id} style={{ border: '1px solid #f3f4f6', borderRadius: '8px', padding: '0.75rem' }}>
                  <div style={{ fontWeight: 600, color: '#1f2937' }}>{ticket.subject}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: '0.25rem' }}>{ticket.description}</div>
                  <div style={{ color: '#9ca3af', fontSize: '0.75rem', marginTop: '0.35rem' }}>
                    {ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : ''}
                  </div>
                </div>
              ))}
              {!tickets.length && !loading && (
                <p style={{ color: '#6b7280', margin: 0 }}>No support tickets found.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Help;
