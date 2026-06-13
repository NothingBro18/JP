import { Outlet, NavLink } from 'react-router-dom';

const sidebarLinks = [
  { to: '/student', label: 'Dashboard', end: true },
  { to: '/student/companies', label: 'Companies' },
  { to: '/student/jobs', label: 'Job Listings' },
  { to: '/student/applications', label: 'My Applications' },
  { to: '/student/profile', label: 'Profile' },
];

export default function StudentLayout() {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 flex-col border-r border-gray-200 bg-white">
        <div className="flex h-16 items-center border-b border-gray-200 px-6">
          <h1 className="text-lg font-bold text-primary-700">PMS Student</h1>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {sidebarLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-gray-200 bg-white px-8">
          <h2 className="text-lg font-semibold text-gray-800">Student Portal</h2>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
