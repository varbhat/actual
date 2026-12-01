import { Segmented } from '#components/ui/Segmented';

/** Monte Carlo view switcher, on the shared Mantine SegmentedControl. */
export function SegmentTabs<V extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: V;
  options: Array<[V, string]>;
  onChange: (v: V) => void;
  label: string;
}) {
  return (
    <Segmented
      label={label}
      value={value}
      onChange={onChange}
      options={options.map(([v, l]) => ({ value: v, label: l }))}
    />
  );
}
