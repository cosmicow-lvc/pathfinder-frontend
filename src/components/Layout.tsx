import { Outlet } from 'react-router-dom';
import { MockModeBanner } from './MockModeBanner';
import { Navbar } from './Navbar';
import { ToastContainer } from './ToastContainer';

export function Layout() {
  return (
    <div className="app-shell">
      <Navbar />
      <MockModeBanner />
      <main className="main-content"><Outlet /></main>
      <ToastContainer />
    </div>
  );
}
