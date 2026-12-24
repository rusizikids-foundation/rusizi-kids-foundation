import React from 'react';
import { Trophy, Flame, Calendar, ArrowRight, Edit3, HeartHandshake, Clock } from 'lucide-react';
import type { Announcement } from '../types';
import { useData } from '../context/DataContext';
import { FALLBACK_PHOTO_URL, handleImageError } from '../utils/imageFallback';
import { isHolidayThemeActive } from '../utils/holidayTheme';
import { formatReadableDate } from './ExamSuccessBanner';
import {
  HOMELAND_ANNOUNCEMENT_ID,
  HOMELAND_EVENT_DATE_CAT,
  HOMELAND_EXPIRES_AT,
  getEventCountdownLabel,
  isAnnouncementActive,
  useAnnouncementClock,
} from '../utils/announcementExpiry';

interface HomelandCompetitionBannerProps {
  onSelectAnnouncement?: (announcement: Announcement) => void;
  variant?: 'home' | 'news';
}

export const HomelandCompetitionBanner: React.FC<HomelandCompetitionBannerProps> = ({
  onSelectAnnouncement,
  variant = 'home',
}) => {
  const { announcements, setActivePage, isAdminAuthenticated, openAdminTab, settings } = useData();
  const now = useAnnouncementClock(announcements);

  const eventPost = announcements.find(
    (a) =>
      a.id === HOMELAND_ANNOUNCEMENT_ID &&
      a.featuredBanner !== false &&
      isAnnouncementActive(a, now)
  );

  if (!eventPost) {
    return null;
  }

  const holidayActive = isHolidayThemeActive(settings.holidayThemeMode);
  const badgeLabel = eventPost.badge || 'Upcoming Competition • December 26, 2026';
  const eventDateLabel = formatReadableDate(eventPost.eventDate || '2026-12-26');
  const countdownLabel = getEventCountdownLabel(
    eventPost.eventDate ? `${eventPost.eventDate}T00:00:00+02:00` : HOMELAND_EVENT_DATE_CAT,
    eventPost.expiresAt || HOMELAND_EXPIRES_AT,
    now
  );

  return (
    <article
      aria-labelledby={`homeland-banner-heading-${variant}`}
      className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#2B120C] via-[#1D120D] to-[#261409] text-[#F9F5F0] border-2 border-[#F2C14E]/80 shadow-[0_24px_65px_-16px_rgba(242,193,78,0.38)]"
    >
      {/* High-Visibility Crimson-Gold Trim */}
      <div
        aria-hidden="true"
        className={`h-2 w-full ${
          holidayActive
            ? 'bg-gradient-to-r from-[#DC2626] via-[#F2C14E] to-[#16A34A]'
            : 'bg-gradient-to-r from-[#B91C1C] via-[#F2C14E] to-[#EA580C]'
        }`}
      />

      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F2C14E]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-[#EA580C]/15 blur-3xl"
      />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Stage Poster Showcase (Full Uncropped Poster) */}
        <div className="lg:col-span-5 relative flex items-center justify-center bg-[#0B0604] p-3 sm:p-4 lg:p-5 border-b lg:border-b-0 lg:border-r border-[#F2C14E]/35">
          <img
            src={eventPost.image || '/assets/aistudio/image_48202fa9.png'}
            alt={eventPost.title}
            width={1080}
            height={1350}
            loading="eager"
            decoding="async"
            className="w-full h-auto max-h-[540px] object-contain rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
            referrerPolicy="no-referrer"
            onError={(e) => handleImageError(e, FALLBACK_PHOTO_URL)}
          />
        </div>

        {/* High-Visibility Bilingual Competition Details */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#B91C1C]/90 border border-[#F2C14E]/75 text-[#F9F5F0] text-[10px] font-extrabold uppercase tracking-[0.12em]">
                  <Flame className="w-3.5 h-3.5 text-[#F2C14E] shrink-0" aria-hidden="true" />
                  <span>Big Stage Alert</span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-gradient-to-r from-[#D9A62E]/25 to-[#EA580C]/25 border border-[#F2C14E]/70 text-[#F2C14E] text-[11px] font-extrabold uppercase tracking-[0.12em]">
                  <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{badgeLabel}</span>
                </span>

                <time
                  dateTime={eventPost.eventDate || '2026-12-26'}
                  className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold text-[#F9F5F0]/90"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#F2C14E]" aria-hidden="true" />
                  <span>{eventDateLabel}</span>
                </time>

                {countdownLabel && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#120B08]/90 border border-[#F2C14E]/70 text-[11px] font-extrabold text-[#F2C14E] font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#F2C14E] shrink-0" aria-hidden="true" />
                    <span>{countdownLabel}</span>
                  </span>
                )}
              </div>

              {isAdminAuthenticated && (
                <button
                  type="button"
                  onClick={() => openAdminTab('announcements')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#120B08] hover:bg-[#362218] border border-[#F2C14E]/50 text-[#F2C14E] text-xs font-bold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit in CMS</span>
                </button>
              )}
            </div>

            <h2
              id={`homeland-banner-heading-${variant}`}
              className="font-display text-2xl sm:text-3xl font-extrabold text-[#F9F5F0] leading-tight tracking-tight"
            >
              {eventPost.title}
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#EFE5D8] leading-relaxed whitespace-pre-line">
              {eventPost.description}
            </p>

            {eventPost.kinyarwandaMessage && (
              <div className="p-4 rounded-xl bg-[#120B08]/80 border-l-4 border-[#F2C14E] border-y border-r border-[#F2C14E]/35 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#F2C14E] block">
                  Ubutumwa mu Kinyarwanda · Kinyarwanda
                </span>
                <p className="font-sans text-xs sm:text-sm font-medium text-[#F9F5F0] leading-relaxed whitespace-pre-line">
                  {eventPost.kinyarwandaMessage}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#F2C14E]/30 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#E2D6C8] tracking-wide">
              Homeland Experience · Dec 26, 2026 · From Rusizi to the World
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 text-[#120B08] text-xs font-extrabold uppercase tracking-wider shadow-[0_0_24px_rgba(242,193,78,0.35)] transition-all"
                >
                  <span>View Event Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                onSelectAnnouncement && (
                  <button
                    type="button"
                    onClick={() => onSelectAnnouncement(eventPost)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 text-[#120B08] text-xs font-extrabold uppercase tracking-wider shadow-[0_0_24px_rgba(242,193,78,0.35)] transition-all"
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
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#F2C14E]/60 bg-[#120B08]/75 hover:bg-[#362218] text-[#F2C14E] text-xs font-bold transition-colors"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Support Our Youth</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
