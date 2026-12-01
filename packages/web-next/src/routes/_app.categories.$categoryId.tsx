import * as monthUtils from '@actual-app/core/shared/months';
import { createFileRoute } from '@tanstack/react-router';

import { MobileCategoryPage } from '#features/mobile/MobileCategoryPage';

export const Route = createFileRoute('/_app/categories/$categoryId')({
  validateSearch: (s: Record<string, unknown>): { month?: string } =>
    typeof s.month === 'string' ? { month: s.month } : {},
  component: function Category() {
    const { categoryId } = Route.useParams();
    const { month } = Route.useSearch();
    return (
      <MobileCategoryPage
        categoryId={categoryId}
        month={month ?? monthUtils.currentMonth()}
      />
    );
  },
});
