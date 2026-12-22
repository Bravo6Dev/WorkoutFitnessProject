import { useId, type ReactNode } from 'react';
import { Box, Dialog, Drawer, IconButton, Stack, Typography, useMediaQuery, type DialogProps } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { X } from 'lucide-react';

/** A task over the current screen: a bottom sheet on phones, a dialog on wider screens. */
export function Sheet({ open, onClose, title, children, action, onEntered }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  onEntered?: () => void;
}) {
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true });
  const titleId = useId();
  const transition: DialogProps['TransitionProps'] = { onEntered };
  const content = (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ pl: 2.5, pr: 1.5, pt: 1.5, pb: 1.5, flexShrink: 0 }}>
        <Typography variant="h2" id={titleId} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{title}</Typography>
        <IconButton aria-label="Close" onClick={onClose} sx={{ width: 44, height: 44, flexShrink: 0, '& .lucide': { width: 24, height: 24 } }}><X /></IconButton>
      </Stack>
      <Box sx={{ px: 2.5, pb: 2.5, overflowY: 'auto', minHeight: 0 }}>{children}</Box>
      {action && <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', flexShrink: 0 }}>{action}</Box>}
    </>
  );
  return phone ? (
    <Drawer anchor="bottom" open={open} onClose={onClose} SlideProps={{ onEntered }}
      slotProps={{ paper: { role: 'dialog', 'aria-modal': true, 'aria-labelledby': titleId, sx: { borderRadius: '16px 16px 0 0', maxHeight: '90dvh' } } as object }}>
      {content}
    </Drawer>
  ) : (
    <Dialog open={open} onClose={onClose} aria-labelledby={titleId} maxWidth="xs" fullWidth TransitionProps={transition}>{content}</Dialog>
  );
}
