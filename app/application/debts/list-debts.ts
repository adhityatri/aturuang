import type { Debt } from "../../domain/entities/debt.ts";
import type { DebtRepository } from "../../domain/ports/debt.repository.ts";

export interface ListDebtsInput {
  userId: string;
}

export class ListDebts {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: ListDebtsInput): Promise<Debt[]> {
    return this.repository.listByUser(input.userId);
  }
}
