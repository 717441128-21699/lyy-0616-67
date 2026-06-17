import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Menu,
  X,
  Ticket,
  Home,
  LayoutGrid,
  Palette,
  UserRound,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store';

interface NavbarProps {
  className?: string;
}

export default function Navbar({ className }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const navigate = useNavigate();
  const { isAdminLoggedIn, adminLogout } = useAuthStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/exhibitions?keyword=${encodeURIComponent(searchValue.trim())}`);
      setSearchOpen(false);
      setSearchValue('');
    }
  };

  const handleAdminLogout = async () => {
    await adminLogout();
    navigate('/');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full bg-ivory-100/95 backdrop-blur-md border-b border-ink-900/10',
        className
      )}
    >
      <div className="container">
        <nav className="flex items-center justify-between h-16 md:h-20">
          <Link
            to="/"
            className="flex items-center gap-3 group shrink-0"
          >
            <div className="w-9 h-9 md:w-10 md:h-10 border border-ink-900 bg-ink-900 flex items-center justify-center transition-all duration-500 group-hover:bg-gold-500 group-hover:border-gold-500">
              <Palette className="w-5 h-5 text-gold-300 group-hover:text-ivory-50 transition-colors" />
            </div>
            <div className="hidden sm:block">
              <span className="font-serif text-xl md:text-2xl font-semibold tracking-wide text-ink-900">
                墨金艺术
              </span>
              <div className="h-px w-0 bg-gold-500 transition-all duration-500 group-hover:w-full" />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            <NavLink to="/" icon={<Home className="w-4 h-4" />}>
              首页
            </NavLink>
            <NavLink to="/exhibitions" icon={<LayoutGrid className="w-4 h-4" />}>
              展览列表
            </NavLink>
            <NavLink to="/my-tickets" icon={<Ticket className="w-4 h-4" />}>
              我的票
            </NavLink>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 animate-fade-in"
              >
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                  <input
                    type="text"
                    autoFocus
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="搜索展览..."
                    className="input pl-9 pr-4 py-2 w-48 md:w-64 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-2 text-ink-500 hover:text-ink-900 transition-colors"
                  aria-label="关闭搜索"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2.5 border border-ink-900/15 text-ink-700 hover:border-gold-500 hover:text-gold-600 transition-all duration-300"
                aria-label="搜索"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            {isAdminLoggedIn ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/admin/dashboard"
                  className="btn-outline py-2 px-4 text-xs"
                >
                  <UserRound className="w-4 h-4" />
                  后台
                </Link>
                <button
                  onClick={handleAdminLogout}
                  className="p-2.5 border border-ink-900/15 text-ink-500 hover:border-status-soldout hover:text-status-soldout transition-all duration-300"
                  aria-label="退出登录"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                className="hidden sm:inline-flex btn-outline py-2 px-4 text-xs"
              >
                <UserRound className="w-4 h-4" />
                后台管理
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 border border-ink-900/15 text-ink-700 hover:border-gold-500 hover:text-gold-600 transition-all duration-300"
              aria-label="菜单"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </nav>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-ink-900/5 bg-ivory-50 animate-fade-in">
          <div className="container py-4 space-y-1">
            <MobileNavLink
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              icon={<Home className="w-4 h-4" />}
            >
              首页
            </MobileNavLink>
            <MobileNavLink
              to="/exhibitions"
              onClick={() => setMobileMenuOpen(false)}
              icon={<LayoutGrid className="w-4 h-4" />}
            >
              展览列表
            </MobileNavLink>
            <MobileNavLink
              to="/my-tickets"
              onClick={() => setMobileMenuOpen(false)}
              icon={<Ticket className="w-4 h-4" />}
            >
              我的票
            </MobileNavLink>
            <div className="pt-4 mt-2 border-t border-ink-900/10">
              {isAdminLoggedIn ? (
                <>
                  <MobileNavLink
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    icon={<UserRound className="w-4 h-4" />}
                  >
                    后台仪表板
                  </MobileNavLink>
                  <button
                    onClick={() => {
                      handleAdminLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-status-soldout hover:bg-status-soldout/5 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    退出登录
                  </button>
                </>
              ) : (
                <MobileNavLink
                  to="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  icon={<UserRound className="w-4 h-4" />}
                >
                  后台管理入口
                </MobileNavLink>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

interface NavLinkProps {
  to: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

function NavLink({ to, children, icon }: NavLinkProps) {
  return (
    <Link
      to={to}
      className="relative inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink-700 transition-all duration-300 group"
    >
      {icon && (
        <span className="text-ink-500 group-hover:text-gold-500 transition-colors">
          {icon}
        </span>
      )}
      <span className="group-hover:text-gold-600 transition-colors">
        {children}
      </span>
      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-px bg-gold-500 transition-all duration-500 group-hover:w-8" />
    </Link>
  );
}

interface MobileNavLinkProps {
  to: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
}

function MobileNavLink({ to, children, icon, onClick }: MobileNavLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-3 text-sm text-ink-800 hover:bg-gold-500/5 hover:text-gold-700 border-l-2 border-transparent hover:border-gold-500 transition-all duration-300"
    >
      <span className="text-ink-500">{icon}</span>
      {children}
    </Link>
  );
}
