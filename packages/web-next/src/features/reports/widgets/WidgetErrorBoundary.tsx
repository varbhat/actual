import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Trans } from 'react-i18next';

import { TriangleAlert } from 'lucide-react';

type Props = {
  children: ReactNode;
  /** When this changes (e.g. the widget's meta is edited), try rendering again. */
  resetKey?: unknown;
};
type State = { failed: boolean; resetKey?: unknown };

/**
 * Per-widget error boundary (desktop's Overview wraps each widget in one).
 * React error boundaries must be class components.
 */
export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: Props, state: State): State | null {
    if (props.resetKey !== state.resetKey) {
      return { failed: false, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // oxlint-disable-next-line no-console
    console.error('Widget failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 py-6 text-center text-[13px] text-ink-muted">
        <TriangleAlert className="size-5 text-danger" />
        <Trans>This widget has failed to load.</Trans>
      </div>
    );
  }
}
