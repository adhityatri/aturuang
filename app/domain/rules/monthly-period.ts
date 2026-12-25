export interface MonthlyPeriod {
  start: Date;
  end: Date;
}

/**
 * Ambil tanggal mulai periode bulanan dari nilai `budgets.monthly_start`.
 * Nilai bisa berupa angka hari (1-31) atau string tanggal ISO.
 */
export const getMonthlyStartDay = (raw: unknown): number => {
  if (!raw) return 1;

  const asNumber = Number(raw);
  if (Number.isInteger(asNumber) && asNumber >= 1 && asNumber <= 31) return asNumber;

  const asDate = new Date(String(raw));
  return Number.isNaN(asDate.getTime()) ? 1 : asDate.getDate();
};

const getValidDate = (year: number, month: number, day: number, isEnd = false): Date => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const validDay = Math.min(day, daysInMonth);

  if (isEnd) {
    return new Date(year, month, validDay, 23, 59, 59, 999);
  }
  return new Date(year, month, validDay, 0, 0, 0, 0);
};

/**
 * Hitung periode bulanan berjalan yang dimulai pada `startDay`.
 * Jika `startDay` tidak valid, fallback ke bulan kalender berjalan.
 */
export const resolveMonthlyPeriod = (
  startDay: number,
  now: Date = new Date(),
): MonthlyPeriod => {
  if (!Number.isInteger(startDay) || startDay < 1 || startDay > 31) {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
    };
  }

  const currentDay = now.getDate();

  if (currentDay >= startDay) {
    return {
      start: getValidDate(now.getFullYear(), now.getMonth(), startDay),
      end: getValidDate(now.getFullYear(), now.getMonth() + 1, startDay - 1, true),
    };
  }

  return {
    start: getValidDate(now.getFullYear(), now.getMonth() - 1, startDay),
    end: getValidDate(now.getFullYear(), now.getMonth(), startDay - 1, true),
  };
};

/**
 * Geser tanggal sebanyak `delta` bulan dengan clamp jumlah hari
 * (mis. 31 Mar digeser ke Februari jadi 28/29 Feb, bukan 3 Mar).
 */
export const shiftMonthClamped = (date: Date, delta: number): Date => {
  const target = new Date(date.getFullYear(), date.getMonth() + delta, 1);
  const daysInTarget = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();

  return new Date(
    target.getFullYear(),
    target.getMonth(),
    Math.min(date.getDate(), daysInTarget),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
};

/** Periode tepat sebelum periode berjalan (monthly_start aware). */
export const getPreviousPeriod = (currentPeriod: MonthlyPeriod): MonthlyPeriod => ({
  start: shiftMonthClamped(currentPeriod.start, -1),
  end: new Date(currentPeriod.start.getTime() - 1),
});
