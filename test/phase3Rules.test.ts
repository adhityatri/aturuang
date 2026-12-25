import assert from "node:assert";
import type { Debt } from "../app/domain/entities/debt.ts";
import {
  countDebtsByType,
  filterActiveDebts,
  normalizeDebtCreate,
  normalizeDebtPaymentCreate,
  normalizeDebtUpdate,
  sumRemainingByType,
} from "../app/domain/rules/debt.ts";
import { debtStatusLabel, debtTypeLabel } from "../app/types/debt.ts";

const { describe, test } = await import("node:test");

const makeDebt = (overrides: Partial<Debt> = {}): Debt => ({
  id: "d1",
  user_id: "user-1",
  type: "debt",
  counterparty: "Budi",
  amount: 1000,
  paid_amount: 0,
  remaining_amount: 1000,
  status: "unpaid",
  due_date: null,
  note: null,
  wallet_id: null,
  transaction_id: null,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

describe("debt rules", () => {
  test("filterActiveDebts excludes paid debts", () => {
    const debts = [
      makeDebt({ id: "d1", status: "unpaid" }),
      makeDebt({ id: "d2", status: "partial" }),
      makeDebt({ id: "d3", status: "paid" }),
    ];

    assert.deepStrictEqual(
      filterActiveDebts(debts).map((debt) => debt.id),
      ["d1", "d2"],
    );
  });

  test("sumRemainingByType and countDebtsByType filter by type", () => {
    const debts = [
      makeDebt({ id: "d1", type: "debt", remaining_amount: 500 }),
      makeDebt({ id: "d2", type: "debt", remaining_amount: 250 }),
      makeDebt({ id: "d3", type: "receivable", remaining_amount: 900 }),
    ];

    assert.strictEqual(sumRemainingByType(debts, "debt"), 750);
    assert.strictEqual(sumRemainingByType(debts, "receivable"), 900);
    assert.strictEqual(countDebtsByType(debts, "debt"), 2);
    assert.strictEqual(countDebtsByType(debts, "receivable"), 1);
  });

  test("normalizeDebtCreate trims and nulls optional fields", () => {
    const normalized = normalizeDebtCreate({
      type: "debt",
      counterparty: "  Budi  ",
      amount: 1000,
      due_date: "",
      note: "  makan siang  ",
      wallet_id: "",
    });

    assert.deepStrictEqual(normalized, {
      type: "debt",
      counterparty: "Budi",
      amount: 1000,
      due_date: null,
      note: "makan siang",
      wallet_id: null,
    });
  });

  test("normalizeDebtUpdate trims counterparty and nulls empty note", () => {
    assert.deepStrictEqual(
      normalizeDebtUpdate({ counterparty: "  Ani  ", note: "  catatan  " }),
      { counterparty: "Ani", note: "catatan" },
    );
    assert.deepStrictEqual(normalizeDebtUpdate({ amount: 500 }), {
      amount: 500,
      counterparty: undefined,
      note: null,
    });
  });

  test("normalizeDebtPaymentCreate trims note and omits empty paid_at", () => {
    const withoutPaidAt = normalizeDebtPaymentCreate({
      amount: 250,
      note: "  cicilan  ",
    });
    assert.deepStrictEqual(withoutPaidAt, {
      amount: 250,
      note: "cicilan",
    });
    assert.strictEqual(Object.hasOwn(withoutPaidAt, "paid_at"), false);

    assert.deepStrictEqual(
      normalizeDebtPaymentCreate({
        amount: 300,
        paid_at: "2026-01-10",
        note: "",
      }),
      {
        amount: 300,
        paid_at: "2026-01-10",
        note: null,
      },
    );
  });

  test("legacy debt label re-exports preserve UI labels", () => {
    assert.deepStrictEqual(debtTypeLabel, {
      debt: "Utang",
      receivable: "Piutang",
    });
    assert.deepStrictEqual(debtStatusLabel, {
      unpaid: "Belum Dibayar",
      partial: "Cicilan",
      paid: "Lunas",
    });
  });
});
