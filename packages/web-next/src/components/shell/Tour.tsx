import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trans, useTranslation } from 'react-i18next';

// Actual's guided tour: highlights parts of the budget screen one at a time.
import { useNavigate } from '@tanstack/react-router';

import { Button } from '#components/ui/Button';
import { dismissToast, toast } from '#components/ui/Toast';

import { setTourStep, startTour, useTourStep } from './tourStore';

const SEEN = 'tour.introSeen';
const OFFER = 'tour-offer';

export function Tour() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const step = useTourStep();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const steps = [
    {
      target: 'sidebar',
      title: t('Navigation'),
      body: t(
        'Move between your budget, reports, schedules and accounts here. Each account shows its balance.',
      ),
    },
    {
      target: 'month-picker',
      title: t('Months'),
      body: t(
        'Pick the month you are budgeting. Use the arrows (or ← and →) to move between months.',
      ),
    },
    {
      target: 'budget-summary',
      title: t('To Budget'),
      body: t(
        'This is money that has not been given a job yet. Budget it into categories until it reaches zero.',
      ),
    },
    {
      target: 'budget-table',
      title: t('Your categories'),
      body: t(
        'Type an amount in Budgeted to fund a category. Spent shows what went out this month, and Balance is what is left.',
      ),
    },
    {
      target: 'category',
      title: t('Category details'),
      body: t(
        'Click a category to see its details, notes and quick budgeting actions on the right.',
      ),
    },
    {
      target: 'help-menu',
      title: t('Help'),
      body: t(
        'Find the documentation, community support and keyboard shortcuts here. You can restart this tour from the command bar (Ctrl/Cmd+K).',
      ),
    },
  ];
  const [offering, setOffering] = useState(false);
  // Offer the tour once, the first time the app opens.
  useEffect(() => {
    if (window.innerWidth < 768) return; // the tour points at the desktop layout
    try {
      if (localStorage.getItem(SEEN)) return;
      localStorage.setItem(SEEN, 'true');
    } catch {
      return;
    }
    setOffering(true);
  }, []);
  // The offer sits where the register's bulk-action bar appears: step aside
  // while a selection bar is shown and come back once it's gone.
  useEffect(() => {
    if (!offering) return;
    let shown = false;
    const sync = () => {
      const busy = !!document.querySelector('[data-selection-bar]');
      if (busy && shown) {
        dismissToast(OFFER);
        shown = false;
      } else if (!busy && !shown) {
        toast(t('New here? Take a quick tour of the budget.'), {
          sticky: true,
          id: OFFER,
          action: {
            label: t('Take a tour'),
            run: () => {
              setOffering(false);
              startTour();
            },
          },
          onClose: () => setOffering(false),
        });
        shown = true;
      }
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [offering, t]);
  useEffect(() => {
    if (step == null) return;
    if (step === 0 && !document.querySelector('[data-tour="budget-table"]')) {
      void navigate({ to: '/budget' });
    }
    const update = () =>
      setRect(
        document
          .querySelector(`[data-tour="${steps[step]?.target}"]`)
          ?.getBoundingClientRect() ?? null,
      );
    const id = window.setInterval(update, 250);
    update();
    return () => window.clearInterval(id);
    // steps are derived from t and stable per language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  if (step == null) return null;
  const s = steps[step];
  const pad = 6;
  const cardTop = rect
    ? rect.bottom + 180 < window.innerHeight
      ? rect.bottom + 12
      : Math.max(12, rect.top - 172)
    : window.innerHeight / 2 - 80;
  const cardLeft = rect
    ? Math.min(window.innerWidth - 336, Math.max(12, rect.left))
    : window.innerWidth / 2 - 160;
  return createPortal(
    <div className="fixed inset-0 z-[480]">
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-xl ring-4 ring-primary"
          style={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgb(13 14 36 / 0.45)',
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-scrim" />
      )}
      <div
        role="dialog"
        aria-label={s.title}
        className="absolute w-80 rounded-2xl bg-canvas p-4 text-ink shadow-dialog"
        style={{ top: cardTop, left: cardLeft }}
      >
        <div className="text-[12px] font-semibold text-ink-muted">
          {t('Step {{n}} of {{total}}', { n: step + 1, total: steps.length })}
        </div>
        <h2 className="mt-1 text-lg font-bold">{s.title}</h2>
        <p className="mt-1 text-[14px] text-ink-muted">{s.body}</p>
        <div className="mt-3 flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setTourStep(null)}>
            <Trans>Skip tour</Trans>
          </Button>
          <span className="ml-auto" />
          {step > 0 && (
            <Button size="sm" onClick={() => setTourStep(step - 1)}>
              <Trans>Back</Trans>
            </Button>
          )}
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              setTourStep(step + 1 < steps.length ? step + 1 : null)
            }
          >
            {step + 1 < steps.length ? (
              <Trans>Next</Trans>
            ) : (
              <Trans>Done</Trans>
            )}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
