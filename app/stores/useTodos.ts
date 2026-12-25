import type { Todo } from "~/domain/entities/todo";

export const useTodos = defineStore("todos-store", () => {
  const {
    user,
    listTodos,
    addTodo: addTodoUseCase,
    toggleTodo: toggleTodoUseCase,
    removeTodo: removeTodoUseCase,
  } = useTodoUseCases();

  const todos = ref<Todo[]>([]);
  const loading = ref(false);

  const getTodosByUserId = async () => {
    const userId = user.value?.id;
    if (!userId) return;

    loading.value = true;
    try {
      todos.value = await listTodos.execute({ userId });
    } catch (err) {
      console.error("Error fetching todos:", err);
    } finally {
      loading.value = false;
    }
  };

  const addTodo = async (text: string, isMonthly: boolean) => {
    const userId = user.value?.id;
    if (!userId) return;

    await addTodoUseCase.execute({ userId, text, isMonthly });
    await getTodosByUserId();
  };

  const toggleTodo = async (id: string) => {
    const userId = user.value?.id;
    if (!userId) return;

    const updated = await toggleTodoUseCase.execute({ userId, id });
    if (!updated) return;

    todos.value = todos.value.map((todo) => (todo.id === id ? updated : todo));
  };

  const removeTodo = async (id: string) => {
    const userId = user.value?.id;
    if (!userId) return;

    await removeTodoUseCase.execute({ userId, id });
    todos.value = todos.value.filter((todo) => todo.id !== id);
  };

  return { todos, loading, getTodosByUserId, addTodo, toggleTodo, removeTodo };
});
