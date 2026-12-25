import type { Budget, CreateBudgetInput } from "../../app/domain/entities/budget.ts";
import type {
  BudgetRepository,
  UpdateBudgetPayload,
} from "../../app/domain/ports/budget.repository.ts";

export class InMemoryBudgetRepository implements BudgetRepository {
  budgets: Budget[];

  constructor(budgets: Budget[] = []) {
    this.budgets = budgets.map((budget) => ({ ...budget }));
  }

  async listByUserId(userId: string): Promise<Budget[]> {
    return this.budgets.filter((budget) => budget.user_id === userId);
  }

  async create(budget: CreateBudgetInput): Promise<Budget[] | null> {
    const created: Budget = {
      id: `budget-${this.budgets.length + 1}`,
      user_id: budget.user_id,
      amount: budget.amount,
      monthly_start: budget.monthly_start,
      created_at: new Date().toISOString(),
    };
    this.budgets = [created, ...this.budgets];
    return [created];
  }

  async update(input: {
    userId: string;
    payload: UpdateBudgetPayload;
  }): Promise<Budget[] | null> {
    const index = this.budgets.findIndex((budget) => budget.user_id === input.userId);
    if (index === -1) return null;

    const updated: Budget = {
      ...this.budgets[index],
      amount: input.payload.amount,
      monthly_start: input.payload.reset_date,
    };
    this.budgets = this.budgets.map((budget, i) => (i === index ? updated : budget));
    return [updated];
  }
}
