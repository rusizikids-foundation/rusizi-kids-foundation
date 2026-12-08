import React from 'react';
import { GraduationCap, ArrowRight, Edit3, HeartHandshake, Calendar } from 'lucide-react';
import { Announcement } from '../types';
import { useData } from '../context/DataContext';
import { FALLBACK_PHOTO_URL, handleImageError } from '../utils/imageFallback';

interface ExamSuccessBannerProps {
  onSelectAnnouncement?: (announcement: Announcement) => void;
  variant?: 'home' | 'news';
}

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return 'December 8, 2026';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const utcDate = new Date(Date.UTC(year, month, day));
    if (!Number.isNaN(utcDate.getTime())) {
      return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(utcDate);
    }
  }
  return dateStr;
}

export const ExamSuccessBanner: React.FC<ExamSuccessBannerProps> = ({
  onSelectAnnouncement,
  variant = 'home',
}) => {
  const { announcements, setActivePage, isAdminAuthenticated, openAdminTab } = useData();

  const publishedBanners = announcements.filter((a) => a.published && a.featuredBanner);
  const featuredPost =
    publishedBanners.find((a) => a.id === 'ann-exam-success-2026') || publishedBanners[0];

  if (!featuredPost) {
    return null;
  }

  const formattedDate = formatReadableDate(featuredPost.publicationDate);

  return (
    <article
      aria-labelledby={`exam-banner-heading-${variant}`}
      className="rounded-2xl overflow-hidden bg-[#F9F5F0] text-[#120B08] border border-[#D6C7B8] shadow-[0_20px_48px_-18px_rgba(0,0,0,0.55)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Photo Showcase */}
        <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full bg-[#281912] overflow-hidden">
          <img
            src={featuredPost.image || '/assets/aistudio/New_Recording_68_2dab5d6c.jpeg'}
            alt={featuredPost.title}
            width={1200}
            height={900}
            loading={variant === 'home' ? 'eager' : 'lazy'}
            decoding="async"
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
            onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120B08]/55 via-transparent to-transparent pointer-events-none lg:bg-gradient-to-r lg:from-transparent lg:to-[#120B08]/10" />
        </div>

        {/* Editorial Celebratory Copy */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-[0.16em] text-[#15803D]">
                  <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{featuredPost.category}</span>
                </span>
                <span className="text-[#A89585]" aria-hidden="true">
                  ·
                </span>
                <time
                  dateTime={featuredPost.publicationDate}
                  className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-[#362218]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#5C4A3D]" aria-hidden="true" />
                  <span>{formattedDate}</span>
                </time>
              </div>

              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={() => openAdminTab('announcements')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#120B08] hover:bg-[#281912] text-[#F9F5F0] text-xs font-bold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit / Toggle in CMS</span>
                </button>
              )}
            </div>

            <h2
              id={`exam-banner-heading-${variant}`}
              className="font-display text-2xl sm:text-3xl font-bold text-[#120B08] leading-tight tracking-tight"
            >
              {featuredPost.title}
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#281912] leading-relaxed whitespace-pre-line">
              {featuredPost.description}
            </p>
          </div>

          <div className="pt-4 border-t border-[#D6C7B8] flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#5C4A3D] tracking-wide">
              Rusizi Kids Foundation (RKF) · Education &amp; Youth Talent
            </span>

            <div className="flex flex-wrap items-center gap-3">
              {variant === 'home' ? (
                <a
                  href="/news"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    setActivePage('news');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#120B08] hover:bg-[#281912] text-[#F9F5F0] text-xs font-bold uppercase tracking-wider shadow-sm transition-colors"
                >
                  <span>View News &amp; Events</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                onSelectAnnouncement && (
                  <button
                    type="button"
                    onClick={() => onSelectAnnouncement(featuredPost)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#120B08] hover:bg-[#281912] text-[#F9F5F0] text-xs font-bold uppercase tracking-wider shadow-sm transition-colors"
                  >
                    <span>Share &amp; View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )
              )}

              <a
                href="/donate"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  setActivePage('donors');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#120B08]/25 bg-white hover:bg-[#ECE4DA] text-[#120B08] text-xs font-bold transition-colors"
              >
                <HeartHandshake className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Support Education</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
