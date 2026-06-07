import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  HeartPulse,
  User,
  Lock,
  Shield,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Activity,
  Ambulance,
  PhoneCall,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { api } from '@/utils/api';
import type { User as UserType } from '../../shared/types';

type UserRole = UserType['role'];

interface RoleOption {
  key: UserRole;
  label: string;
  description: string;
  icon: React.ReactNode;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, user } = useAppStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('dispatcher');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState({
    username: false,
    password: false,
  });

  const from = (location.state as { from?: string })?.from || '/';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  useEffect(() => {
    const savedUsername = localStorage.getItem('ems_username');
    const savedRemember = localStorage.getItem('ems_remember');
    if (savedRemember === 'true' && savedUsername) {
      setUsername(savedUsername);
      setRememberMe(true);
    }
  }, []);

  const roles: RoleOption[] = [
    {
      key: 'dispatcher',
      label: '调度员',
      description: '负责日常急救调度工作',
      icon: <PhoneCall className="w-4 h-4" />,
    },
    {
      key: 'director',
      label: '调度主任',
      description: '负责调度中心管理工作',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      key: 'bureau',
      label: '卫生局',
      description: '负责跨区域协调工作',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      key: 'chief',
      label: '总指挥',
      description: '全局监控与决策指挥',
      icon: <Ambulance className="w-4 h-4" />,
    },
  ];

  const validateUsername = (value: string): string | null => {
    if (!value.trim()) return '请输入用户名';
    if (value.length < 3) return '用户名至少需要3个字符';
    if (value.length > 20) return '用户名不能超过20个字符';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return '用户名只能包含字母、数字和下划线';
    return null;
  };

  const validatePassword = (value: string): string | null => {
    if (!value) return '请输入密码';
    if (value.length < 6) return '密码至少需要6个字符';
    return null;
  };

  const usernameError = touched.username ? validateUsername(username) : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  const isFormValid = !validateUsername(username) && !validatePassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({ username: true, password: true });

    if (!isFormValid) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const userData = await api.login({ username, password });

      const userWithRole: UserType = {
        ...userData,
        role,
        name: roles.find((r) => r.key === role)?.label || userData.name,
      };

      setUser(userWithRole);

      if (rememberMe) {
        localStorage.setItem('ems_username', username);
        localStorage.setItem('ems_remember', 'true');
      } else {
        localStorage.removeItem('ems_username');
        localStorage.removeItem('ems_remember');
      }

      localStorage.setItem('ems_user', JSON.stringify(userWithRole));

      setTimeout(() => {
        navigate(from, { replace: true });
      }, 500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '登录失败，请稍后重试';
      setError(errorMessage.includes('Failed to fetch') ? '服务器连接失败，请检查服务是否启动' : errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-dark relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-danger-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-success-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)`,
          backgroundSize: '40px 40px',
        }} />
      </div>

      <div className="relative w-full max-w-5xl flex rounded-2xl overflow-hidden shadow-2xl">
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-10">
              <Activity className="w-40 h-40 text-white" />
            </div>
            <div className="absolute bottom-10 left-10">
              <Ambulance className="w-32 h-32 text-white" />
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <HeartPulse className="w-60 h-60 text-white opacity-30" />
            </div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg">
                <HeartPulse className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">急救指挥中心</h1>
                <p className="text-white/70 text-sm">Emergency Medical Service</p>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
              智慧急救
              <br />
              <span className="text-primary-200">守护生命</span>
            </h2>

            <p className="text-white/70 leading-relaxed max-w-sm">
              集救护车监控、预警中心、审批调度、数据分析于一体的现代化急救指挥平台。
              快速响应，科学调度，为每一次急救保驾护航。
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            {[
              { icon: <Activity className="w-5 h-5" />, text: '实时监控救护车状态与位置' },
              { icon: <AlertCircle className="w-5 h-5" />, text: '智能预警，及时响应异常' },
              { icon: <CheckCircle2 className="w-5 h-5" />, text: '高效审批，跨区域协同调度' },
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3 text-white/80">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>

          <div className="relative z-10 text-white/50 text-xs">
            © 2024 急救指挥中心 · 版本 v1.0.0
          </div>
        </div>

        <div className="w-full lg:w-1/2 bg-[rgba(16,42,67,0.95)] backdrop-blur-xl p-8 lg:p-12">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <HeartPulse className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">急救指挥中心</h1>
              <p className="text-white/60 text-xs">Emergency Medical Service</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">欢迎回来</h2>
            <p className="text-white/50 text-sm">请登录您的账号以继续</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                选择角色
              </label>
              <div className="grid grid-cols-2 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRole(r.key)}
                    className={cn(
                      'p-3 rounded-xl text-left transition-all duration-200',
                      'border',
                      role === r.key
                        ? 'bg-primary-500/20 border-primary-400/50 shadow-glow'
                        : 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={cn(
                        'w-6 h-6 rounded-md flex items-center justify-center',
                        role === r.key ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/50'
                      )}>
                        {r.icon}
                      </div>
                      <span className={cn(
                        'text-sm font-medium',
                        role === r.key ? 'text-primary-300' : 'text-white/70'
                      )}>
                        {r.label}
                      </span>
                    </div>
                    <p className="text-[10px] text-white/40 leading-tight">
                      {r.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-white/70 mb-2">
                用户名
              </label>
              <div className="relative">
                <User className={cn(
                  'absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors',
                  usernameError ? 'text-danger-400' : 'text-white/40'
                )} />
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                  placeholder="请输入用户名"
                  className={cn(
                    'w-full pl-11 pr-4 py-3 rounded-xl',
                    'bg-white/5 border transition-all duration-200',
                    'text-white placeholder-white/30',
                    'focus:outline-none focus:ring-2',
                    usernameError
                      ? 'border-danger-400/50 focus:border-danger-400 focus:ring-danger-400/20'
                      : 'border-white/10 focus:border-primary-400/50 focus:ring-primary-400/20',
                    touched.username && !usernameError && username && 'border-success-400/50'
                  )}
                  autoComplete="username"
                />
                {touched.username && !usernameError && username && (
                  <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-success-400" />
                )}
              </div>
              {usernameError && (
                <p className="mt-1.5 text-xs text-danger-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {usernameError}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/70 mb-2">
                密码
              </label>
              <div className="relative">
                <Lock className={cn(
                  'absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors',
                  passwordError ? 'text-danger-400' : 'text-white/40'
                )} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  placeholder="请输入密码"
                  className={cn(
                    'w-full pl-11 pr-12 py-3 rounded-xl',
                    'bg-white/5 border transition-all duration-200',
                    'text-white placeholder-white/30',
                    'focus:outline-none focus:ring-2',
                    passwordError
                      ? 'border-danger-400/50 focus:border-danger-400 focus:ring-danger-400/20'
                      : 'border-white/10 focus:border-primary-400/50 focus:ring-primary-400/20',
                    touched.password && !passwordError && password && 'border-success-400/50'
                  )}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {touched.password && !passwordError && password && (
                  <CheckCircle2 className="absolute right-12 top-1/2 -translate-y-1/2 w-5 h-5 text-success-400" />
                )}
              </div>
              {passwordError && (
                <p className="mt-1.5 text-xs text-danger-400 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {passwordError}
                </p>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-danger-400/10 border border-danger-400/30 text-danger-400 text-sm flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={cn(
                    'w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center',
                    rememberMe
                      ? 'bg-primary-500 border-primary-500'
                      : 'bg-white/5 border-white/20 group-hover:border-white/40'
                  )}>
                    {rememberMe && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-white/60 group-hover:text-white/80 transition-colors">
                  记住我
                </span>
              </label>

              <button type="button" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
                忘记密码?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || !isFormValid}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold text-white',
                'bg-gradient-primary shadow-glow',
                'flex items-center justify-center gap-2',
                'transition-all duration-300',
                'hover:shadow-lg hover:brightness-110',
                'active:brightness-95',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-glow'
              )}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>登录中...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>登 录</span>
                </>
              )}
            </button>

            <div className="pt-4 border-t border-white/10">
              <p className="text-center text-xs text-white/40">
                测试账号: <span className="text-white/60 font-mono">admin</span> /{' '}
                <span className="text-white/60 font-mono">123456</span>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
