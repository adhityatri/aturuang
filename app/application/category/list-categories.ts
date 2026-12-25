import type { Category, CategoryType } from "../../domain/entities/category.ts";
import type { CategoryRepository } from "../../domain/ports/category.repository.ts";

export interface ListCategoriesInput {
  type: CategoryType;
}

export class ListCategories {
  private readonly repository: CategoryRepository;

  constructor(repository: CategoryRepository) {
    this.repository = repository;
  }

  async execute(input: ListCategoriesInput): Promise<Category[]> {
    return this.repository.list({ type: input.type });
  }
}
