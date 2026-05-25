import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <main className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          type="button"
          aria-label="Cerrar menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <section className="content">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <Outlet />
      </section>
    </main>
  );
}

export default Layout;
