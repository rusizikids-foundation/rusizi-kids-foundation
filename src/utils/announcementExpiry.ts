import { useEffect, useState } from 'react';
import type { Announcement } from '../types';

export const HOMELAND_ANNOUNCEMENT_ID = 'ann-homeland-experience-2026';
export const HOMELAND_EVENT_DATE_CAT = '2026-12-26T00:00:00+02:00';
export const HOMELAND_EXPIRES_AT = '2026-12-27T00:00:00+02:00';

/**
 * Returns true if the announcement has an `expiresAt` timestamp and `now`
 * is at or past that exact instant.
 */
export function isAnnouncementExpired(
  announcement: Pick<Announcement, 'expiresAt'>,
  now: Date = new Date()
): boolean {
  if (!announcement.expiresAt) return false;
  const expiresMs = Date.parse(announcement.expiresAt);
  if (Number.isNaN(expiresMs)) return false;
  return now.getTime() >= expiresMs;
}

/**
 * Returns true if an announcement should be visibly rendered on public pages.
 */
export function isAnnouncementActive(
  announcement: Pick<Announcement, 'published' | 'expiresAt'>,
  now: Date = new Date()
): boolean {
  return announcement.published !== false && !isAnnouncementExpired(announcement, now);
}

/**
 * Formats an ISO expiration timestamp cleanly in Kigali Time (CAT / Africa/Kigali).
 */
export function formatExpiryLabelCAT(expiresAt?: string): string {
  if (!expiresAt) return '';
  const parsed = new Date(expiresAt);
  if (Number.isNaN(parsed.getTime())) return expiresAt;
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Kigali',
  }).format(parsed);
  return `${formatted} CAT`;
}

/**
 * Returns a human-friendly countdown label for the December 26, 2026 Homeland Experience event.
 */
export function getEventCountdownLabel(
  eventStartIso: string = HOMELAND_EVENT_DATE_CAT,
  expiresAtIso: string = HOMELAND_EXPIRES_AT,
  now: Date = new Date()
): string {
  const nowMs = now.getTime();
  const startMs = Date.parse(eventStartIso);
  const endMs = Date.parse(expiresAtIso);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || nowMs >= endMs) {
    return '';
  }

  if (nowMs >= startMs) {
    const hoursLeft = Math.max(1, Math.ceil((endMs - nowMs) / (1000 * 60 * 60)));
    return `Happening Today! • ${hoursLeft}h left`;
  }

  const diffMs = startMs - nowMs;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) {
    return `${days} ${days === 1 ? 'Day' : 'Days'}, ${hours}h to Go`;
  }
  const minutes = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  return hours > 0 ? `${hours}h ${minutes}m to Go` : `${minutes}m to Go`;
}

/**
 * Keeps components reactive to upcoming announcement expiration timestamps
 * without requiring a manual page reload.
 */
export function useAnnouncementClock(announcements: Pick<Announcement, 'expiresAt'>[]): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  const expirySignature = announcements
    .map((a) => a.expiresAt || '')
    .filter(Boolean)
    .join('|');

  useEffect(() => {
    const tick = () => setNow(new Date());

    // Refresh once per minute so countdowns and expiry stay accurate.
    const intervalId = window.setInterval(tick, 60_000);

    // Also schedule an exact timeout for the soonest upcoming expiration within 7 days.
    const currentMs = Date.now();
    const maxTimeoutMs = 7 * 24 * 60 * 60 * 1000;
    const upcomingDeltas = expirySignature
      .split('|')
      .filter(Boolean)
      .map((ts) => Date.parse(ts) - currentMs)
      .filter((delta) => Number.isFinite(delta) && delta > 0 && delta <= maxTimeoutMs);

    let timeoutId: number | undefined;
    if (upcomingDeltas.length > 0) {
      const soonestMs = Math.min(...upcomingDeltas);
      timeoutId = window.setTimeout(tick, soonestMs + 250);
    }

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [expirySignature]);

  return now;
}
