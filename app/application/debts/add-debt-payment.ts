import type { Debt, DebtPayment, DebtPaymentCreate } from "../../domain/entities/debt.ts";
import type { DebtRepository } from "../../domain/ports/debt.repository.ts";
import { normalizeDebtPaymentCreate } from "../../domain/rules/debt.ts";

export interface AddDebtPaymentInput {
  userId: string;
  debtId: string;
  payment: DebtPaymentCreate;
}

export interface AddDebtPaymentResult {
  payment: DebtPayment;
  debt: Debt;
}

export class AddDebtPayment {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: AddDebtPaymentInput): Promise<AddDebtPaymentResult> {
    const payment = await this.repository.createPayment({
      userId: input.userId,
      debtId: input.debtId,
      payment: normalizeDebtPaymentCreate(input.payment),
    });

    // paid_amount & status diperbarui oleh trigger, jadi ambil ulang datanya.
    const debt = await this.repository.findById({
      userId: input.userId,
      debtId: input.debtId,
    });

    return { payment, debt };
  }
}
