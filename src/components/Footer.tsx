import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Palette,
  Instagram,
  Facebook,
  Twitter,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FooterProps {
  className?: string;
}

export default function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        'mt-20 bg-ink-900 text-ivory-100 border-t border-gold-500/20',
        className
      )}
    >
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 border border-gold-500/60 bg-gold-500/10 flex items-center justify-center">
                <Palette className="w-5 h-5 text-gold-400" />
              </div>
              <span className="font-serif text-xl font-semibold tracking-wide text-ivory-50">
                墨金艺术
              </span>
            </Link>
            <p className="text-sm text-ivory-100/60 leading-relaxed mb-6">
              致力于推动当代艺术发展，
              为艺术爱好者呈现高品质展览与沉浸式参观体验。
            </p>
            <div className="flex items-center gap-3">
              <SocialIcon>
                <Instagram className="w-4 h-4" />
              </SocialIcon>
              <SocialIcon>
                <Facebook className="w-4 h-4" />
              </SocialIcon>
              <SocialIcon>
                <Twitter className="w-4 h-4" />
              </SocialIcon>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-ivory-50 mb-6 pb-3 border-b border-gold-500/20">
              快速导航
            </h4>
            <ul className="space-y-3">
              <FooterLink to="/">首页</FooterLink>
              <FooterLink to="/exhibitions">展览列表</FooterLink>
              <FooterLink to="/my-tickets">我的电子票</FooterLink>
              <FooterLink to="/admin/login">策展后台</FooterLink>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-ivory-50 mb-6 pb-3 border-b border-gold-500/20">
              参观须知
            </h4>
            <ul className="space-y-3 text-sm text-ivory-100/70">
              <li className="flex items-center gap-2">
                <ChevronRight className="w-3 h-3 text-gold-500 shrink-0" />
                周一闭馆，节假日除外
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="w-3 h-3 text-gold-500 shrink-0" />
                1.2m以下儿童免票
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="w-3 h-3 text-gold-500 shrink-0" />
                展厅内禁止使用闪光灯
              </li>
              <li className="flex items-center gap-2">
                <ChevronRight className="w-3 h-3 text-gold-500 shrink-0" />
                贵重物品请自行保管
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-ivory-50 mb-6 pb-3 border-b border-gold-500/20">
              联系方式
            </h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3 text-ivory-100/70">
                <MapPin className="w-4 h-4 text-gold-500 mt-0.5 shrink-0" />
                <span>
                  上海市黄浦区南京西路325号
                  <br />
                  上海美术馆旧址
                </span>
              </li>
              <li className="flex items-center gap-3 text-ivory-100/70">
                <Phone className="w-4 h-4 text-gold-500 shrink-0" />
                <span>021-6327 2829</span>
              </li>
              <li className="flex items-center gap-3 text-ivory-100/70">
                <Mail className="w-4 h-4 text-gold-500 shrink-0" />
                <span>info@mojin-art.cn</span>
              </li>
              <li className="flex items-center gap-3 text-ivory-100/70">
                <Clock className="w-4 h-4 text-gold-500 shrink-0" />
                <span>周二至周日 09:00-17:00</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-ivory-100/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-ivory-100/40">
            © {new Date().getFullYear()} 墨金艺术 Mojin Art Gallery. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-ivory-100/40">
            <a href="#" className="hover:text-gold-500 transition-colors">
              隐私政策
            </a>
            <a href="#" className="hover:text-gold-500 transition-colors">
              使用条款
            </a>
            <a href="#" className="hover:text-gold-500 transition-colors">
              沪ICP备2024000000号
            </a>
          </div>
        </div>
      </div>

      <div className="h-1 bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
    </footer>
  );
}

function SocialIcon({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      className="w-9 h-9 border border-ivory-100/15 flex items-center justify-center text-ivory-100/50 hover:border-gold-500 hover:text-gold-500 hover:-translate-y-0.5 transition-all duration-300"
    >
      {children}
    </a>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="text-sm text-ivory-100/60 hover:text-gold-500 transition-colors inline-flex items-center gap-2 group"
      >
        <ChevronRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-gold-500" />
        {children}
      </Link>
    </li>
  );
}
