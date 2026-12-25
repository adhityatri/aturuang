import { AddDebtPayment } from "~/application/debts/add-debt-payment";
import { CreateDebt } from "~/application/debts/create-debt";
import { ListDebtPayments } from "~/application/debts/list-debt-payments";
import { ListDebts } from "~/application/debts/list-debts";
import { RemoveDebt } from "~/application/debts/remove-debt";
import { UpdateDebt } from "~/application/debts/update-debt";
import { SupabaseDebtRepository } from "~/infrastructure/remote/supabase/supabase-debt.repository";

/**
 * Composition root untuk modul utang/piutang.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useDebtUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseDebtRepository(client);

  return {
    user,
    listDebts: new ListDebts(repository),
    listDebtPayments: new ListDebtPayments(repository),
    createDebt: new CreateDebt(repository),
    updateDebt: new UpdateDebt(repository),
    addDebtPayment: new AddDebtPayment(repository),
    removeDebt: new RemoveDebt(repository),
  };
};
