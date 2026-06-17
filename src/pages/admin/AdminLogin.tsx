import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User as UserIcon, Palette } from 'lucide-react';
import { api } from '@/api/client';
import { cn } from '@/lib/utils';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.auth.login(username.trim(), password);
      if (user) {
        localStorage.setItem('adminUser', JSON.stringify(user));
        navigate('/admin/dashboard');
      } else {
        setError('账号或密码错误，请使用 admin / admin123 登录');
      }
    } catch {
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-ink-950 via-ink-900 to-ink-800 p-4">
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-gold-600/10 blur-3xl" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[0.03]" />

      <div className={cn(
        'relative w-full max-w-md animate-fade-up',
      )}>
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 shadow-gold">
            <Palette size={32} className="text-ink-950" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-gold-200 tracking-wide">策展管理后台</h1>
          <p className="mt-2 text-sm text-gold-500/70">MUSEUM CURATOR SYSTEM</p>
        </div>

        <div className="relative rounded-3xl bg-ivory-50 p-8 shadow-2xl">
          <div className={cn(
            'pointer-events-none absolute inset-0 rounded-3xl border-2',
            'border-gold-400/50',
          )} style={{
            borderImage: 'linear-gradient(135deg, rgba(200,154,70,0.8), rgba(184,137,78,0.3), rgba(139,105,20,0.8)) 1',
          }} />

          <div className="relative">
            <h2 className="mb-1 font-serif text-xl font-bold text-ink-900">欢迎登录</h2>
            <p className="mb-8 text-sm text-ink-500">请使用策展方账号登录管理系统</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-700">管理员账号</label>
                <div className="relative">
                  <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入账号 (admin)"
                    className={cn(
                      'w-full rounded-xl border border-ink-900/10 bg-white py-3.5 pl-12 pr-4 text-ink-900 placeholder-ink-500/50',
                      'transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20',
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-700">登录密码</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码 (admin123)"
                    className={cn(
                      'w-full rounded-xl border border-ink-900/10 bg-white py-3.5 pl-12 pr-12 text-ink-900 placeholder-ink-500/50',
                      'transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20',
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-500 transition hover:text-gold-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-status-soldout/10 px-4 py-3 text-sm text-status-soldout border border-status-soldout/20">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !username || !password}
                className={cn(
                  'group relative w-full overflow-hidden rounded-xl py-4 text-base font-bold text-ink-950 shadow-gold transition-all duration-300',
                  'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 bg-[length:200%_100%] hover:bg-[position:100%_0] hover:shadow-lg',
                  'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[position:0%_0]',
                )}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
                        <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                      </svg>
                      登录中...
                    </>
                  ) : (
                    '进入策展后台'
                  )}
                </span>
              </button>

              <div className="rounded-xl bg-gold-50/50 p-4 text-xs text-ink-500 border border-gold-200/50">
                <div className="mb-1 font-medium text-gold-700">测试账号</div>
                <div>账号：<code className="rounded bg-white px-1.5 py-0.5 text-ink-700 font-mono">admin</code></div>
                <div>密码：<code className="rounded bg-white px-1.5 py-0.5 text-ink-700 font-mono">admin123</code></div>
              </div>
            </form>
          </div>
        </div>

        <p className="mt-8 text-center text-xs text-gold-500/40">
          © 2026 策展管理系统 · Museum Curator Platform
        </p>
      </div>
    </div>
  );
}
