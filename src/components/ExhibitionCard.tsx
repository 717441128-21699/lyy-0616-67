import { Link } from 'react-router-dom';
import { Calendar, MapPin, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Exhibition } from '@/store';

interface ExhibitionCardProps {
  exhibition: Exhibition;
  className?: string;
}

const STATUS_MAP: Record<Exhibition['status'], { label: string; className: string }> = {
  draft: {
    label: '草稿',
    className: 'bg-ink-700 text-ivory-50 border-ink-700',
  },
  published: {
    label: '展览中',
    className: 'bg-status-available/10 text-status-available border-status-available/30',
  },
  ended: {
    label: '已结束',
    className: 'bg-ink-900/10 text-ink-600 border-ink-900/20',
  },
};

export default function ExhibitionCard({
  exhibition,
  className,
}: ExhibitionCardProps) {
  const status = STATUS_MAP[exhibition.status];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <Link
      to={`/exhibition/${exhibition.id}`}
      className={cn(
        'group relative block bg-ivory-50 transition-all duration-500',
        'hover:shadow-art-hover hover:-translate-y-1',
        className
      )}
    >
      <div className="absolute inset-0 border border-ink-900/5 transition-all duration-500 group-hover:border-gold-500/40 pointer-events-none z-20" />
      <div className="absolute inset-3 border border-gold-500/0 transition-all duration-700 group-hover:border-gold-500/20 pointer-events-none z-20" />

      <div className="aspect-[3/4] overflow-hidden relative bg-ivory-200">
        {exhibition.coverImage ? (
          <img
            src={exhibition.coverImage}
            alt={exhibition.title}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ivory-200 to-ivory-300">
            <Eye className="w-12 h-12 text-ink-400" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-ink-900/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div
          className={cn(
            'absolute top-4 left-4 tag z-10',
            status.className
          )}
        >
          {status.label}
        </div>

        {exhibition.virtualTourAvailable && (
          <div className="absolute top-4 right-4 bg-gold-500/90 text-ivory-50 text-[10px] px-2 py-1 font-medium tracking-wider z-10">
            虚拟展厅
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-full group-hover:translate-y-0 transition-transform duration-500 z-10">
          <span className="inline-flex items-center gap-1.5 text-xs text-ivory-100/90 bg-ink-900/50 backdrop-blur-sm px-3 py-1.5 border border-gold-500/30">
            <Eye className="w-3 h-3 text-gold-400" />
            查看详情
          </span>
        </div>
      </div>

      <div className="p-5 md:p-6 relative">
        <div className="absolute left-6 right-6 top-0 h-px bg-gold-500/0 group-hover:bg-gold-500/40 transition-all duration-500" />

        <h3 className="font-serif text-lg md:text-xl font-semibold text-ink-900 leading-snug mb-3 group-hover:text-gold-700 transition-colors duration-300 line-clamp-2">
          {exhibition.title}
        </h3>

        <div className="space-y-2 text-xs text-ink-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-gold-500 shrink-0" />
            <span className="font-mono tracking-wide">
              {formatDate(exhibition.startDate)} — {formatDate(exhibition.endDate)}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-gold-500 shrink-0 mt-0.5" />
            <span className="line-clamp-1">{exhibition.location}</span>
          </div>
        </div>

        {exhibition.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-ink-900/5">
            {exhibition.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 bg-ivory-100 text-ink-600 border border-ink-900/5"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
