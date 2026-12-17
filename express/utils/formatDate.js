'use strict';

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Phnom_Penh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

/**
 * Formats a date as "YYYY-MM-DD hh:mm:ss AM/PM" in Phnom Penh time.
 * Returns null for empty or invalid input.
 */
const formatPhnomPenh = (raw) => {
  if (!raw) return null;

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((p) => [p.type, p.value])
  );

  // en-CA may return "a.m." / "p.m." depending on the Node/ICU version
  const period = parts.dayPeriod.replace(/\./g, '').toUpperCase();

  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} ${period}`;
};

module.exports = { formatPhnomPenh };