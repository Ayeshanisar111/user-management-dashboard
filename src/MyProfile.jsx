import { useState, useEffect } from 'react';
import { supabase } from './supabase';

function EditProfile({ user }) {
  const [profile, setProfile] = useState({
    name: '', location: '', phone: ''
  });
  const [message, setMessage] = useState('Loading profile...');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('name, location, phone')
        .eq('id', user.id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        setMessage(error.message);
      } else {
        if (data) setProfile(data);
        setReady(true);
        setMessage('');
      }
    }
    loadProfile();
    return () => { active = false; };
  }, [user.id]);

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, ...profile });
    setMessage(error ? error.message : 'Profile saved successfully!');
    setSaving(false);
  }

  return (
    <section className="profile-panel">
      <h2>My Profile</h2>
      <p>{user.email}</p>
      <form onSubmit={saveProfile}>
        {['name', 'location', 'phone'].map(field => (
          <input key={field} placeholder={field}
            value={profile[field]}
            onChange={e => setProfile({ ...profile, [field]: e.target.value })}
            disabled={!ready || saving} required />
        ))}
        <button disabled={!ready || saving}>Save Changes</button>
      </form>
      <p>{message}</p>
      <button onClick={async () => {
        const { error } = await supabase.auth.signOut();
        if (error) setMessage(error.message);
      }}>Log Out</button>
    </section>
  );
}

export default function MyProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : '');
    setBusy(false);
  }

  async function signup() {
    if (!email || password.length < 6) {
      setMessage('Enter email and at least 6 password characters.');
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: window.location.origin }
    });
    setMessage(error ? error.message : data.session ? '' : 'Check your email to confirm your account.');
    setBusy(false);
  }

  if (loading) return <p>Loading account...</p>;
  if (user) return <EditProfile key={user.id} user={user} />;

  return (
    <section className="profile-panel">
      <h2>Login to Edit Your Profile</h2>
      <form onSubmit={login}>
        <input type="email" placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={e => setPassword(e.target.value)} required />
        <button disabled={busy}>Login</button>
        <button type="button" onClick={signup} disabled={busy}>Sign Up</button>
      </form>
      <p>{message}</p>
    </section>
  );
}