import type { Category, CreateCategoryInput } from "../../app/domain/entities/category.ts";
import type {
  CategoryRepository,
  ListCategoriesInput,
} from "../../app/domain/ports/category.repository.ts";
import { TRANSFER_CATEGORY_IDS } from "../../app/domain/rules/transfer.ts";

export class InMemoryCategoryRepository implements CategoryRepository {
  private items: Category[] = [
    {
      id: 1,
      name: "Gaji",
      type: "income",
      created_at: "2026-01-01T00:00:00.000Z",
      icon: "solar:wallet-money-linear",
    },
    {
      id: 2,
      name: "Makan Siang",
      type: "expenses",
      created_at: "2026-01-02T00:00:00.000Z",
      icon: "solar:tag-linear",
    },
    ...TRANSFER_CATEGORY_IDS.map((id) => ({
      id,
      name: "Pindah Dana",
      type: "expenses",
      created_at: "2026-01-03T00:00:00.000Z",
      icon: "solar:move-to-folder-linear",
    })),
  ];

  async list(input: ListCategoriesInput): Promise<Category[]> {
    return this.items.filter((item) => {
      if (TRANSFER_CATEGORY_IDS.includes(item.id as (typeof TRANSFER_CATEGORY_IDS)[number])) {
        return false;
      }
      if (input.type === "all") {
        return item.type === "income" || item.type === "expenses";
      }
      return item.type === input.type;
    });
  }

  async create(input: {
    userId: string;
    category: CreateCategoryInput;
  }): Promise<Category> {
    const category: Category = {
      id: this.items.length + 100,
      name: input.category.name,
      type: input.category.type,
      icon: input.category.icon,
      created_at: new Date().toISOString(),
    };
    this.items = [category, ...this.items];
    return category;
  }

  async findTypeById(id: number | string | null | undefined): Promise<string | null> {
    if (id === null || id === undefined) return null;
    return this.items.find((item) => String(item.id) === String(id))?.type ?? null;
  }
}
