export function Keycaps({ keys }: { keys: string[] }) {
  return (
    <span className="ml-auto flex gap-1">
      {keys.map(k => (
        <kbd
          key={k}
          className="min-w-5 rounded-md bg-surface-2 px-1.5 py-0.5 text-center font-sans text-[11px] font-medium text-ink-muted"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}
