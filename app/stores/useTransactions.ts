import type {
  AiReceiptResponse,
  CategorySummary,
  GroupedTransaction,
  MonthlyTransactionSum,
  Transaction,
} from "~/domain/entities/transaction";
import {
  filterTransactionsByType as filterTransactionsByTypeRule,
  filterTransactionsInPeriod,
  sumTransactionExpenses,
  summarizeMonthlyTransactions,
  summarizeTransactions,
} from "~/domain/rules/transaction-summary";
import {
  getMonthlyStartDay,
  getPreviousPeriod,
  resolveMonthlyPeriod,
} from "~/domain/rules/monthly-period";
import { groupTransactionsByDate as groupTransactionsByDateRule } from "~/domain/rules/transaction-grouping";

const getErrorMessage = (err: unknown) => (err as { message?: string } | null | undefined)?.message;

const useTransactionsStore = defineStore("transactions-store", () => {
  const {
    user,
    listTransactions: listTransactionsUseCase,
    getCategorySummary: getCategorySummaryUseCase,
    getMonthlyTransactionSums: getMonthlySumsUseCase,
    getTransactionsByPeriod: getTransactionsByPeriodUseCase,
    addTransaction: addTransactionUseCase,
    deleteTransaction: deleteTransactionUseCase,
    updateTransactionWallet: updateTransactionWalletUseCase,
    getTransactionDetail: getTransactionDetailUseCase,
    getTransactionsByWallet: getTransactionsByWalletUseCase,
  } = useTransactionsUseCases();

  const transactionsList = ref<Transaction[]>([]);
  const currentMonthData = ref<Transaction[]>([]);
  const previousMonthData = ref<Transaction[]>([]);
  const summaryTransactions = ref<Transaction[]>([]);
  const loading = ref(false);
  const transaction_limit = ref(5);
  const transactionByCategory = ref<CategorySummary[]>([]);
  const transactionByMonth = ref<MonthlyTransactionSum[]>([]);
  const transactionDetail = ref<Transaction | null>(null);
  const walletTransactions = ref<GroupedTransaction[]>([]);
  const aiResponse = ref<AiReceiptResponse>();
  const aiLoading = ref(false);
  const isCreateOpen = ref(false);

  // Base totals
  const baseSummary = computed(() => summarizeTransactions(transactionsList.value));
  const income = computed(() => baseSummary.value.income);
  const expenses = computed(() => baseSummary.value.expenses);
  const balance = computed(() => baseSummary.value.balance);

  const monthlyStartDay = computed(() =>
    getMonthlyStartDay(useBudgets().budgets?.[0]?.monthly_start),
  );

  const currentPeriod = computed(() => resolveMonthlyPeriod(monthlyStartDay.value));
  const previousPeriod = computed(() => getPreviousPeriod(currentPeriod.value));

  // Monthly breakdown
  const monthlySummary = computed(() =>
    summarizeMonthlyTransactions(currentMonthData.value, currentPeriod.value),
  );

  const totalIncomes = computed(() => monthlySummary.value.totalIncomes);
  const totalExpenses = computed(() => monthlySummary.value.totalExpenses);

  // Quick lists
  const recentTransactions = computed(() =>
    transactionsList.value.slice(0, transaction_limit.value),
  );

  const todayTransactions = computed(() =>
    transactionsList.value
      .filter((t) => useIsToday(new Date(t.created_at)))
      .slice(0, transaction_limit.value),
  );

  // Grouping logic
  const groupTransactionsByDate = (source: Transaction[]) => groupTransactionsByDateRule(source);

  const groupedTransactions = computed(() => groupTransactionsByDate(transactionsList.value));

  // Data periode sebelumnya (sumber untuk perbandingan bulan lalu)
  const lastMonthTransactions = computed(() =>
    filterTransactionsInPeriod(previousMonthData.value, previousPeriod.value),
  );

  const lastMonthExpenses = computed(() => sumTransactionExpenses(lastMonthTransactions.value));

  // Actions
  const getTransactionsWithCategory = async (params: {
    category_type_filter: string;
    page_limit?: number;
  }) => {
    if (!user.value) return;
    try {
      const transactions = await listTransactionsUseCase.execute({
        userId: user.value.id,
        categoryTypeFilter: params.category_type_filter,
        pageLimit: params.page_limit,
      });

      transactionsList.value = transactions;

      if (params.category_type_filter === "all") {
        summaryTransactions.value = transactions;
      }

      return { data: transactions };
    } catch (err) {
      return err;
    }
  };

  const getSumTransactionCategory = async () => {
    if (!user.value) return;
    try {
      const data = await getCategorySummaryUseCase.execute();
      transactionByCategory.value = data || [];
      return data;
    } catch {
      return null;
    }
  };

  const get_transactions_by_month = async () => {
    if (!user.value) return;
    try {
      const data = await getMonthlySumsUseCase.execute();
      transactionByMonth.value = (data || []).map((m) => ({
        ...m,
        amountFormatted: useFormatPriceIntl(m.total_amount),
      }));
      return data;
    } catch {
      return null;
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!user.value) return;
    try {
      await deleteTransactionUseCase.execute({ id });

      transactionsList.value = transactionsList.value.filter((t) => String(t.id) !== String(id));
      summaryTransactions.value = summaryTransactions.value.filter(
        (t) => String(t.id) !== String(id),
      );
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err) };
    }
  };

  const updateTransactionWallet = async (id: string, newWalletId: string) => {
    if (!user.value) return;
    try {
      const result = await updateTransactionWalletUseCase.execute({ id, newWalletId });

      if (!result.changed) {
        return { success: true, message: result.message };
      }

      transactionsList.value = transactionsList.value.map((t) =>
        String(t.id) === String(id) ? { ...t, wallet_id: newWalletId } : t,
      );
      summaryTransactions.value = summaryTransactions.value.map((t) =>
        String(t.id) === String(id) ? { ...t, wallet_id: newWalletId } : t,
      );
      if (transactionDetail.value && String(transactionDetail.value.id) === String(id)) {
        transactionDetail.value = { ...transactionDetail.value, wallet_id: newWalletId };
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err) };
    }
  };

  const fetchTransactionsByPeriod = async (period: { start: Date; end: Date }) => {
    try {
      return await getTransactionsByPeriodUseCase.execute({ period });
    } catch (error) {
      console.error("Error fetching transactions by period:", error, period);
      return [];
    }
  };

  const getTransactionsCurrentMonth = async () => {
    if (!user.value) return [];

    currentMonthData.value = await fetchTransactionsByPeriod(currentPeriod.value);
    return currentMonthData.value;
  };

  const getPreviousMonthTransactions = async () => {
    if (!user.value) return [];

    previousMonthData.value = await fetchTransactionsByPeriod(previousPeriod.value);
    return previousMonthData.value;
  };

  const addTransactions = async (transactionData: {
    wallet_id: string;
    category_id: number;
    amount: number;
    notes?: string;
  }) => {
    if (!user.value) {
      throw new Error("User must be logged in");
    }

    try {
      const data = await addTransactionUseCase.execute({
        userId: user.value.id,
        walletId: transactionData.wallet_id,
        categoryId: transactionData.category_id,
        amount: transactionData.amount,
        notes: transactionData.notes,
      });

      await getTransactionsCurrentMonth();
      await getPreviousMonthTransactions();

      return { success: true, transactionId: data, message: "Transaction added successfully" };
    } catch (err) {
      return { success: false, error: getErrorMessage(err), message: "Failed to add transaction" };
    }
  };

  const getTransactionsWithCategoryById = async (id: string) => {
    if (!user.value) return;

    try {
      const data = await getTransactionDetailUseCase.execute({ id });
      transactionDetail.value = data[0] || null;
      return data;
    } catch (err) {
      console.error("Error fetching transactions with categories:", err);
      return err;
    }
  };

  const filterTransactionsByType = (type: "income" | "expenses" | "all") => {
    return filterTransactionsByTypeRule(transactionsList.value, type);
  };

  const getTransactionsByWalletId = async (walletId: string) => {
    if (!user.value) return;

    try {
      const data = await getTransactionsByWalletUseCase.execute({ walletId });
      const result = groupTransactionsByDate(data || []);
      walletTransactions.value = result || [];
      return result;
    } catch (err) {
      return {
        success: false,
        error: getErrorMessage(err),
        message: "Failed to get transactions by wallet id",
      };
    }
  };

  return {
    transactions: transactionsList,
    loading,
    income,
    expenses,
    balance,
    todayTransactions,
    recentTransactions,
    groupedTransactions,
    transactionByCategory,
    transactionByMonth,
    transactionDetail,
    walletTransactions,
    summaryTransactions,
    monthlySummary,
    lastMonthTransactions,
    lastMonthExpenses,
    aiResponse,
    aiLoading,
    isCreateOpen,
    totalIncomes,
    totalExpenses,
    getSumTransactionCategory,
    get_transactions_by_month,
    getTransactionsWithCategory,
    deleteTransaction,
    updateTransactionWallet,
    getTransactionsCurrentMonth,
    getPreviousMonthTransactions,
    addTransactions,
    getTransactionsWithCategoryById,
    getTransactionsByWalletId,
    filterTransactionsByType,
    currentMonthData,
    previousMonthData,
  };
});

export { useTransactionsStore };
