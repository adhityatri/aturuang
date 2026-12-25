import type { Category, CategoryType, CreateCategoryInput } from "~/domain/entities/category";
import type { CategoryRepository } from "~/domain/ports/category.repository";
import { TRANSFER_CATEGORY_IDS } from "~/domain/rules/transfer";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseCategoryRepository implements CategoryRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async list(input: { type: CategoryType }): Promise<Category[]> {
    let query = this.client
      .from("categories")
      .select()
      .neq("id", String(TRANSFER_CATEGORY_IDS[0]))
      .neq("id", String(TRANSFER_CATEGORY_IDS[1]));

    if (input.type === "all") {
      query = query.in("type", ["income", "expenses"]);
    } else {
      query = query.eq("type", input.type);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Category[];
  }

  async create(input: {
    userId: string;
    category: CreateCategoryInput;
  }): Promise<Category> {
    const { data, error } = await this.client
      .from("categories")
      .insert({
        name: input.category.name,
        type: input.category.type,
        icon: input.category.icon,
        created_by: input.userId,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Category;
  }
}
