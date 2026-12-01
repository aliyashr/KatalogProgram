import { formatDateId, todayInJakarta, type IsoDate } from '../../lib/date';
import { isReached, type TimelineItem } from '../../lib/timeline';

interface ProgramTimelineProps {
  items: TimelineItem[];
  /** Untuk test; default hari ini di zona Asia/Jakarta. */
  today?: IsoDate;
}

/**
 * Linimasa vertikal: titik terisi untuk tahapan yang tanggalnya sudah tercapai,
 * titik kosong untuk yang akan datang. Tidak dirender bila tidak ada tahapan.
 */
export function ProgramTimeline({ items, today = todayInJakarta() }: ProgramTimelineProps) {
  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-base font-bold text-navy-900 sm:text-lg">Timeline</h2>
      <ol className="mt-3">
        {items.map((item, i) => {
          const reached = isReached(item, today);
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.date}-${item.label}`} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute left-[6px] top-4 h-full w-0.5 bg-neutral-300"
                />
              )}
              <span
                aria-hidden="true"
                className={`relative mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-navy-900 ${
                  reached ? 'bg-navy-900' : 'bg-white'
                }`}
              />
              <div>
                <p className="text-sm font-medium text-navy-900 sm:text-base">{item.label}</p>
                <p className="text-xs text-neutral-500 sm:text-sm">
                  <time dateTime={item.date}>{formatDateId(item.date)}</time>
                  <span className="sr-only">
                    {reached ? ' (sudah berlangsung)' : ' (akan datang)'}
                  </span>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
