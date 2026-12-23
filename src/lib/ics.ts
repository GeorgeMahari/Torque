const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')

/** RFC 5545 limits lines to 75 bytes; longer ones continue after a line break and a space. */
function fold(line: string) {
  const encoder = new TextEncoder()
  const out: string[] = []
  let current = ''
  let size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    if (size + bytes > 74) {
      out.push(current)
      current = ' '
      size = 1
    }
    current += char
    size += bytes
  }
  return [...out, current].join('\r\n')
}

export function calendarFile(event: {
  id: string; start: Date; end: Date; title: string; description: string; location: string; created: Date
}): string {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TORQUE demo//EN', 'BEGIN:VEVENT',
    `UID:${event.id}@example.com`, `DTSTAMP:${stamp(event.created)}`,
    `DTSTART:${stamp(event.start)}`, `DTEND:${stamp(event.end)}`,
    `SUMMARY:${escape(event.title)}`, `DESCRIPTION:${escape(event.description)}`, `LOCATION:${escape(event.location)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}
