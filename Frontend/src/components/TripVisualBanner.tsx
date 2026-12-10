import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { formatDateRange, getTerrainFallbackImage } from '../utils/travelCatalog';

interface StudioHeroBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}

export function StudioHeroBanner({ eyebrow, title, subtitle, action }: StudioHeroBannerProps) {
  return (
    <div className="relative rounded-3xl overflow-hidden bg-[#0F3D3E] text-white p-7 sm:p-9 mb-8 shadow-lg shadow-[#0F3D3E]/15">
      <img
        src="/images/banner-himalayas.png"
        alt="Indian Himalayan peaks and alpine lake at sunrise"
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
      />
      <div className="absolute inset-0 bg-linear-to-r from-[#0F3D3E] via-[#0F3D3E]/85 to-[#0F3D3E]/40 pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
            {eyebrow}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 tracking-tight">{title}</h1>
          <p className="text-sm sm:text-base text-white/80 mt-1.5 max-w-2xl">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}

interface TripCoverThumbnailProps {
  title: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  imageUrl?: string;
}

export function TripCoverThumbnail({
  title,
  startDate,
  endDate,
  status,
  imageUrl,
}: TripCoverThumbnailProps) {
  const resolvedImg = imageUrl && imageUrl.trim() ? imageUrl : getTerrainFallbackImage(title);

  const badgeTone =
    status === 'COMPLETED'
      ? 'bg-emerald-500/90 text-white'
      : status === 'CANCELLED'
      ? 'bg-rose-500/90 text-white'
      : 'bg-[#F59E0B] text-[#0F3D3E]';

  return (
    <div className="relative h-40 w-full rounded-2xl overflow-hidden mb-4 bg-[#0F3D3E]">
      <img
        src={resolvedImg}
        alt={title}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = '/images/hero-sahyadri.png';
        }}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-linear-to-t from-[#082425]/85 via-[#082425]/20 to-transparent" />

      {status && (
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${badgeTone}`}
        >
          {status}
        </span>
      )}

      <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
        <p className="font-bold text-base leading-tight truncate flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#F59E0B] shrink-0" />
          <span className="truncate">{title}</span>
        </p>
        {startDate && endDate && (
          <p className="text-xs text-white/85 mt-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
            {formatDateRange(startDate, endDate)}
          </p>
        )}
      </div>
    </div>
  );
}