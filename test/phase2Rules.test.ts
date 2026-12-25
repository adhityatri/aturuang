import assert from "node:assert";
import type { Transaction } from "../app/domain/entities/transaction.ts";
import {
  getMonthlyStartDay,
  getPreviousPeriod,
  resolveMonthlyPeriod,
  shiftMonthClamped,
} from "../app/domain/rules/monthly-period.ts";
import { groupTransactionsByDate } from "../app/domain/rules/transaction-grouping.ts";
import {
  filterTransactionsByType,
  filterTransactionsInPeriod,
  sumTransactionExpenses,
  summarizeMonthlyTransactions,
  summarizeTransactions,
} from "../app/domain/rules/transaction-summary.ts";
import {
  getWalletBalanceDeltaOnDelete,
  getWalletBalanceDeltasOnMove,
} from "../app/domain/rules/wallet-balance.ts";

const { describe, test } = await import("node:test");

const makeTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: 1,
  created_at: "2026-01-15T10:00:00.000Z",
  amount: 100,
  notes: "",
  categories: { name: "Makan", type: "expenses" },
  category_id: 2,
  category_type: "expenses",
  wallet_id: "w1",
  ...overrides,
});

describe("monthly period rules", () => {
  test("getMonthlyStartDay parses number, ISO date, and falls back to 1", () => {
    assert.strictEqual(getMonthlyStartDay(undefined), 1);
    assert.strictEqual(getMonthlyStartDay(""), 1);
    assert.strictEqual(getMonthlyStartDay("10"), 10);
    assert.strictEqual(getMonthlyStartDay(31), 31);
    assert.strictEqual(getMonthlyStartDay("0"), 1);
    assert.strictEqual(getMonthlyStartDay("abc"), 1);

    const isoDate = new Date(2026, 2, 20, 12, 0, 0).toISOString();
    assert.strictEqual(getMonthlyStartDay(isoDate), 20);
  });

  test("resolveMonthlyPeriod uses current or previous month based on start day", () => {
    const beforeStart = resolveMonthlyPeriod(10, new Date(2026, 0, 5));
    assert.strictEqual(beforeStart.start.getTime(), new Date(2025, 11, 10).getTime());
    assert.strictEqual(beforeStart.end.getTime(), new Date(2026, 0, 9, 23, 59, 59, 999).getTime());

    const afterStart = resolveMonthlyPeriod(10, new Date(2026, 0, 15));
    assert.strictEqual(afterStart.start.getTime(), new Date(2026, 0, 10).getTime());
    assert.strictEqual(afterStart.end.getTime(), new Date(2026, 1, 9, 23, 59, 59, 999).getTime());
  });

  test("resolveMonthlyPeriod clamps days to month length", () => {
    const period = resolveMonthlyPeriod(31, new Date(2026, 1, 15));
    assert.strictEqual(period.start.getTime(), new Date(2026, 0, 31).getTime());
    assert.strictEqual(period.end.getTime(), new Date(2026, 1, 28, 23, 59, 59, 999).getTime());
  });

  test("resolveMonthlyPeriod falls back to calendar month for invalid start day", () => {
    const period = resolveMonthlyPeriod(Number.NaN, new Date(2026, 1, 15));
    assert.strictEqual(period.start.getTime(), new Date(2026, 1, 1).getTime());
    assert.strictEqual(period.end.getTime(), new Date(2026, 1, 28, 23, 59, 59, 999).getTime());
  });

  test("shiftMonthClamped clamps 31 March to 28 February", () => {
    const shifted = shiftMonthClamped(new Date(2026, 2, 31, 10, 30, 15, 123), -1);
    assert.strictEqual(shifted.getTime(), new Date(2026, 1, 28, 10, 30, 15, 123).getTime());
  });

  test("getPreviousPeriod returns month preceding current start", () => {
    const current = {
      start: new Date(2026, 2, 10),
      end: new Date(2026, 3, 9, 23, 59, 59, 999),
    };
    const previous = getPreviousPeriod(current);
    assert.strictEqual(previous.start.getTime(), new Date(2026, 1, 10).getTime());
    assert.strictEqual(previous.end.getTime(), new Date(2026, 2, 9, 23, 59, 59, 999).getTime());
  });
});

