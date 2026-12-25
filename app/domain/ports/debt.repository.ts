import type {
  Debt,
  DebtCreate,
  DebtPayment,
  DebtPaymentCreate,
  DebtUpdate,
} from "../entities/debt.ts";

export interface DebtRepository {
  listByUser(userId: string): Promise<Debt[]>;
  create(input: { userId: string; debt: DebtCreate }): Promise<Debt>;
  update(input: {
    userId: string;
    id: string;
    changes: DebtUpdate;
  }): Promise<Debt>;
  findById(input: { userId: string; debtId: string }): Promise<Debt>;
  remove(input: { userId: string; id: string }): Promise<void>;
  listPayments(input: { userId: string; debtId: string }): Promise<DebtPayment[]>;
  createPayment(input: {
    userId: string;
    debtId: string;
    payment: DebtPaymentCreate;
  }): Promise<DebtPayment>;
}
