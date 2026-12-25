import type { Todo } from "../../domain/entities/todo.ts";
import type { TodoRepository } from "../../domain/ports/todo.repository.ts";

export interface ListTodosInput {
  userId: string;
}

export class ListTodos {
  private readonly repository: TodoRepository;

  constructor(repository: TodoRepository) {
    this.repository = repository;
  }

  async execute(input: ListTodosInput): Promise<Todo[]> {
    return this.repository.listByUser(input.userId);
  }
}
