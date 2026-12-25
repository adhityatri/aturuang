import type {
  Debt,
  DebtCreate,
  DebtPayment,
  DebtPaymentCreate,
  DebtUpdate,
} from "~/domain/entities/debt";
import type { DebtRepository } from "~/domain/ports/debt.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseDebtRepository implements DebtRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listByUser(userId: string): Promise<Debt[]> {
    const { data, error } = await this.client
      .from("debts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as Debt[];
  }

  async create(input: { userId: string; debt: DebtCreate }): Promise<Debt> {
    const { data, error } = await this.client
      .from("debts")
      .insert({
        user_id: input.userId,
        ...input.debt,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Debt;
  }

  async update(input: {
    userId: string;
    id: string;
    changes: DebtUpdate;
  }): Promise<Debt> {
    const { data, error } = await this.client
      .from("debts")
      .update(input.changes)
      .eq("id", input.id)
      .eq("user_id", input.userId)
      .select()
      .single();

    if (error) throw error;
    return data as Debt;
  }

  async findById(input: { userId: string; debtId: string }): Promise<Debt> {
    const { data, error } = await this.client
      .from("debts")
      .select("*")
      .eq("id", input.debtId)
      .eq("user_id", input.userId)
      .single();

    if (error) throw error;
    return data as Debt;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    const { error } = await this.client
      .from("debts")
      .delete()
      .eq("id", input.id)
      .eq("user_id", input.userId);

    if (error) throw error;
  }

  async listPayments(input: {
    userId: string;
    debtId: string;
  }): Promise<DebtPayment[]> {
    const { data, error } = await this.client
      .from("debt_payments")
      .select("*")
      .eq("debt_id", input.debtId)
      .eq("user_id", input.userId)
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as DebtPayment[];
  }

  async createPayment(input: {
    userId: string;
    debtId: string;
    payment: DebtPaymentCreate;
  }): Promise<DebtPayment> {
    const { data, error } = await this.client
      .from("debt_payments")
      .insert({
        debt_id: input.debtId,
        user_id: input.userId,
        ...input.payment,
      })
      .select()
      .single();

    if (error) throw error;
    return data as DebtPayment;
  }
}
