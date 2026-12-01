import { createFileRoute } from '@tanstack/react-router';

import { ReorderCategoriesPage } from '#features/mobile/ReorderCategoriesPage';

export const Route = createFileRoute('/_app/budget/reorder')({
  component: ReorderCategoriesPage,
});
