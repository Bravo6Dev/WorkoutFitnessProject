import { ButtonBase } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { Check } from 'lucide-react';

const tick = keyframes`0% { transform: scale(.8); } 55% { transform: scale(1.12); } 100% { transform: scale(1); }`;

export function CheckButton({ checked, label, onClick, disabled, size = 48, focusId }: {
  checked: boolean;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  size?: number;
  focusId: string;
}) {
  return (
    <ButtonBase role="checkbox" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onClick} data-focus={focusId}
      sx={{
        width: size, height: size, borderRadius: 1, border: 2,
        borderColor: checked ? 'primary.main' : 'control', bgcolor: checked ? 'primary.main' : 'transparent', color: checked ? 'primary.contrastText' : 'control',
        transition: 'background-color 140ms, border-color 140ms', animation: checked ? `${tick} 260ms cubic-bezier(.2, .8, .2, 1)` : 'none',
        '&:hover': { borderColor: checked ? 'primary.main' : 'text.primary' },
        '& .lucide': { width: size > 50 ? 28 : 22, height: size > 50 ? 28 : 22, strokeWidth: checked ? 3 : 2 },
      }}>
      <Check aria-hidden />
    </ButtonBase>
  );
}
