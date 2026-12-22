import { NavLink, Route, Routes } from 'react-router-dom';
import { Home, Track, Search, Register, Login, Account, Contact } from './pages';

export default function App() {
  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <NavLink to="/" className="brand"><img src="/logo.svg" className="logo" alt="" />Pigeon<span>Mail</span></NavLink>
          <NavLink to="/track">Track</NavLink>
          <NavLink to="/search">Help</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <span className="spacer" />
          <NavLink to="/account">My account</NavLink>
          <NavLink to="/login">Log in</NavLink>
          <NavLink to="/register">Register</NavLink>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/track" element={<Track />} />
          <Route path="/search" element={<Search />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<Account />} />
        </Routes>
      </main>
      <footer>
        PigeonMail Ltd — a fictional carrier. Registered in Cloud-Cuckoo-Land.
        This is a security-training application and is intentionally vulnerable.
      </footer>
    </>
  );
}
