import { AppError } from "../../domain/errors.ts";
import type { Todo } from "../../domain/entities/todo.ts";
import type { TodoRepository } from "../../domain/ports/todo.repository.ts";

export interface AddTodoInput {
  userId: string;
  text: string;
  isMonthly: boolean;
}

export class AddTodo {
  private readonly repository: TodoRepository;

  constructor(repository: TodoRepository) {
    this.repository = repository;
  }

  async execute(input: AddTodoInput): Promise<Todo> {
    const text = input.text.trim();
    if (!text) {
      throw new AppError("Todo text is required", "VALIDATION_ERROR");
    }

    return this.repository.create({
      userId: input.userId,
      text,
      isMonthly: input.isMonthly,
    });
  }
}
