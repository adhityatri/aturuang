export interface Budget {
  id: string;
  user_id: string;
  amount: number;
  created_at: string;
  monthly_start: string;
}

export interface CreateBudgetInput {
  amount: number;
  user_id: string;
  monthly_start: string;
}
