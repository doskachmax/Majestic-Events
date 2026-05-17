import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';

import Navigation from './components/Navigation';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import GalleryPage from './pages/GalleryPage';
import TasksPage from './pages/TasksPage';
import HistoryPage from './pages/HistoryPage';
import AdminPage from './pages/AdminPage';
import LoginModal from './components/LoginModal';
import ChatModal from './components/ChatModal';

import { events } from './stores/events';
import { USER_KEY } from './stores/constants';
import { sha256 } from './stores/hash';
import { auth, googleProvider } from './firebase';
import { signInWithPopup } from 'firebase/auth';
import { useFirebaseSync } from './hooks/useFirebaseSync';

/* ── localStorage helpers ───────────────────── */

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || { user: null, role: null };
  } catch { return { user: null, role: null }; }
}

/* ── App ────────────────────────────────────── */

function App() {
  const [user, setUser] = useState(() => loadUser().user);
  const [role, setRole] = useState(() => loadUser().role);
  const [showLogin, setShowLogin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [chatOrderId, setChatOrderId] = useState(null);

  const {
    orders,
    accounts,
    submitOrder,
    updateOrderTasks,
    closeOrder,
    deleteOrder,
    sendMessage,
    addAccount,
    updateAccountRole,
    deleteAccount,
    assignPendingOrder,
    migrateData,
  } = useFirebaseSync();

  /* Persist local user session */
  useEffect(() => { localStorage.setItem(USER_KEY, JSON.stringify({ user, role })); }, [user, role]);

  /* ── Auth handlers ──────────────────────── */

  const handleLogin = async (username, password) => {
    setAuthError('');

    // Admin shortcut
    if (username === 'admin' && password === 'admin') {
      setUser('admin');
      setRole('admin');
      setShowLogin(false);
      return;
    }

    const hash = await sha256(password);
    const account = accounts.find(
      (a) => a.username === username && a.passwordHash === hash
    );
    if (!account) {
      setAuthError('Invalid username or password');
      return;
    }

    setUser(account.username);
    setRole(account.role);
    setShowLogin(false);

    if (account.role === 'organizer') {
      const alreadyAssigned = orders.find(
        (o) => o.assignedTo === account.username && o.status === 'assigned'
      );
      if (!alreadyAssigned) {
        await assignPendingOrder(account.username);
      }
    }
  };

  const handleRegister = async (username, password, selectedRole) => {
    setAuthError('');

    if (username === 'admin') {
      setAuthError('This username is reserved');
      return;
    }
    if (accounts.find((a) => a.username === username)) {
      setAuthError('Username already taken');
      return;
    }
    if (password.length < 3) {
      setAuthError('Password must be at least 3 characters');
      return;
    }

    const hash = await sha256(password);
    await addAccount(username, {
      passwordHash: hash,
      role: selectedRole,
      createdAt: Date.now(),
    });

    setUser(username);
    setRole(selectedRole);
    setShowLogin(false);

    if (selectedRole === 'organizer') {
      await assignPendingOrder(username);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const email = googleUser.email;
      const username = googleUser.displayName || email.split('@')[0];
      const isAdmin = email === import.meta.env.VITE_ADMIN_EMAIL;

      let account = accounts.find((a) => a.username === username);
      if (!account) {
        const newAccount = {
          passwordHash: 'google_oauth_no_password',
          role: isAdmin ? 'admin' : 'client',
          createdAt: Date.now(),
        };
        await addAccount(username, newAccount);
        account = { username, ...newAccount };
      } else if (isAdmin && account.role !== 'admin') {
        await updateAccountRole(username, 'admin');
        account = { ...account, role: 'admin' };
      }

      setUser(account.username);
      setRole(account.role);
      setShowLogin(false);

      if (isAdmin) {
        window.location.href = '/admin';
      }
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setRole(null);
  };

  /* ── Derived data ───────────────────────── */

  const clientOrders = user && role === 'client'
    ? orders.filter((o) => o.clientName === user && o.status !== 'closed')
    : [];

  const organizerOrder = user && role === 'organizer'
    ? orders.find((o) => o.assignedTo === user && o.status === 'assigned')
    : null;

  const closedOrders = user
    ? orders.filter((o) => o.status === 'closed' && (
      (role === 'organizer' && o.assignedTo === user) ||
      (role === 'client' && o.clientName === user)
    ))
    : [];

  const pendingCount = orders.filter((o) => o.status === 'pending').length;

  const showLoginModal = () => { setAuthError(''); setShowLogin(true); };

  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

  return (
    <Router basename={basename}>
      <div className="min-vh-100 d-flex flex-column">
        <Navigation
          user={user}
          role={role}
          onShowLogin={showLoginModal}
          onLogout={handleLogout}
        />

        <LoginModal
          show={showLogin}
          onHide={() => setShowLogin(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onGoogleLogin={handleGoogleLogin}
          error={authError}
        />

        <ChatModal
          show={!!chatOrderId}
          order={orders.find(o => String(o.id) === String(chatOrderId))}
          currentUser={user}
          onHide={() => setChatOrderId(null)}
          onSendMessage={(orderId, text) => sendMessage(orderId, user, text)}
        />

        <Container as="main" className="flex-grow-1 py-4">
          <Routes>
            <Route path="/" element={<HomePage user={user} onShowLogin={showLoginModal} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/gallery" element={<GalleryPage events={events} />} />
            <Route path="/tasks" element={
              <TasksPage
                user={user}
                role={role}
                clientOrders={clientOrders}
                organizerOrder={organizerOrder}
                pendingCount={pendingCount}
                onOrderSubmit={(newOrder) => submitOrder(newOrder, user)}
                onUpdateTasks={updateOrderTasks}
                onCloseOrder={(orderId) => closeOrder(orderId, user)}
                onShowLogin={showLoginModal}
                onOpenChat={(id) => setChatOrderId(id)}
              />
            } />
            <Route path="/history" element={
              <HistoryPage closedOrders={closedOrders} role={role} onOpenChat={(id) => setChatOrderId(id)} />
            } />
            <Route path="/admin" element={
              role === 'admin'
                ? <AdminPage
                  orders={orders}
                  accounts={accounts}
                  onDeleteOrder={deleteOrder}
                  onDeleteAccount={deleteAccount}
                  onChangeAccountRole={updateAccountRole}
                  onUpdateTasks={updateOrderTasks}
                  onCloseOrder={(orderId) => closeOrder(orderId, user)}
                  onMigrateData={async () => {
                    try {
                      await migrateData();
                      alert('Migration successful! All old local storage data moved to Firebase.');
                    } catch (err) {
                      alert('Migration failed: ' + err.message);
                    }
                  }}
                />
                : <Navigate to="/" replace />
            } />
          </Routes>
        </Container>

        <footer className="border-top py-4 mt-auto">
          <Container>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
              <small className="text-muted">&copy; {new Date().getFullYear()} Majestic Events. All Rights Reserved.</small>
              <div className="d-flex gap-3">
                <small><Link to="/about" className="text-muted text-decoration-none">About</Link></small>
                <small><Link to="/gallery" className="text-muted text-decoration-none">Gallery</Link></small>
                <small><Link to="/tasks" className="text-muted text-decoration-none">Plan Event</Link></small>
              </div>
            </div>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

export default App;
