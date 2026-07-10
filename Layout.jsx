import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/board': 'Task Board',
  '/teams': 'Teams',
  '/admin': 'Members & Roles',
  '/profile': 'Profile',
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title = TITLES[pathname] || 'TaskFlow';

  return (
    <div className="flex h-screen overflow-hidden bg-cloud dark:bg-ink">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
