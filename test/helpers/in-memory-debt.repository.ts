import type {
  Debt,
  DebtCreate,
  DebtPayment,
  DebtPaymentCreate,
  DebtUpdate,
} from "../../app/domain/entities/debt.ts";
import type { DebtRepository } from "../../app/domain/ports/debt.repository.ts";

export class InMemoryDebtRepository implements DebtRepository {
  debts: Debt[];
  payments: DebtPayment[];
  lastPaymentCreate: DebtPaymentCreate | null = null;

  constructor(debts: Debt[] = [], payments: DebtPayment[] = []) {
    this.debts = debts.map((debt) => ({ ...debt }));
    this.payments = payments.map((payment) => ({ ...payment }));
  }

  async listByUser(userId: string): Promise<Debt[]> {
    return this.debts.filter((debt) => debt.user_id === userId);
  }

  async create(input: { userId: string; debt: DebtCreate }): Promise<Debt> {
    const now = new Date().toISOString();
    const created: Debt = {
      id: `debt-${this.debts.length + 1}`,
      user_id: input.userId,
      type: input.debt.type,
      counterparty: input.debt.counterparty,
      amount: input.debt.amount,
      paid_amount: 0,
      remaining_amount: input.debt.amount,
      status: "unpaid",
      due_date: input.debt.due_date ?? null,
      note: input.debt.note ?? null,
      wallet_id: input.debt.wallet_id ?? null,
      transaction_id: null,
      created_at: now,
      updated_at: now,
    };
    this.debts = [created, ...this.debts];
    return created;
  }

  async update(input: {
    userId: string;
    id: string;
    changes: DebtUpdate;
  }): Promise<Debt> {
    const index = this.debts.findIndex(
      (debt) => debt.id === input.id && debt.user_id === input.userId,
    );
    if (index === -1) throw new Error("Debt not found");

    const current = this.debts[index];
    const updated: Debt = { ...current };
    if (input.changes.counterparty !== undefined) {
      updated.counterparty = input.changes.counterparty;
    }
    if (input.changes.amount !== undefined) {
      updated.amount = input.changes.amount;
    }
    if (input.changes.due_date !== undefined) {
      updated.due_date = input.changes.due_date;
    }
    if (input.changes.note !== undefined) {
      updated.note = input.changes.note;
    }
    this.debts = this.debts.map((debt, i) => (i === index ? updated : debt));
    return updated;
  }

  async findById(input: { userId: string; debtId: string }): Promise<Debt> {
    const debt = this.debts.find(
      (item) => item.id === input.debtId && item.user_id === input.userId,
    );
    if (!debt) throw new Error("Debt not found");
    return debt;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    this.debts = this.debts.filter(
      (debt) => !(debt.id === input.id && debt.user_id === input.userId),
    );
  }

  async listPayments(input: {
    userId: string;
    debtId: string;
  }): Promise<DebtPayment[]> {
    return this.payments.filter(
      (payment) =>
        payment.debt_id === input.debtId && payment.user_id === input.userId,
    );
  }

  async createPayment(input: {
    userId: string;
    debtId: string;
    payment: DebtPaymentCreate;
  }): Promise<DebtPayment> {
    this.lastPaymentCreate = input.payment;
    const payment: DebtPayment = {
      id: `payment-${this.payments.length + 1}`,
      debt_id: input.debtId,
      user_id: input.userId,
      amount: input.payment.amount,
      paid_at: input.payment.paid_at ?? "2026-01-01",
      note: input.payment.note ?? null,
      created_at: new Date().toISOString(),
    };
    this.payments = [payment, ...this.payments];

    const debtIndex = this.debts.findIndex(
      (debt) => debt.id === input.debtId && debt.user_id === input.userId,
    );
    if (debtIndex !== -1) {
      const debt = this.debts[debtIndex];
      const paid = debt.paid_amount + input.payment.amount;
      const remaining = Math.max(debt.amount - paid, 0);
      const updated: Debt = {
        ...debt,
        paid_amount: paid,
        remaining_amount: remaining,
        status: remaining === 0 ? "paid" : "partial",
      };
      this.debts = this.debts.map((item, i) => (i === debtIndex ? updated : item));
    }

    return payment;
  }
}
