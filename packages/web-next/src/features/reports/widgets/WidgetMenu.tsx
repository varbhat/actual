import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { MoreHorizontal } from 'lucide-react';

import { IconButton } from '#components/ui/IconButton';
import { Menu, MenuDivider, MenuLabel } from '#components/ui/Menu';
import { MenuItem } from '#components/ui/MenuItem';
import { Popover } from '#components/ui/Popover';
import { TextInput } from '#components/ui/TextInput';
import {
  useDashboardActions,
  useDashboardPages,
} from '#features/reports/dashboard';
import type { Widget } from '#features/reports/dashboard';

export function WidgetMenu({
  widget,
  title,
  onEditText,
}: {
  widget: Widget;
  title: string;
  onEditText?: () => void;
}) {
  const { t } = useTranslation();
  const actions = useDashboardActions();
  const { data: pages = [] } = useDashboardPages();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(title);
  const canRename =
    widget.type !== 'markdown-card' && widget.type !== 'custom-report';
  const save = () => {
    actions.updateWidget.mutate({
      id: widget.id,
      meta: { ...(widget.meta ?? {}), name } as never,
    });
    setRenaming(false);
  };
  return (
    <Popover
      opened={renaming}
      onChange={setRenaming}
      width={260}
      target={
        <span>
          <Menu
            position="bottom-end"
            width={220}
            target={
              <IconButton label={t('Widget menu')} size="sm">
                <MoreHorizontal className="size-4" />
              </IconButton>
            }
          >
            {canRename && (
              <MenuItem
                onClick={() => {
                  setName(title);
                  setRenaming(true);
                }}
              >
                <Trans>Rename</Trans>
              </MenuItem>
            )}
            {onEditText && (
              <MenuItem onClick={onEditText}>
                <Trans>Edit content</Trans>
              </MenuItem>
            )}
            {pages.length > 1 && (
              <>
                <MenuLabel>
                  <Trans>Copy to dashboard</Trans>
                </MenuLabel>
                {pages
                  .filter(p => p.id !== widget.dashboard_page_id)
                  .map(p => (
                    <MenuItem
                      key={p.id}
                      onClick={() =>
                        actions.copyWidget.mutate({
                          id: widget.id,
                          targetDashboardPageId: p.id,
                        })
                      }
                    >
                      {p.name}
                    </MenuItem>
                  ))}
              </>
            )}
            <MenuDivider />
            <MenuItem
              danger
              onClick={() => actions.removeWidget.mutate(widget.id)}
            >
              <Trans>Remove</Trans>
            </MenuItem>
          </Menu>
        </span>
      }
    >
      <form
        onSubmit={e => {
          e.preventDefault();
          save();
        }}
      >
        <TextInput
          autoFocus
          aria-label={t('Widget name')}
          value={name}
          onChange={e => setName(e.target.value)}
          onBlur={save}
        />
      </form>
    </Popover>
  );
}
