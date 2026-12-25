import type { Budget, CreateBudgetInput } from "~/domain/entities/budget";
import type { UpdateBudgetPayload } from "~/domain/ports/budget.repository";

export const useBudgets = defineStore("budgets-store", () => {
  const { user, listBudgets, createBudget, updateBudget } = useBudgetUseCases();

  const budgets = ref<Budget[] | null>(null);

  const getBudgetsByUserId = async () => {
    if (!user.value?.id) {
      return;
    }

    budgets.value = await listBudgets.execute({ userId: user.value.id });
  };

  const insertBudget = async (budget: CreateBudgetInput) => {
    const data = await createBudget.execute(budget);

    await getBudgetsByUserId();
    return data;
  };

  const update = async (payload: UpdateBudgetPayload) => {
    if (!user.value?.id) {
      return;
    }

    const data = await updateBudget.execute({
      userId: user.value.id,
      payload,
    });

    await getBudgetsByUserId();
    return { data, error: null };
  };

  const isBudgetOpen = shallowRef<boolean>(false);

  const firstBudget = computed(() => budgets?.value?.[0] ?? null);
  const budgetAmount = computed(() => firstBudget.value?.amount ?? 0);
  const budgetResetDate = computed(() => firstBudget.value?.monthly_start ?? "1");

  return {
    budgets,
    isBudgetOpen,
    getBudgetsByUserId,
    insertBudget,
    update,
    budgetAmount,
    budgetResetDate,
  };
});
