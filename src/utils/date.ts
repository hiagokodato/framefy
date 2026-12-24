export function parseLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00`)
}

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function getToday(): string {
  return toIsoDate(new Date())
}

export function getTomorrow(): string {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toIsoDate(date)
}
