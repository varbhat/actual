// Category and category-group mutations.
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { send } from './backend';

function useCategoryMutation<V>(fn: (v: V) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useCategoryActions() {
  return {
    createCategory: useCategoryMutation(
      (v: { name: string; groupId: string; isIncome?: boolean }) =>
        send('category-create', v),
    ),
    updateCategory: useCategoryMutation(
      (v: {
        id: string;
        name?: string;
        hidden?: boolean;
        group?: string;
        is_income?: boolean;
      }) => send('category-update', v as never),
    ),
    deleteCategory: useCategoryMutation(
      (v: { id: string; transferId?: string | null }) =>
        send('category-delete', v),
    ),
    moveCategory: useCategoryMutation(
      (v: { id: string; groupId: string; targetId: string | null }) =>
        send('category-move', v),
    ),
    createGroup: useCategoryMutation(
      (v: { name: string; isIncome?: boolean }) =>
        send('category-group-create', v),
    ),
    updateGroup: useCategoryMutation(
      (v: { id: string; name?: string; hidden?: boolean }) =>
        send('category-group-update', v as never),
    ),
    deleteGroup: useCategoryMutation(
      (v: { id: string; transferId?: string | null }) =>
        send('category-group-delete', v),
    ),
    moveGroup: useCategoryMutation(
      (v: { id: string; targetId: string | null }) =>
        send('category-group-move', v),
    ),
  };
}
