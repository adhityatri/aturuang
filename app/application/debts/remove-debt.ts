import type { DebtRepository } from "../../domain/ports/debt.repository.ts";

export interface RemoveDebtInput {
  userId: string;
  id: string;
}

export class RemoveDebt {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: RemoveDebtInput): Promise<void> {
    await this.repository.remove({
      userId: input.userId,
      id: input.id,
    });
  }
}
