import { createFileRoute } from '@tanstack/react-router';

import { MobileEditBudget } from '#features/mobile/MobileEditBudget';

export const Route = createFileRoute('/_app/budget/edit')({
  component: MobileEditBudget,
});
