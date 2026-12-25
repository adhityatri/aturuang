// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type { Todo } from "../domain/entities/todo.ts";

export type { TodoType as todoType } from "../domain/entities/todo.ts";

export type iTodo = Todo;
