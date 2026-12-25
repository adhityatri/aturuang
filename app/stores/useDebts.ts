import type {
  Debt,
  DebtCreate,
  DebtPayment,
  DebtPaymentCreate,
  DebtUpdate,
} from "~/domain/entities/debt";
import {
  countDebtsByType,
  filterActiveDebts,
  sumRemainingByType,
} from "~/domain/rules/debt";

export const useDebts = defineStore("debts-store", () => {
  const {
    user,
    listDebts,
    listDebtPayments,
    createDebt,
    updateDebt: updateDebtUseCase,
    addDebtPayment,
    removeDebt: removeDebtUseCase,
  } = useDebtUseCases();

  const debts = ref<Debt[]>([]);
  const loading = ref(false);

  const payments = ref<DebtPayment[]>([]);
  const paymentsLoading = ref(false);

  const getDebts = async () => {
    const userId = user.value?.id;
    if (!userId) return;

    loading.value = true;
    try {
      debts.value = await listDebts.execute({ userId });
    } catch (err) {
      console.error("Error fetching debts:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const insertDebt = async (payload: DebtCreate) => {
    const userId = user.value?.id;
    if (!userId) return;

    const data = await createDebt.execute({ userId, debt: payload });
    debts.value = [data, ...debts.value];
    return data;
  };

  const updateDebt = async (id: string, payload: DebtUpdate) => {
    const userId = user.value?.id;
    if (!userId) return;

    const data = await updateDebtUseCase.execute({
      userId,
      id,
      changes: payload,
    });
    debts.value = debts.value.map((debt) => (debt.id === id ? data : debt));
    return data;
  };

  const getPayments = async (debtId: string) => {
    const userId = user.value?.id;
    if (!userId) return;

    paymentsLoading.value = true;
    try {
      payments.value = await listDebtPayments.execute({ userId, debtId });
    } catch (err) {
      console.error("Error fetching debt payments:", err);
      throw err;
    } finally {
      paymentsLoading.value = false;
    }
  };

  const addPayment = async (debtId: string, payload: DebtPaymentCreate) => {
    const userId = user.value?.id;
    if (!userId) return;

    const result = await addDebtPayment.execute({
      userId,
      debtId,
      payment: payload,
    });

    payments.value = [result.payment, ...payments.value];
    debts.value = debts.value.map((item) =>
      item.id === result.debt.id ? result.debt : item,
    );
    return result;
  };

  const removeDebt = async (id: string) => {
    const userId = user.value?.id;
    if (!userId) return;

    await removeDebtUseCase.execute({ userId, id });
    debts.value = debts.value.filter((debt) => debt.id !== id);
  };

  const activeDebts = computed(() => filterActiveDebts(debts.value));

  const totalDebt = computed(() => sumRemainingByType(activeDebts.value, "debt"));

  const totalReceivable = computed(() =>
    sumRemainingByType(activeDebts.value, "receivable"),
  );

  const debtCount = computed(() => countDebtsByType(activeDebts.value, "debt"));

  const receivableCount = computed(() =>
    countDebtsByType(activeDebts.value, "receivable"),
  );

  return {
    debts,
    loading,
    payments,
    paymentsLoading,
    getDebts,
    getPayments,
    insertDebt,
    updateDebt,
    addPayment,
    removeDebt,
    activeDebts,
    totalDebt,
    totalReceivable,
    debtCount,
    receivableCount,
  };
});