describe("transaction summary rules", () => {
  test("filterTransactionsByType and summarizeTransactions group by category type", () => {
    const transactions = [
      makeTransaction({ id: 1, category_type: "income", amount: 500 }),
      makeTransaction({ id: 2, category_type: "expenses", amount: 200 }),
      makeTransaction({ id: 3, category_type: "other", amount: 70 }),
    ];

    assert.deepStrictEqual(
      filterTransactionsByType(transactions, "income").map((tx) => tx.id),
      [1],
    );

    const summary = summarizeTransactions(transactions);
    assert.strictEqual(summary.income.total, 500);
    assert.strictEqual(summary.expenses.total, 200);
    assert.strictEqual(summary.balance, 300);
  });

  test("summarizeMonthlyTransactions ignores transfers, out-of-period, and invalid dates", () => {
    const period = {
      start: new Date(2026, 0, 10, 0, 0, 0, 0),
      end: new Date(2026, 1, 9, 23, 59, 59, 999),
    };

    const transactions = [
      makeTransaction({
        id: 1,
        category_type: "income",
        amount: 500,
        created_at: new Date(2026, 0, 15, 10).toISOString(),
      }),
      makeTransaction({
        id: 2,
        category_type: "expenses",
        amount: 200,
        created_at: new Date(2026, 0, 20, 10).toISOString(),
      }),
      makeTransaction({
        id: 3,
        category_type: "expenses",
        amount: 300,
        category_id: 23,
        created_at: new Date(2026, 0, 21, 10).toISOString(),
      }),
      makeTransaction({
        id: 4,
        category_type: "expenses",
        amount: 90,
        created_at: new Date(2025, 11, 20, 10).toISOString(),
      }),
      makeTransaction({
        id: 5,
        category_type: "expenses",
        amount: 80,
        created_at: "bukan-tanggal",
      }),
    ];

    const summary = summarizeMonthlyTransactions(transactions, period);
    assert.deepStrictEqual(
      summary.filteredData.map((tx) => tx.id),
      [1, 2],
    );
    assert.strictEqual(summary.totalIncomes, 500);
    assert.strictEqual(summary.totalExpenses, 200);
  });

  test("filterTransactionsInPeriod and sumTransactionExpenses filter correctly", () => {
    const period = {
      start: new Date(2026, 0, 10),
      end: new Date(2026, 1, 9, 23, 59, 59, 999),
    };
    const transactions = [
      makeTransaction({
        id: 1,
        category_type: "expenses",
        amount: 150,
        created_at: new Date(2026, 0, 12).toISOString(),
      }),
      makeTransaction({
        id: 2,
        category_type: "income",
        amount: 400,
        created_at: new Date(2026, 0, 13).toISOString(),
      }),
      makeTransaction({
        id: 3,
        category_type: "expenses",
        amount: 100,
        category_id: 24,
        created_at: new Date(2026, 0, 14).toISOString(),
      }),
    ];

    const inPeriod = filterTransactionsInPeriod(transactions, period);
    assert.deepStrictEqual(
      inPeriod.map((tx) => tx.id),
      [1, 2],
    );
    assert.strictEqual(sumTransactionExpenses(inPeriod), 150);
  });
});

describe("wallet balance rules", () => {
  test("delete delta refunds expense and reverses income", () => {
    assert.strictEqual(getWalletBalanceDeltaOnDelete("expenses", 250), 250);
    assert.strictEqual(getWalletBalanceDeltaOnDelete("income", 250), -250);
    assert.strictEqual(getWalletBalanceDeltaOnDelete(undefined, 250), -250);
  });

  test("move deltas move expense out of old wallet and into new wallet", () => {
    assert.deepStrictEqual(getWalletBalanceDeltasOnMove("expenses", 250), {
      fromWalletDelta: 250,
      toWalletDelta: -250,
    });
    assert.deepStrictEqual(getWalletBalanceDeltasOnMove("income", 250), {
      fromWalletDelta: -250,
      toWalletDelta: 250,
    });
  });
});

describe("transaction grouping rule", () => {
  test("groups today, yesterday, older transactions and skips invalid dates", () => {
    const now = new Date(2026, 0, 15, 12, 0, 0);
    const transactions = [
      makeTransaction({ id: 1, created_at: new Date(2026, 0, 15, 9).toISOString() }),
      makeTransaction({ id: 2, created_at: new Date(2026, 0, 14, 9).toISOString() }),
      makeTransaction({ id: 3, created_at: new Date(2026, 0, 10, 9).toISOString() }),
      makeTransaction({ id: 4, created_at: "invalid-date" }),
    ];

    const grouped = groupTransactionsByDate(transactions, now);
    assert.strictEqual(grouped.length, 3);

    const todayGroup = grouped.find((group) => group.title === "today");
    assert.ok(todayGroup);
    assert.deepStrictEqual(
      todayGroup.value.map((tx) => tx.id),
      [1],
    );

    const yesterdayGroup = grouped.find((group) => group.title === "yesterday");
    assert.ok(yesterdayGroup);
    assert.deepStrictEqual(
      yesterdayGroup.value.map((tx) => tx.id),
      [2],
    );

    const olderGroup = grouped.find(
      (group) => group.title !== "today" && group.title !== "yesterday",
    );
    assert.ok(olderGroup);
    assert.deepStrictEqual(
      olderGroup.value.map((tx) => tx.id),
      [3],
    );
  });
});
