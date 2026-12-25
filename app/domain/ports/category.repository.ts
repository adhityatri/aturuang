import type { Category, CategoryType, CreateCategoryInput } from "../entities/category.ts";

export interface CategoryRepository {
  list(input: { type: CategoryType }): Promise<Category[]>;
  create(input: { userId: string; category: CreateCategoryInput }): Promise<Category>;
}
