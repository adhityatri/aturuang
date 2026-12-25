import type { Budget } from "../../domain/entities/budget.ts";
import type { BudgetRepository } from "../../domain/ports/budget.repository.ts";

export interface ListBudgetsInput {
  userId: string;
}

export class ListBudgets {
  private readonly repository: BudgetRepository;

  constructor(repository: BudgetRepository) {
    this.repository = repository;
  }

  async execute(input: ListBudgetsInput): Promise<Budget[]> {
    return this.repository.listByUserId(input.userId);
  }
}
