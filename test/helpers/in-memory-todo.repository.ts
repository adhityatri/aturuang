import type { Todo } from "../../app/domain/entities/todo.ts";
import type { CreateTodoInput, TodoRepository } from "../../app/domain/ports/todo.repository.ts";

export class InMemoryTodoRepository implements TodoRepository {
  private todos: Todo[] = [];

  async listByUser(userId: string): Promise<Todo[]> {
    return this.todos.filter((todo) => todo.user_id === userId);
  }

  async findById(userId: string, id: string): Promise<Todo | null> {
    return (
      this.todos.find((todo) => todo.user_id === userId && todo.id === id) ?? null
    );
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const todo: Todo = {
      id: `todo-${this.todos.length + 1}`,
      user_id: input.userId,
      text: input.text,
      done: false,
      created_at: new Date().toISOString(),
      is_monthly: input.isMonthly,
    };
    this.todos = [todo, ...this.todos];
    return todo;
  }

  async setDone(input: { userId: string; id: string; done: boolean }): Promise<Todo> {
    const index = this.todos.findIndex(
      (todo) => todo.user_id === input.userId && todo.id === input.id,
    );
    if (index === -1) {
      throw new Error("Todo not found");
    }

    const updated: Todo = { ...this.todos[index], done: input.done };
    this.todos = this.todos.map((todo, i) => (i === index ? updated : todo));
    return updated;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    this.todos = this.todos.filter(
      (todo) => !(todo.user_id === input.userId && todo.id === input.id),
    );
  }
}
