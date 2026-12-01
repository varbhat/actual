import { Combobox } from '@mantine/core';

import type { ComboOption } from './Combobox';

export function Option({ option }: { option: ComboOption }) {
  return (
    <Combobox.Option value={option.value}>
      {option.icon}
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
      {option.right}
    </Combobox.Option>
  );
}
