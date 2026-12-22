import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { getToken, getUser, setToken, setUser } from './api';
import { Login, Dashboard, Feedback, FeedbackDetail, Parcels, Users, Tools, Reports } from './pages';

function Shell({ children }: { children: React.ReactNode }) {
  const user = getUser();
  const nav = useNavigate();
  function logout() {
    setToken(null);
    setUser(null);
    nav('/login', { replace: true });
  }
  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <NavLink to="/" className="brand"><img src="/logo.svg" className="logo" alt="" />PigeonMail Console<span className="tag">INTERNAL</span></NavLink>
          <NavLink to="/feedback">Feedback</NavLink>
          <NavLink to="/parcels">Tracking</NavLink>
          <NavLink to="/users">Staff</NavLink>
          <NavLink to="/tools">Tools</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <span className="spacer" />
          <span className="who">{user ? <>Signed in as <b>{user.username}</b> ({user.role})</> : ''}</span>
          <button className="logout" onClick={logout}>Log out</button>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        PigeonMail Ltd — a fictional carrier. Registered in Cloud-Cuckoo-Land.
        This is a security-training application and is intentionally vulnerable.
      </footer>
    </>
  );
}

function Guard({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (!getToken()) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return <Shell>{children}</Shell>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Guard><Dashboard /></Guard>} />
      <Route path="/feedback" element={<Guard><Feedback /></Guard>} />
      <Route path="/feedback/:id" element={<Guard><FeedbackDetail /></Guard>} />
      <Route path="/parcels" element={<Guard><Parcels /></Guard>} />
      <Route path="/users" element={<Guard><Users /></Guard>} />
      <Route path="/tools" element={<Guard><Tools /></Guard>} />
      <Route path="/reports" element={<Guard><Reports /></Guard>} />
    </Routes>
  );
}
