import type { Budget } from "../../domain/entities/budget.ts";
import type { BudgetRepository, UpdateBudgetPayload } from "../../domain/ports/budget.repository.ts";

export interface UpdateBudgetInput {
  userId: string;
  payload: UpdateBudgetPayload;
}

export class UpdateBudget {
  private readonly repository: BudgetRepository;

  constructor(repository: BudgetRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateBudgetInput): Promise<Budget[] | null> {
    return this.repository.update(input);
  }
}
