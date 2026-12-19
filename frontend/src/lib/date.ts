// Dates are stored without a time, so format them in UTC to keep the day.
const day = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
const shortMonth = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });

/** "2024", or "2016 a 2019" for a period. */
export function formatYear(isoDate: string) {
  return isoDate.split("/").map((date) => date.slice(0, 4)).join(" a ");
}

/** "13 de março de 2024", or "março de 2024" when the day is not known. */
export function formatDate(isoDate: string) {
  if (isoDate.includes("/")) return formatYear(isoDate);
  return (isoDate.length > 7 ? day : month).format(new Date(isoDate));
}

/** "mar 2024" */
export function formatMonth(isoDate: string) {
  if (isoDate.includes("/")) return formatYear(isoDate);
  return `${shortMonth.format(new Date(isoDate)).replace(".", "")} ${isoDate.slice(0, 4)}`;
}
