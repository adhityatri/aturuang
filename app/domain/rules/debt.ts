import type {
  Debt,
  DebtCreate,
  DebtPaymentCreate,
  DebtStatus,
  DebtType,
  DebtUpdate,
} from "../entities/debt.ts";

export const debtTypeLabel: Record<DebtType, string> = {
  debt: "Utang",
  receivable: "Piutang",
};

export const debtStatusLabel: Record<DebtStatus, string> = {
  unpaid: "Belum Dibayar",
  partial: "Cicilan",
  paid: "Lunas",
};

export const filterActiveDebts = (debts: Debt[]): Debt[] =>
  debts.filter((debt) => debt.status !== "paid");

export const sumRemainingByType = (debts: Debt[], type: DebtType): number =>
  debts
    .filter((debt) => debt.type === type)
    .reduce((total, debt) => total + Number(debt.remaining_amount || 0), 0);

export const countDebtsByType = (debts: Debt[], type: DebtType): number =>
  debts.filter((debt) => debt.type === type).length;

export const normalizeDebtCreate = (debt: DebtCreate): DebtCreate => ({
  type: debt.type,
  counterparty: debt.counterparty.trim(),
  amount: debt.amount,
  due_date: debt.due_date || null,
  note: debt.note?.trim() || null,
  wallet_id: debt.wallet_id || null,
});

export const normalizeDebtUpdate = (changes: DebtUpdate): DebtUpdate => ({
  ...changes,
  counterparty: changes.counterparty?.trim(),
  note: changes.note?.trim() || null,
});

export const normalizeDebtPaymentCreate = (
  payment: DebtPaymentCreate,
): DebtPaymentCreate => ({
  amount: payment.amount,
  ...(payment.paid_at ? { paid_at: payment.paid_at } : {}),
  note: payment.note?.trim() || null,
});
