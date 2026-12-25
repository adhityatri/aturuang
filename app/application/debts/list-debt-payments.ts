import type { DebtPayment } from "../../domain/entities/debt.ts";
import type { DebtRepository } from "../../domain/ports/debt.repository.ts";

export interface ListDebtPaymentsInput {
  userId: string;
  debtId: string;
}

export class ListDebtPayments {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: ListDebtPaymentsInput): Promise<DebtPayment[]> {
    return this.repository.listPayments({
      userId: input.userId,
      debtId: input.debtId,
    });
  }
}
