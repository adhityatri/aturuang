import type { CreateWalletInput, Wallet } from "~/domain/entities/wallet";
import type { WalletRepository } from "~/domain/ports/wallet.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseWalletRepository implements WalletRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listForUser(input: { userId: string }): Promise<Wallet[]> {
    const { data: memberRows, error: memberError } = await this.client
      .from("wallet_member")
      .select("wallet_id")
      .eq("user_id", input.userId);
    if (memberError) throw memberError;

    const memberIds = [
      ...new Set(
        (memberRows || []).map((row) => (row as { wallet_id: string }).wallet_id),
      ),
    ];

    let query = this.client.from("wallets").select("*");
    query =
      memberIds.length > 0
        ? query.or(`created_by.eq.${input.userId},id.in.(${memberIds.join(",")})`)
        : query.eq("created_by", input.userId);

    const { data, error } = await query
      .order("amount", { ascending: false })
      .order("created_at", { ascending: true });
    if (error) throw error;

    return (data || []) as Wallet[];
  }

  async findById(id: string): Promise<Wallet> {
    const { data, error } = await this.client
      .from("wallets")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return data as Wallet;
  }

  async create(input: CreateWalletInput): Promise<Wallet[] | null> {
    const { data, error } = await this.client
      .from("wallets")
      .insert({ name: input.name, amount: input.amount })
      .select();
    if (error) throw error;
    return (data ?? null) as Wallet[] | null;
  }

  async update(input: {
    id: string;
    name: string;
    amount: number;
  }): Promise<Wallet[] | null> {
    const { data, error } = await this.client
      .from("wallets")
      .update({ name: input.name, amount: input.amount })
      .eq("id", input.id)
      .select();
    if (error) throw error;
    return (data ?? null) as Wallet[] | null;
  }
}
