import { createFileRoute } from '@tanstack/react-router';

import { BudgetPage } from '#features/budget/BudgetPage';
import { MobileBudget } from '#features/mobile/MobileBudget';
import { writeLocal } from '#lib/ui-state';
import { useIsNarrow } from '#lib/useIsNarrow';

export const Route = createFileRoute('/_app/budget/$month')({
  beforeLoad: ({ params }) => writeLocal('budget.startMonth', params.month),
  component: function Budget() {
    const { month } = Route.useParams();
    return useIsNarrow() ? (
      <MobileBudget month={month} />
    ) : (
      <BudgetPage month={month} />
    );
  },
});
