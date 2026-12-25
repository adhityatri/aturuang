export type DebtType = "debt" | "receivable";
export type DebtStatus = "unpaid" | "partial" | "paid";

export interface Debt {
  id: string;
  user_id: string;
  type: DebtType;
  counterparty: string;
  amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: DebtStatus;
  due_date: string | null;
  note: string | null;
  wallet_id: string | null;
  transaction_id: number | null;
  created_at: string;
  updated_at: string;
}

export type DebtCreate = {
  type: DebtType;
  counterparty: string;
  amount: number;
  due_date?: string | null;
  note?: string | null;
  wallet_id?: string | null;
};

export type DebtUpdate = Partial<
  Pick<Debt, "counterparty" | "amount" | "due_date" | "note">
>;

export interface DebtPayment {
  id: string;
  debt_id: string;
  user_id: string;
  amount: number;
  paid_at: string;
  note: string | null;
  created_at: string;
}

export type DebtPaymentCreate = {
  amount: number;
  paid_at?: string | null;
  note?: string | null;
};
