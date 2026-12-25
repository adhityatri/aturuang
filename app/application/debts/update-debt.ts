import type { Debt, DebtUpdate } from "../../domain/entities/debt.ts";
import type { DebtRepository } from "../../domain/ports/debt.repository.ts";
import { normalizeDebtUpdate } from "../../domain/rules/debt.ts";

export interface UpdateDebtInput {
  userId: string;
  id: string;
  changes: DebtUpdate;
}

export class UpdateDebt {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateDebtInput): Promise<Debt> {
    return this.repository.update({
      userId: input.userId,
      id: input.id,
      changes: normalizeDebtUpdate(input.changes),
    });
  }
}
