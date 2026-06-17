import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Ticket,
  QrCode,
  BarChart3,
  FileQuestion,
  LogOut,
  ChevronRight,
  User,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
  children: ReactNode;
}

interface MenuItem {
  path: string;
  label: string;
  icon: ReactNode;
  crumb: string;
}

const menuItems: MenuItem[] = [
  { path: '/admin/dashboard', label: '仪表板', icon: <LayoutDashboard size={20} />, crumb: '仪表板' },
  { path: '/admin/exhibitions', label: '展览管理', icon: <ImageIcon size={20} />, crumb: '展览管理' },
  { path: '/admin/exhibits', label: '展品管理', icon: <ImageIcon size={20} />, crumb: '展品管理' },
  { path: '/admin/tickets', label: '票务配置', icon: <Ticket size={20} />, crumb: '票务配置' },
  { path: '/admin/verification', label: '核验管理', icon: <QrCode size={20} />, crumb: '核验管理' },
  { path: '/admin/statistics', label: '数据统计', icon: <BarChart3 size={20} />, crumb: '数据统计' },
  { path: '/admin/surveys', label: '问卷管理', icon: <FileQuestion size={20} />, crumb: '问卷管理' },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const currentMenuItem = menuItems.find((item) => location.pathname.startsWith(item.path));

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const user = (() => {
    try {
      const raw = localStorage.getItem('adminUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-ivory-50">
      <aside
        className={cn(
          'relative flex flex-col bg-ink-950 text-gold-300 transition-all duration-300',
          sidebarOpen ? 'w-64' : 'w-20',
        )}
      >
        <div className="flex h-20 items-center justify-between border-b border-gold-500/20 px-6">
          <div className={cn('flex items-center gap-3 overflow-hidden', !sidebarOpen && 'justify-center w-full')}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 text-ink-950 font-serif font-bold">
              艺
            </div>
            {sidebarOpen && (
              <div className="whitespace-nowrap">
                <div className="font-serif text-lg font-bold text-gold-200">策展后台</div>
                <div className="text-xs text-gold-500/70">MUSEUM ADMIN</div>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          className="absolute -right-3 top-24 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-gold-500/30 bg-ink-900 text-gold-400 transition hover:bg-gold-500 hover:text-ink-950"
        >
          {sidebarOpen ? <X size={14} /> : <Menu size={14} />}
        </button>

        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-4 py-3 transition-all duration-200',
                  !sidebarOpen && 'justify-center px-0',
                  isActive
                    ? 'bg-gradient-to-r from-gold-500/20 to-gold-400/5 text-gold-200 border-l-2 border-gold-400 shadow-gold'
                    : 'text-gold-500/70 hover:bg-ink-800/50 hover:text-gold-300 hover:pl-5',
                )
              }
              title={item.label}
            >
              <span className="shrink-0 transition-transform group-hover:scale-110">{item.icon}</span>
              {sidebarOpen && (
                <span className="flex-1 whitespace-nowrap text-sm font-medium">{item.label}</span>
              )}
              {sidebarOpen && <ChevronRight size={14} className="opacity-0 transition group-hover:opacity-100" />}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && user && (
          <div className="border-t border-gold-500/20 p-4">
            <div className="flex items-center gap-3 rounded-lg bg-ink-900/50 p-3">
              <img src={user.avatar} alt={user.username} className="h-10 w-10 rounded-full border-2 border-gold-500/50" />
              <div className="flex-1 min-w-0">
                <div className="truncate text-sm font-medium text-gold-200">{user.username}</div>
                <div className="truncate text-xs text-gold-500/60">{user.role}</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-ink-900/10 bg-white/80 px-8 backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm">
            <NavLink to="/admin/dashboard" className="text-ink-500 hover:text-gold-600 transition-colors">
              首页
            </NavLink>
            {currentMenuItem && (
              <>
                <ChevronRight size={14} className="text-ink-500" />
                <span className="font-medium text-ink-900">{currentMenuItem.crumb}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-6">
            {user && (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-ink-900">{user.username}</div>
                  <div className="text-xs text-ink-500">{user.role}</div>
                </div>
                <img src={user.avatar} alt={user.username} className="h-10 w-10 rounded-full border-2 border-gold-300/50 shadow-sm" />
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border border-ink-900/10 px-4 py-2 text-sm text-ink-600 transition hover:border-gold-500/50 hover:bg-gold-50 hover:text-gold-700"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">退出</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-ivory-50/50 p-8">
          {children}
        </main>
      </div>

      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.02] bg-noise" />
    </div>
  );
}
