import { useEffect, useState } from 'react';

import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { AppEffects } from '#components/shell/AppEffects';
import { CommandBar } from '#components/shell/CommandBar';
import { FloatingSidebar } from '#components/shell/FloatingSidebar';
import { GlobalKeys } from '#components/shell/GlobalKeys';
import { ShortcutsHelp } from '#components/shell/ShortcutsHelp';
import { Sidebar } from '#components/shell/Sidebar';
import { Tour } from '#components/shell/Tour';
import { Toaster } from '#components/ui/Toast';
import { AddAccountDialog } from '#features/accounts/AddAccountDialog';
import { MobileShell } from '#features/mobile/MobileShell';
import { ensureBudgetOpen } from '#lib/budget-file';
import { useGlobalPrefs, useSyncedPref, useSyncedPrefs } from '#lib/prefs';
import { useApplyTheme } from '#lib/theme';
import { useIsNarrow } from '#lib/useIsNarrow';

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context }) => {
    const open = await ensureBudgetOpen(context.queryClient);
    if (!open) throw redirect({ to: '/budgets' });
  },
  component: AppLayout,
});

function AppLayout() {
  useApplyTheme();
  const [privacy] = useSyncedPref('isPrivacyEnabled');
  // On <html>, not the layout div: popovers, dialogs and chart tooltips
  // render in portals outside the layout.
  useEffect(() => {
    document.documentElement.dataset.privacy = String(privacy === 'true');
    return () => {
      delete document.documentElement.dataset.privacy;
    };
  }, [privacy]);
  const [addingAccount, setAddingAccount] = useState(false);
  // Formatting prefs are applied globally (setNumberFormat); remount pages so amounts re-render.
  const prefs = useSyncedPrefs();
  const formatKey = `${prefs.numberFormat}|${prefs.hideFraction}|${prefs.dateFormat}|${prefs.firstDayOfWeekIdx}|${prefs.defaultCurrencyCode}|${prefs.currencySymbolPosition}|${prefs.currencySpaceBetweenAmountAndSymbol}`;
  const narrow = useIsNarrow();
  const floatingSidebar = !!useGlobalPrefs().floatingSidebar;
  if (narrow) {
    return (
      <div>
        <MobileShell>
          <div key={formatKey} className="flex min-h-0 flex-1 flex-col">
            <Outlet />
          </div>
        </MobileShell>
        <ShortcutsHelp />
        <Toaster />
        <AppEffects />
      </div>
    );
  }
  return (
    <div className="flex h-dvh overflow-hidden">
      {floatingSidebar ? (
        <FloatingSidebar>
          <Sidebar onAddAccount={() => setAddingAccount(true)} />
        </FloatingSidebar>
      ) : (
        <Sidebar onAddAccount={() => setAddingAccount(true)} />
      )}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">
        <div key={formatKey} className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </div>
      </main>
      <AddAccountDialog
        opened={addingAccount}
        onClose={() => setAddingAccount(false)}
      />
      <ShortcutsHelp />
      <GlobalKeys />
      <Toaster />
      <AppEffects />
      <CommandBar />
      <Tour />
    </div>
  );
}
