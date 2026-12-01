/** Sheet values that decide which To Budget actions apply (desktop ToBudgetMenu rules). */
export type ToBudgetSheetValues = {
  toBudget: number;
  /** `buffered-selected`: what is actually held for next month (manual, else auto). */
  forNextMonth: number;
  /** `buffered`: manual hold. */
  manualBuffered: number;
  /** `buffered-auto`: income categories set to roll over ("auto hold"). */
  autoBuffered: number;
};

export type ToBudgetAction =
  | 'transfer'
  | 'hold'
  | 'cover'
  | 'disable-auto-hold'
  | 'reset-hold';

export function toBudgetActions({
  toBudget,
  forNextMonth,
  manualBuffered,
  autoBuffered,
}: ToBudgetSheetValues): ToBudgetAction[] {
  const actions: ToBudgetAction[] = [];
  if (toBudget > 0) actions.push('transfer');
  if (autoBuffered === 0 && toBudget > 0) actions.push('hold');
  if (toBudget < 0) actions.push('cover');
  if (forNextMonth > 0 && manualBuffered === 0) {
    actions.push('disable-auto-hold');
  }
  if (forNextMonth > 0 && manualBuffered !== 0) actions.push('reset-hold');
  return actions;
}

/** Read the To Budget sheet values from a month's cell getter. */
export function toBudgetSheetValues(
  get: (name: string) => number,
): ToBudgetSheetValues {
  return {
    toBudget: get('to-budget'),
    forNextMonth: get('buffered-selected'),
    manualBuffered: get('buffered'),
    autoBuffered: get('buffered-auto'),
  };
}
