import type { TodoRepository } from "../../domain/ports/todo.repository.ts";

export interface RemoveTodoInput {
  userId: string;
  id: string;
}

export class RemoveTodo {
  private readonly repository: TodoRepository;

  constructor(repository: TodoRepository) {
    this.repository = repository;
  }

  async execute(input: RemoveTodoInput): Promise<void> {
    await this.repository.remove({ userId: input.userId, id: input.id });
  }
}
