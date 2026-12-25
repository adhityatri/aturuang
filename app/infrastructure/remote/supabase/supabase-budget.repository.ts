import type { Budget, CreateBudgetInput } from "~/domain/entities/budget";
import type { BudgetRepository, UpdateBudgetPayload } from "~/domain/ports/budget.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseBudgetRepository implements BudgetRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listByUserId(userId: string): Promise<Budget[]> {
    const { data, error } = await this.client
      .from("budgets")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    return (data ?? []) as Budget[];
  }

  async create(budget: CreateBudgetInput): Promise<Budget[] | null> {
    const { data, error } = await this.client.from("budgets").insert([budget]).select();
    if (error) throw error;
    return (data ?? null) as Budget[] | null;
  }

  async update(input: {
    userId: string;
    payload: UpdateBudgetPayload;
  }): Promise<Budget[] | null> {
    const dataPayload = {
      monthly_start: input.payload.reset_date,
      amount: input.payload.amount,
    };

    const { data, error } = await this.client
      .from("budgets")
      .update({ ...dataPayload })
      .eq("user_id", input.userId)
      .select();

    if (error) throw error;
    return (data ?? null) as Budget[] | null;
  }
}
