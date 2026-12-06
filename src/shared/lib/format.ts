const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const relativeFormat = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });
const millisecondsPerDay = 86_400_000;

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}
export function daysUntil(date: string, today = new Date()): number {
  return (Date.parse(date) - Date.parse(toIsoDate(today))) / millisecondsPerDay;
}
export function formatDueIn(date: string, today = new Date()): string {
  return relativeFormat.format(daysUntil(date, today), "day");
}
export function addDays(date: Date, count: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + count);
  return result;
}
export function toIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

