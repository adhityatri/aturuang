import type { Todo } from "../../domain/entities/todo.ts";
import type { TodoRepository } from "../../domain/ports/todo.repository.ts";

export interface ToggleTodoInput {
  userId: string;
  id: string;
}

export class ToggleTodo {
  private readonly repository: TodoRepository;

  constructor(repository: TodoRepository) {
    this.repository = repository;
  }

  async execute(input: ToggleTodoInput): Promise<Todo | null> {
    const todo = await this.repository.findById(input.userId, input.id);
    if (!todo) return null;

    return this.repository.setDone({
      userId: input.userId,
      id: input.id,
      done: !todo.done,
    });
  }
}
