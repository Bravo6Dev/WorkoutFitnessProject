import { useId, useState, type ReactNode } from 'react';
import { ButtonBase, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { touchTarget } from '../../../theme';

export interface MenuAction {
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
}

/** A square trigger that opens the reorder and removal actions for one item. */
export function ActionMenu({ label, focusId, disabled, actions, children }: {
  label: string;
  focusId: string;
  disabled?: boolean;
  actions: MenuAction[];
  children: ReactNode;
}) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <ButtonBase aria-label={label} aria-haspopup="menu" aria-expanded={Boolean(anchor)} aria-controls={anchor ? id : undefined}
        data-focus={focusId} disabled={disabled} onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ width: touchTarget, height: touchTarget, flexShrink: 0, borderRadius: 1, color: 'text.secondary', gap: 0.25, fontWeight: 700, '&:hover': { bgcolor: 'background.raised', color: 'text.primary' } }}>
        {children}
      </ButtonBase>
      <Menu id={id} anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {actions.map((action) => (
          <MenuItem key={action.label} disabled={action.disabled} sx={{ color: action.danger ? 'error.main' : undefined }}
            onClick={() => { setAnchor(null); action.onClick(); }}>
            <ListItemIcon sx={{ color: 'inherit' }}>{action.icon}</ListItemIcon>
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
