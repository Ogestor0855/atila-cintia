import { siteConfig } from '../config/site';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** Gera e baixa um arquivo .ics válido para Apple Calendar / Google Calendar. */
export function downloadWeddingCalendarEvent() {
  const start = new Date(siteConfig.weddingDateISO);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atila & Cintia//Casamento//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:casamento-atila-cintia-2027@convite`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${escapeIcsText(`Casamento de ${siteConfig.coupleNames.groom} & ${siteConfig.coupleNames.bride}`)}`,
    `LOCATION:${escapeIcsText(`${siteConfig.venueName}, ${siteConfig.venueCityState}`)}`,
    `DESCRIPTION:${escapeIcsText(siteConfig.tagline.replace(/"/g, ''))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'casamento-atila-e-cintia.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
