import { parseClassTime } from '@/lib/classTime'
import type { CSSProperties } from 'react'

export interface TimetableItem {
  _id: string
  day: string
  time: string
  subject: string
  room: string
}

const HOUR_REM = 3.5
const DEFAULT_MINUTES = 60

/**
 * Places a day's classes. Those that overlap share the width of the column; the
 * rest keep all of it.
 */
function layOut(items: TimetableItem[]) {
  const entries = items
    .flatMap((item) => {
      const time = parseClassTime(item.time)
      return time ? [{ item, start: time.start, end: time.end ?? time.start + DEFAULT_MINUTES }] : []
    })
    .sort((a, b) => a.start - b.start)

  const placed: ((typeof entries)[number] & { lane: number; group: { lanes: number } })[] = []
  let group = { lanes: 0 }
  let laneEnds: number[] = []
  for (const entry of entries) {
    // Nothing is still running, so a new group starts here.
    if (laneEnds.every((end) => end <= entry.start)) {
      group = { lanes: 0 }
      laneEnds = []
    }
    const free = laneEnds.findIndex((end) => end <= entry.start)
    const lane = free === -1 ? laneEnds.length : free
    laneEnds[lane] = entry.end
    group.lanes = laneEnds.length
    placed.push({ ...entry, lane, group })
  }
  return placed
}

export default function Timetable({
  items,
  days,
  today,
  styleOf,
  onSelect,
  animate = false,
}: {
  items: TimetableItem[]
  days: string[]
  today?: string
  /** The colour of a subject. */
  styleOf: (subject: string) => CSSProperties
  onSelect?: (id: string) => void
  /** Drops the classes into place, one after another. */
  animate?: boolean
}) {
  const times = items.flatMap((item) => parseClassTime(item.time) ?? [])
  const first = Math.min(8, ...times.map((time) => Math.floor(time.start / 60)))
  const last = Math.max(17, ...times.map((time) => Math.ceil((time.end ?? time.start + DEFAULT_MINUTES) / 60)))
  const hours = Array.from({ length: last - first }, (_, index) => first + index)
  const offset = (minutes: number) => `${((minutes - first * 60) / 60) * HOUR_REM}rem`
  let order = 0

  return (
    <div className="grid" style={{ gridTemplateColumns: `3.25rem repeat(${days.length}, minmax(0, 1fr))` }}>
      <div />
      {days.map((day) => (
        <div key={day} className={`truncate border-l border-line px-2 pb-3 pt-1 text-[0.9375rem] font-semibold ${day === today ? 'text-brand' : ''}`}>
          {day}
          {day === today && <span className="font-normal"> (today)</span>}
        </div>
      ))}

      <div aria-hidden className="relative" style={{ height: `${hours.length * HOUR_REM}rem` }}>
        {hours.map((hour, index) => (
          <span key={hour} className="absolute right-2 -translate-y-1/2 text-sm tabular-nums text-muted" style={{ top: `${index * HOUR_REM}rem` }}>
            {index === 0 ? '' : `${hour % 12 || 12} ${hour < 12 ? 'am' : 'pm'}`}
          </span>
        ))}
      </div>
      {days.map((day) => {
        const placed = layOut(items.filter((item) => item.day === day))
        return (
          <div
            key={day}
            className="relative border-l border-t border-line"
            style={{
              backgroundImage: 'linear-gradient(to bottom, rgb(var(--line)) 1px, transparent 1px)',
              backgroundSize: `100% ${HOUR_REM}rem`,
            }}
          >
            {placed.map(({ item, start, end, lane, group: { lanes } }) => {
              const style = {
                ...styleOf(item.subject),
                top: offset(start),
                height: `calc(${((end - start) / 60) * HOUR_REM}rem - 2px)`,
                left: `calc(${(lane / lanes) * 100}% + 2px)`,
                width: `calc(${100 / lanes}% - 4px)`,
                ...(animate ? { animationDelay: `${150 + order++ * 70}ms` } : {}),
              }
              const className = `subject-fill absolute flex flex-col items-start overflow-hidden rounded-md px-2 py-1.5 text-left leading-tight ${animate ? 'animate-place-in' : ''}`
              const content = (
                <>
                  <span className="block max-w-full break-words text-sm font-semibold">{item.subject}</span>
                  <span className="mt-0.5 block text-[0.8125rem]">{item.room}</span>
                </>
              )
              return onSelect ? (
                <button
                  key={item._id}
                  onClick={() => onSelect(item._id)}
                  aria-label={`Edit ${item.subject}, ${item.day} ${item.time}`}
                  className={`${className} transition-shadow hover:ring-2 hover:ring-brand`}
                  style={style}
                >
                  {content}
                </button>
              ) : (
                <div key={item._id} className={className} style={style}>{content}</div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
