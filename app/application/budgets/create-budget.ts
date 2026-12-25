import type { Budget, CreateBudgetInput } from "../../domain/entities/budget.ts";
import type { BudgetRepository } from "../../domain/ports/budget.repository.ts";

export type { CreateBudgetInput };

export class CreateBudget {
  private readonly repository: BudgetRepository;

  constructor(repository: BudgetRepository) {
    this.repository = repository;
  }

  async execute(input: CreateBudgetInput): Promise<Budget[] | null> {
    return this.repository.create(input);
  }
}
