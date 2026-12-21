export function getCurrentSessionYear(date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  if (month >= 4) {
    return `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
  }
  return `${year - 1}-${String(year % 100).padStart(2, "0")}`;
}

export function getSessionYearOptions(count = 6, date = new Date()): string[] {
  const current = getCurrentSessionYear(date);
  const startYear = Number(current.split("-")[0]) || date.getFullYear();
  const list: string[] = [];
  for (let i = 0; i < count; i++) {
    const y = startYear + i;
    list.push(`${y}-${String((y + 1) % 100).padStart(2, "0")}`);
  }
  return list;
}

export function generateRegistrationNumber(
  sessionYear: string,
  existingCount = 0,
  prefix = "DG"
): string {
  const cleanSession = (sessionYear || getCurrentSessionYear()).replace(/[^0-9-]/g, "");
  const seq = String(Math.max(1, existingCount + 1)).padStart(4, "0");
  return `${prefix}-${cleanSession}-${seq}`;
}

export function getLocalDateTimeValue(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
