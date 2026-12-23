import assert from "node:assert";
import { AddTodo } from "../app/application/todos/add-todo.ts";
import { ListTodos } from "../app/application/todos/list-todos.ts";
import { RemoveTodo } from "../app/application/todos/remove-todo.ts";
import { ToggleTodo } from "../app/application/todos/toggle-todo.ts";
import { AppError } from "../app/domain/errors.ts";
import { InMemoryTodoRepository } from "./helpers/in-memory-todo.repository.ts";

const { describe, test } = await import("node:test");

const USER_ID = "user-1";

describe("todos use cases", () => {
  test("AddTodo trims text and persists todo", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);

    const todo = await addTodo.execute({
      userId: USER_ID,
      text: "  Bayar listrik  ",
      isMonthly: true,
    });

    assert.strictEqual(todo.text, "Bayar listrik");
    assert.strictEqual(todo.is_monthly, true);
    assert.strictEqual(todo.done, false);
    assert.strictEqual((await repo.listByUser(USER_ID)).length, 1);
  });

  test("AddTodo rejects empty text", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);

    await assert.rejects(
      () => addTodo.execute({ userId: USER_ID, text: "   ", isMonthly: false }),
      (err: unknown) => {
        assert.ok(err instanceof AppError);
        assert.strictEqual(err.code, "VALIDATION_ERROR");
        return true;
      },
    );
  });

  test("ListTodos only returns todos of the given user", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);
    const listTodos = new ListTodos(repo);

    await addTodo.execute({ userId: USER_ID, text: "Todo A", isMonthly: false });
    await addTodo.execute({ userId: "user-2", text: "Todo B", isMonthly: false });

    const todos = await listTodos.execute({ userId: USER_ID });

    assert.strictEqual(todos.length, 1);
    assert.strictEqual(todos[0].text, "Todo A");
  });

  test("ToggleTodo flips done state and returns updated todo", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);
    const toggleTodo = new ToggleTodo(repo);

    const created = await addTodo.execute({
      userId: USER_ID,
      text: "Olahraga",
      isMonthly: false,
    });

    const updated = await toggleTodo.execute({ userId: USER_ID, id: created.id });
    assert.ok(updated);
    assert.strictEqual(updated.done, true);

    const reverted = await toggleTodo.execute({ userId: USER_ID, id: created.id });
    assert.ok(reverted);
    assert.strictEqual(reverted.done, false);
  });

  test("ToggleTodo returns null when todo does not belong to user", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);
    const toggleTodo = new ToggleTodo(repo);

    const created = await addTodo.execute({
      userId: USER_ID,
      text: "Olahraga",
      isMonthly: false,
    });

    const result = await toggleTodo.execute({ userId: "user-2", id: created.id });
    assert.strictEqual(result, null);
  });

  test("RemoveTodo removes todo from repository", async () => {
    const repo = new InMemoryTodoRepository();
    const addTodo = new AddTodo(repo);
    const removeTodo = new RemoveTodo(repo);

    const created = await addTodo.execute({
      userId: USER_ID,
      text: "Belanja",
      isMonthly: false,
    });

    await removeTodo.execute({ userId: USER_ID, id: created.id });

    assert.strictEqual((await repo.listByUser(USER_ID)).length, 0);
  });
});
