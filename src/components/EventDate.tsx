const eventDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function EventDate({ date }: { date?: string }) {
  if (!date) return null
  const day = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) return null

  return <time className="event-date" dateTime={date}>{eventDateFormat.format(day)}</time>
}
