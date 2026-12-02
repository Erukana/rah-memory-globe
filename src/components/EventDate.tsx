const eventDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

function parseEventDate(date?: string) {
  if (!date) return
  const day = new Date(`${date}T00:00:00Z`)
  if (!Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === date) return day
}

export function EventDate({ date, endDate }: { date?: string; endDate?: string }) {
  const day = parseEventDate(date)
  if (!day) return null
  const end = parseEventDate(endDate)
  if (end && end.getTime() > day.getTime()) {
    return <span className="event-date">{eventDateFormat.formatRange(day, end)}</span>
  }
  return <time className="event-date" dateTime={date}>{eventDateFormat.format(day)}</time>
}
