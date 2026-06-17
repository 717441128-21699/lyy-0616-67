import {
  ImageOff,
  Ticket,
  Search,
  Calendar,
  BarChart3,
  ClipboardList,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

export type EmptyStateType =
  | 'exhibitions'
  | 'exhibits'
  | 'tickets'
  | 'orders'
  | 'search'
  | 'calendar'
  | 'data'
  | 'surveys'
  | 'custom';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  secondaryLabel?: string;
  onSecondary?: () => void;
  className?: string;
}

const TYPE_CONFIG: Record<
  Exclude<EmptyStateType, 'custom'>,
  {
    icon: React.ReactNode;
    title: string;
    description: string;
    defaultAction?: { label: string; href?: string };
  }
> = {
  exhibitions: {
    icon: <ImageOff className="w-12 h-12" />,
    title: '暂无展览',
    description: '当前还没有可用的展览，请稍后再来查看或关注我们的更新。',
    defaultAction: { label: '返回首页', href: '/' },
  },
  exhibits: {
    icon: <ImageOff className="w-12 h-12" />,
    title: '暂无展品',
    description: '该展览暂时还没有添加展品，正在精心筹备中。',
  },
  tickets: {
    icon: <Ticket className="w-12 h-12" />,
    title: '还没有购票',
    description: '浏览精彩展览，挑选心仪的场次预约参观吧。',
    defaultAction: { label: '去看展览', href: '/exhibitions' },
  },
  orders: {
    icon: <ClipboardList className="w-12 h-12" />,
    title: '暂无订单记录',
    description: '您还没有创建任何订单，开始探索展览吧。',
    defaultAction: { label: '浏览展览', href: '/exhibitions' },
  },
  search: {
    icon: <Search className="w-12 h-12" />,
    title: '未找到相关结果',
    description: '尝试使用不同的关键词搜索，或浏览全部展览。',
    defaultAction: { label: '查看全部展览' },
  },
  calendar: {
    icon: <Calendar className="w-12 h-12" />,
    title: '该日期无场次',
    description: '请选择其他参观日期，或稍后再试。',
  },
  data: {
    icon: <BarChart3 className="w-12 h-12" />,
    title: '暂无统计数据',
    description: '还没有足够的数据生成统计报表，请稍后再查看。',
  },
  surveys: {
    icon: <ClipboardList className="w-12 h-12" />,
    title: '暂无问卷',
    description: '该展览还没有配置问卷反馈。',
  },
};

export default function EmptyState({
  type = 'custom',
  title,
  description,
  icon,
  actionLabel,
  actionHref,
  onAction,
  actionIcon,
  secondaryLabel,
  onSecondary,
  className,
}: EmptyStateProps) {
  const config = type !== 'custom' ? TYPE_CONFIG[type] : null;

  const finalIcon = icon ?? config?.icon ?? <ImageOff className="w-12 h-12" />;
  const finalTitle = title ?? config?.title ?? '暂无内容';
  const finalDescription =
    description ?? config?.description ?? '这里什么都没有，敬请期待。';

  const finalActionLabel = actionLabel ?? config?.defaultAction?.label;
  const finalActionHref = actionHref ?? config?.defaultAction?.href;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 md:py-20 px-6 text-center animate-fade-in',
        className
      )}
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gold-500/10 blur-2xl rounded-full scale-150" />
        <div
          className={cn(
            'relative w-20 h-20 md:w-24 md:h-24 border flex items-center justify-center text-ink-400',
            'bg-ivory-50 border-ink-900/10'
          )}
        >
          {finalIcon}
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-gold-500/40" />
        <div className="absolute -bottom-1 -left-1 w-3 h-3 border border-gold-500/40" />
      </div>

      <h3 className="font-serif text-xl md:text-2xl font-semibold text-ink-900 mb-3">
        {finalTitle}
      </h3>

      <p className="text-sm md:text-base text-ink-600 max-w-md leading-relaxed mb-8">
        {finalDescription}
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        {finalActionLabel && (finalActionHref || onAction) && (
          <>
            {finalActionHref ? (
              <Link to={finalActionHref} className="btn-gold text-sm">
                {actionIcon ?? <Plus className="w-4 h-4" />}
                {finalActionLabel}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onAction}
                className="btn-gold text-sm"
              >
                {actionIcon ?? <Plus className="w-4 h-4" />}
                {finalActionLabel}
              </button>
            )}
          </>
        )}

        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="btn-outline text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
