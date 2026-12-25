export type TodoType = "todo" | "plan";

export interface Todo {
  id: string;
  user_id: string;
  text: string;
  done: boolean;
  created_at: string;
  is_monthly: boolean;
}
