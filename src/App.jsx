import { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import { getContacts } from './contactService';
import MyProfile from './MyProfile';
import './App.css';

function Navbar() {
  return (
    <nav className="sidebar">
      <h2>Admin Panel</h2>
      <a href="#profile">My Profile</a>
      <a className="active" href="#contacts">Contacts</a>
      <a href="#profile">Settings</a>
    </nav>
  );
}

function Button({ children, onClick }) {
  return <button onClick={onClick}>{children}</button>;
}

function UserCard({ user }) {
  const [show, setShow] = useState(false);
  const hair = [1, 3, 6, 8].includes(user.id) ? 'long' : 'short';
  const picture = `https://api.dicebear.com/11.x/avataaars/svg?seed=demo-${user.id}&tags=hairLength:${hair},!headwear,mood:positive&facialHairProbability=0`;

  return (
    <div className="card">
      <div className="avatar">
        {user.name[0]}
        <img src={picture} alt="Demo avatar" onError={e => e.currentTarget.style.display = 'none'} />
      </div>
      <h3>{user.name}</h3>
      <p>📍 {user.location}, Pakistan</p>
      <p>☎ {user.phone}</p>
      <Button onClick={() => setShow(!show)}>
        {show ? 'Hide Profile' : 'View Profile'}
      </Button>
      {show && <p>User ID: {user.id}</p>}
    </div>
  );
}

function Footer() {
  return <footer>© 2026 User Management Dashboard</footer>;
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('Loading...');
  const [source, setSource] = useState('');
  const [live, setLive] = useState('Connecting...');
  const loader = useRef(null);

  useEffect(() => {
    let active = true;
    let request = 0;

    async function loadUsers(force = false) {
      const current = ++request;
      const result = await getContacts(force);
      if (!active || current !== request) return;
      if (result.error) {
        setMessage(result.error.message);
      } else {
        setUsers(result.data);
        setSource(result.source);
        setMessage('Database connected successfully!');
      }
    }

    loader.current = loadUsers;
    loadUsers();

    const channel = supabase
      .channel('contacts-' + crypto.randomUUID())
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'contacts'
      }, () => loadUsers(true))
      .subscribe(status => {
        if (!active) return;
        setLive(status === 'SUBSCRIBED' ? 'Connected' : status);
        if (status === 'SUBSCRIBED') loadUsers(true);
      });

    return () => {
      active = false;
      loader.current = null;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="dashboard">
      <Navbar />
      <main className="content">
        <div id="profile"><MyProfile /></div>
        <h1 id="contacts">Contacts ({users.length})</h1>
        <p>{message}</p>
        <p>Realtime: {live} | Data source: {source}</p>
        <Button onClick={() => loader.current?.(false)}>Refresh List</Button>
        <Button onClick={() => loader.current?.(true)}>Sync Now</Button>
        <br /><br />
        <div className="cards">
          {users.map(user => <UserCard key={user.id} user={user} />)}
        </div>
        <Footer />
      </main>
    </div>
  );
}