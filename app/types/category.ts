// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type { Category } from "../domain/entities/category.ts";

export type { CategoryType as categoryType } from "../domain/entities/category.ts";

export type iCategory = Category;
