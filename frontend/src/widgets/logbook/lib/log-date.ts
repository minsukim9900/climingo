function getFallbackLogDate() {
  return new Date();
}

function parseValidDate(dateParam?: string) {
  if (!dateParam) {
    return null;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateParam);

  if (!match) {
    return null;
  }

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(year, month - 1, day);
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isValidDate ? date : null;
}

export function formatDateParam(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getDateParam(month: Date, day: number) {
  return formatDateParam(new Date(month.getFullYear(), month.getMonth(), day));
}

export function parseDateParamOrToday(dateParam?: string) {
  return parseValidDate(dateParam) ?? getFallbackLogDate();
}

export function parseDateParamOrNull(dateParam?: string) {
  return parseValidDate(dateParam);
}

export function getDateQuery(date: Date) {
  return {
    day: date.getDate(),
    month: date.getMonth() + 1,
    year: date.getFullYear(),
  };
}

export function formatKoreanDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function formatLogbookDateTitle(date: Date) {
  return `${date.getFullYear()} ${date.getMonth() + 1} ${date.getDate()} 일자`;
}
