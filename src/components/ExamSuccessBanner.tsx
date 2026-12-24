import React from 'react';
import { GraduationCap, ArrowRight, Edit3, HeartHandshake, Calendar, Sparkles } from 'lucide-react';
import { Announcement } from '../types';
import { useData } from '../context/DataContext';
import { FALLBACK_PHOTO_URL, handleImageError } from '../utils/imageFallback';
import { isHolidayThemeActive } from '../utils/holidayTheme';
import {
  HOMELAND_ANNOUNCEMENT_ID,
  isAnnouncementActive,
  useAnnouncementClock,
} from '../utils/announcementExpiry';

interface ExamSuccessBannerProps {
  onSelectAnnouncement?: (announcement: Announcement) => void;
  variant?: 'home' | 'news';
}

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return 'December 18, 2026';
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
  const { announcements, setActivePage, isAdminAuthenticated, openAdminTab, settings } = useData();
  const now = useAnnouncementClock(announcements);

  const publishedBanners = announcements.filter(
    (a) =>
      a.id !== HOMELAND_ANNOUNCEMENT_ID &&
      a.featuredBanner &&
      isAnnouncementActive(a, now)
  );
  const featuredPost =
    publishedBanners.find((a) => a.id === 'ann-exam-results-ny2027') || publishedBanners[0];

  if (!featuredPost) {
    return null;
  }

  const holidayActive = isHolidayThemeActive(settings.holidayThemeMode);
  const formattedDate = formatReadableDate(featuredPost.publicationDate);
  const badgeLabel = featuredPost.badge || featuredPost.category;

  return (
    <article
      aria-labelledby={`exam-banner-heading-${variant}`}
      className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1D120D] via-[#281912] to-[#1D120D] text-[#F9F5F0] border border-[#D9A62E]/55 shadow-[0_24px_60px_-18px_rgba(217,166,46,0.28)]"
    >
      {/* Festive Top Accent Trim */}
      <div
        aria-hidden="true"
        className={`h-1.5 w-full ${
          holidayActive
            ? 'bg-gradient-to-r from-[#DC2626] via-[#F2C14E] to-[#15803D]'
            : 'bg-gradient-to-r from-[#B8861B] via-[#F2C14E] to-[#D9A62E]'
        }`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Photo Showcase */}
        <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full bg-[#120B08] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#D9A62E]/25">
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
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#120B08]/70 via-transparent to-[#120B08]/20 pointer-events-none lg:bg-gradient-to-r lg:from-transparent lg:to-[#1D120D]/30"
          />

          {holidayActive && (
            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#120B08]/85 backdrop-blur-sm border border-[#F2C14E]/60 text-[11px] font-bold text-[#F2C14E] shadow-md pointer-events-none">
              <Sparkles className="w-3.5 h-3.5 text-[#F2C14E]" aria-hidden="true" />
              <span>Season of Celebration</span>
            </div>
          )}
        </div>

        {/* Editorial Celebratory Copy */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md border text-[11px] font-extrabold uppercase tracking-[0.12em] ${
                    holidayActive
                      ? 'bg-[#B91C1C]/25 border-[#F2C14E]/55 text-[#F2C14E]'
                      : 'bg-[#D9A62E]/15 border-[#D9A62E]/45 text-[#F2C14E]'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{badgeLabel}</span>
                </span>

                <time
                  dateTime={featuredPost.publicationDate}
                  className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-[#D6C7B8]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#D9A62E]" aria-hidden="true" />
                  <span>{formattedDate}</span>
                </time>
              </div>

              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={() => openAdminTab('announcements')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#120B08] hover:bg-[#362218] border border-[#D9A62E]/45 text-[#F2C14E] text-xs font-bold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit in CMS</span>
                </button>
              )}
            </div>

            <h2
              id={`exam-banner-heading-${variant}`}
              className="font-display text-2xl sm:text-3xl font-bold text-[#F9F5F0] leading-tight tracking-tight"
            >
              {featuredPost.title}
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#E2D6C8] leading-relaxed whitespace-pre-line">
              {featuredPost.description}
            </p>

            {featuredPost.kinyarwandaMessage && (
              <div className="p-4 rounded-xl bg-[#120B08]/75 border-l-4 border-[#F2C14E] border-y border-r border-[#D9A62E]/25 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#F2C14E] block">
                  Ubutumwa mu Kinyarwanda · Kinyarwanda
                </span>
                <p className="font-sans text-xs sm:text-sm font-medium text-[#F9F5F0] leading-relaxed whitespace-pre-line">
                  {featuredPost.kinyarwandaMessage}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#D9A62E]/25 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#D6C7B8] tracking-wide">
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 text-[#120B08] text-xs font-extrabold uppercase tracking-wider shadow-[0_0_20px_rgba(217,166,46,0.28)] transition-all"
                >
                  <span>View News &amp; Events</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                onSelectAnnouncement && (
                  <button
                    type="button"
                    onClick={() => onSelectAnnouncement(featuredPost)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 text-[#120B08] text-xs font-extrabold uppercase tracking-wider shadow-[0_0_20px_rgba(217,166,46,0.28)] transition-all"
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
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9A62E]/55 bg-[#120B08]/70 hover:bg-[#362218] text-[#F2C14E] text-xs font-bold transition-colors"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Support Education</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
