import type { GroupedTransaction, Transaction } from "../entities/transaction.ts";

const isSameDay = (date: Date, reference: Date): boolean =>
  date.getFullYear() === reference.getFullYear() &&
  date.getMonth() === reference.getMonth() &&
  date.getDate() === reference.getDate();

const isYesterday = (date: Date, now: Date): boolean => {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return isSameDay(date, yesterday);
};

export const groupTransactionsByDate = (
  source: Transaction[],
  now: Date = new Date(),
): GroupedTransaction[] => {
  const groups = source.reduce<Record<string, Transaction[]>>((acc, transaction) => {
    const date = new Date(transaction.created_at);
    if (Number.isNaN(date.getTime())) return acc;

    const key = isSameDay(date, now)
      ? "today"
      : isYesterday(date, now)
        ? "yesterday"
        : date.toLocaleDateString();
    (acc[key] ||= []).push(transaction);
    return acc;
  }, {});

  return Object.entries(groups)
    .map(([title, value]) => ({ title, value }))
    .sort((a, b) => {
      if (a.title === "today") return -1;
      if (b.title === "today") return 1;

      const timeA =
        a.title === "yesterday" ? now.getTime() - 86400000 : new Date(a.title).getTime();
      const timeB =
        b.title === "yesterday" ? now.getTime() - 86400000 : new Date(b.title).getTime();
      return timeB - timeA;
    });
};
