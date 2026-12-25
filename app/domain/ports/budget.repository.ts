import type { Budget, CreateBudgetInput } from "../entities/budget.ts";

export interface UpdateBudgetPayload {
  reset_date: string;
  amount: number;
}

export interface BudgetRepository {
  listByUserId(userId: string): Promise<Budget[]>;
  create(budget: CreateBudgetInput): Promise<Budget[] | null>;
  update(input: {
    userId: string;
    payload: UpdateBudgetPayload;
  }): Promise<Budget[] | null>;
}
