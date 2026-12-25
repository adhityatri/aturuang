import type { Category, CategoryType } from "~/domain/entities/category";

export const useCategory = defineStore("category-store", () => {
  const { user, listCategories, createCategory } = useCategoryUseCases();

  const categories = ref<Category[]>([]);
  const isLoading = ref(false);

  const getCategoryByType = async (type: CategoryType) => {
    try {
      isLoading.value = true;
      categories.value = await listCategories.execute({ type });
    } catch (error) {
      console.log(error);
    } finally {
      isLoading.value = false;
    }
  };

  const selectedCategory = ref<Category>();
  const itemList = computed(() =>
    categories.value?.map((item) => {
      return {
        label: item.name,
        icon: item.icon,
        id: item.id,
        category: item.type,
        created_at: item.created_at,
      };
    }),
  );

  const insert = async (item: { name: string; type: CategoryType; icon: string }) => {
    const userId = user.value?.id;
    if (!userId) {
      return { data: null, error: new Error("User belum login") };
    }

    try {
      const data = await createCategory.execute({
        userId,
        category: item,
      });
      categories.value.unshift(data);
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  return { categories, itemList, isLoading, getCategoryByType, selectedCategory, insert };
});
