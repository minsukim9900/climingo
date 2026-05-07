import { disassemble, getChoseong } from "es-hangul";

const choseongOnlyRegex = /^[ㄱ-ㅎ]+$/;

function normalizeSearchText(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

export function matchKoreanSearch(target: string, query: string) {
  const normalizedTarget = normalizeSearchText(target);
  const normalizedQuery = normalizeSearchText(query);

  if (normalizedQuery.length === 0) {
    return true;
  }

  if (normalizedTarget.includes(normalizedQuery)) {
    return true;
  }

  if (disassemble(normalizedTarget).includes(disassemble(normalizedQuery))) {
    return true;
  }

  return (
    choseongOnlyRegex.test(normalizedQuery) &&
    getChoseong(normalizedTarget).includes(normalizedQuery)
  );
}
