import { CreateBudget } from "~/application/budgets/create-budget";
import { ListBudgets } from "~/application/budgets/list-budgets";
import { UpdateBudget } from "~/application/budgets/update-budget";
import { SupabaseBudgetRepository } from "~/infrastructure/remote/supabase/supabase-budget.repository";

/**
 * Composition root untuk modul budget.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useBudgetUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseBudgetRepository(client);

  return {
    user,
    listBudgets: new ListBudgets(repository),
    createBudget: new CreateBudget(repository),
    updateBudget: new UpdateBudget(repository),
  };
};
