import type { Todo } from "~/domain/entities/todo";
import type { CreateTodoInput, TodoRepository } from "~/domain/ports/todo.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseTodoRepository implements TodoRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listByUser(userId: string): Promise<Todo[]> {
    const { data, error } = await this.client
      .from("todos")
      .select("*")
      .eq("user_id", userId)
      .order("done", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as Todo[];
  }

  async findById(userId: string, id: string): Promise<Todo | null> {
    const { data, error } = await this.client
      .from("todos")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return (data as Todo | null) ?? null;
  }

  async create(input: CreateTodoInput): Promise<Todo> {
    const { data, error } = await this.client
      .from("todos")
      .insert({
        text: input.text,
        is_monthly: input.isMonthly,
        user_id: input.userId,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Todo;
  }

  async setDone(input: { userId: string; id: string; done: boolean }): Promise<Todo> {
    const { data, error } = await this.client
      .from("todos")
      .update({ done: input.done })
      .eq("id", input.id)
      .eq("user_id", input.userId)
      .select()
      .single();

    if (error) throw error;
    return data as Todo;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    const { error } = await this.client
      .from("todos")
      .delete()
      .eq("id", input.id)
      .eq("user_id", input.userId);

    if (error) throw error;
  }
}
