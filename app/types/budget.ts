// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type { Budget, CreateBudgetInput } from "../domain/entities/budget.ts";

export type iBudget = Budget;
export type iBudgetCreate = CreateBudgetInput;
