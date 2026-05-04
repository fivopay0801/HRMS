import { useEffect, useState } from 'react';
import Layout from '../../Components/Layout';
import { restService } from '../../services/restService';

const Settings = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '' });
  const [passwordForm, setPasswordForm] = useState({ newPassword: '' });

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await restService.settings.profile();
      setProfile(response || null);
      setForm({
        firstName: response?.firstName || '',
        lastName: response?.lastName || '',
      });
    } catch (_error) {
      setError('Unable to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const saveProfile = async () => {
    setSavingProfile(true);
    setError('');
    try {
      await restService.settings.updateProfile({
        firstName: form.firstName,
        lastName: form.lastName,
      });
      await loadProfile();
    } catch (_error) {
      setError('Unable to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async () => {
    if (!passwordForm.newPassword) return;
    setSavingPassword(true);
    setError('');
    try {
      await restService.settings.updatePassword({
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ newPassword: '' });
    } catch (_error) {
      setError('Unable to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <Layout>
      <div style={{ padding: '1.5rem', background: '#f8fafc', minHeight: '100vh' }}>
        <h1 style={{ color: '#1f2937', fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>Settings</h1>
        <p style={{ color: '#6b7280', marginTop: 0 }}>Manage profile and password from server data.</p>
        {loading && <p>Loading profile...</p>}
        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1rem' }}>
            <h3 style={{ marginTop: 0 }}>Profile</h3>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input
                type="text"
                placeholder="First name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem' }}
              />
              <input
                type="text"
                placeholder="Last name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem' }}
              />
              <input
                type="text"
                value={profile?.email || ''}
                disabled
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem', background: '#f9fafb' }}
              />
              <button
                onClick={saveProfile}
                disabled={savingProfile}
                style={{ border: 'none', borderRadius: '8px', background: '#8b5cf6', color: '#fff', padding: '0.6rem 1rem', cursor: 'pointer' }}
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1rem' }}>
            <h3 style={{ marginTop: 0 }}>Change Password</h3>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <input
                type="password"
                placeholder="New password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ newPassword: e.target.value })}
                style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.6rem 0.8rem' }}
              />
              <button
                onClick={changePassword}
                disabled={savingPassword}
                style={{ border: 'none', borderRadius: '8px', background: '#1f2937', color: '#fff', padding: '0.6rem 1rem', cursor: 'pointer' }}
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
