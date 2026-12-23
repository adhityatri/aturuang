import type { Todo } from "../entities/todo.ts";

export interface CreateTodoInput {
  userId: string;
  text: string;
  isMonthly: boolean;
}

export interface TodoRepository {
  listByUser(userId: string): Promise<Todo[]>;
  findById(userId: string, id: string): Promise<Todo | null>;
  create(input: CreateTodoInput): Promise<Todo>;
  setDone(input: { userId: string; id: string; done: boolean }): Promise<Todo>;
  remove(input: { userId: string; id: string }): Promise<void>;
}
