export type CategoryType = "income" | "expenses" | "all";

export interface Category {
  id: number;
  name: string;
  type: string;
  created_at: string;
  icon: string;
}

export interface CreateCategoryInput {
  name: string;
  type: string;
  icon: string;
}
