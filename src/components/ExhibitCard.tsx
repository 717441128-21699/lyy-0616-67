import { UserRound, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Exhibit } from '@/store';

interface ExhibitCardProps {
  exhibit: Exhibit;
  onClick?: () => void;
  className?: string;
  showValuation?: boolean;
}

export default function ExhibitCard({
  exhibit,
  onClick,
  className,
  showValuation = true,
}: ExhibitCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative bg-ivory-50 overflow-hidden cursor-pointer transition-all duration-500',
        'hover:shadow-art-hover',
        onClick && 'hover:-translate-y-0.5',
        className
      )}
    >
      <div className="aspect-[4/5] overflow-hidden relative bg-ivory-200">
        {exhibit.image ? (
          <img
            src={exhibit.image}
            alt={exhibit.name}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ivory-200 to-ivory-300">
            <Eye className="w-10 h-10 text-ink-400" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-ink-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="absolute bottom-3 left-3 right-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <div className="flex items-center gap-2 text-[11px] text-ivory-50/90">
            <Eye className="w-3 h-3 text-gold-400" />
            <span>点击查看导览详情</span>
          </div>
        </div>

        {showValuation && exhibit.valuation && (
          <div className="absolute top-3 right-3 bg-ink-900/70 backdrop-blur-sm px-2.5 py-1 text-[10px] font-mono text-gold-300 border border-gold-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            估值 {exhibit.valuation}
          </div>
        )}
      </div>

      <div className="p-4 border-t-0 border border-ink-900/5 transition-all duration-300 group-hover:border-gold-500/30">
        <div className="w-8 h-px bg-gold-500/40 mb-3 transition-all duration-500 group-hover:w-16 group-hover:bg-gold-500" />

        <h4 className="exhibit-label mb-1.5 line-clamp-1 group-hover:text-gold-700 transition-colors">
          {exhibit.name}
        </h4>

        <div className="flex items-center gap-1.5 text-xs text-ink-600">
          <UserRound className="w-3 h-3 text-gold-500 shrink-0" />
          <span className="line-clamp-1">{exhibit.artist}</span>
          {exhibit.year && (
            <>
              <span className="text-ink-400">·</span>
              <span className="font-mono text-ink-500">{exhibit.year}</span>
            </>
          )}
        </div>

        {exhibit.material && (
          <p className="mt-2 text-[11px] text-ink-500 line-clamp-1">
            {exhibit.material}
          </p>
        )}
      </div>
    </div>
  );
}
