import type { Widget } from '#features/reports/dashboard';

import { WidgetContent } from './WidgetContent';
import { WidgetErrorBoundary } from './WidgetErrorBoundary';

/**
 * Body of one dashboard card. A widget that throws shows desktop's
 * "This widget has failed to load." instead of breaking the dashboard.
 */
export function WidgetBody({
  widget,
  height,
}: {
  widget: Widget;
  height: number;
}) {
  return (
    <WidgetErrorBoundary resetKey={widget}>
      <WidgetContent widget={widget} height={height} />
    </WidgetErrorBoundary>
  );
}
