import { AddTodo } from "~/application/todos/add-todo";
import { ListTodos } from "~/application/todos/list-todos";
import { RemoveTodo } from "~/application/todos/remove-todo";
import { ToggleTodo } from "~/application/todos/toggle-todo";
import { SupabaseTodoRepository } from "~/infrastructure/remote/supabase/supabase-todo.repository";

/**
 * Composition root untuk modul todos.
 * Satu-satunya tempat yang mengetahui Supabase; store hanya menerima use case.
 */
export const useTodoUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseTodoRepository(client);

  return {
    user,
    listTodos: new ListTodos(repository),
    addTodo: new AddTodo(repository),
    toggleTodo: new ToggleTodo(repository),
    removeTodo: new RemoveTodo(repository),
  };
};
