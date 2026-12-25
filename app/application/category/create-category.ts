import { AppError } from "../../domain/errors.ts";
import type { Category, CreateCategoryInput } from "../../domain/entities/category.ts";
import type { CategoryRepository } from "../../domain/ports/category.repository.ts";

export interface CreateCategoryCaseInput {
  userId: string;
  category: CreateCategoryInput;
}

export class CreateCategory {
  private readonly repository: CategoryRepository;

  constructor(repository: CategoryRepository) {
    this.repository = repository;
  }

  async execute(input: CreateCategoryCaseInput): Promise<Category> {
    const name = input.category.name.trim();
    if (name.length < 4) {
      throw new AppError("Nama kategori minimal 4 karakter", "VALIDATION_ERROR");
    }

    return this.repository.create({
      userId: input.userId,
      category: {
        ...input.category,
        name,
      },
    });
  }
}
