import React from 'react';
import { useData } from '../context/DataContext';
import { isHolidayThemeActive } from '../utils/holidayTheme';

const FLAKE_INDICES = Array.from({ length: 22 }, (_, i) => i);

export const HolidaySnowfall: React.FC = () => {
  const { settings } = useData();
  const active = isHolidayThemeActive(settings.holidayThemeMode);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none"
      aria-hidden="true"
    >
      {FLAKE_INDICES.map((idx) => (
        <span
          key={idx}
          className={`holiday-flake animate-holiday-snow ${
            idx >= 12 ? 'hidden sm:block' : ''
          }`}
        />
      ))}
    </div>
  );
};
