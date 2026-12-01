import { formatMoney } from '#lib/format';

/** Minimal stand-in for desktop-client's useFormat: cents → display money. */
export function useFormat() {
  return (value: number, type?: 'financial' | 'financial-no-decimals') => {
    const text = formatMoney(value);
    return type === 'financial-no-decimals'
      ? text.replace(/[.,]00$/, '')
      : text;
  };
}
