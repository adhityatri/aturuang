import { CreateCategory } from "~/application/category/create-category";
import { ListCategories } from "~/application/category/list-categories";
import { SupabaseCategoryRepository } from "~/infrastructure/remote/supabase/supabase-category.repository";

/**
 * Composition root untuk modul categories.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useCategoryUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseCategoryRepository(client);

  return {
    user,
    listCategories: new ListCategories(repository),
    createCategory: new CreateCategory(repository),
  };
};
