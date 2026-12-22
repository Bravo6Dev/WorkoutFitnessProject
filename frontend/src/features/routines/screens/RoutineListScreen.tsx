import { ChevronRight, Plus } from 'lucide-react';
import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { surface } from '../../../theme';
import { plural } from '../../../utils/formatNumber';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutineList } from '../hooks/useRoutineQuery';

export function RoutineListScreen() {
  const { data, error, retry } = useRoutineList();
  const empty = data?.length === 0;
  const create = (
    <Button component={Link} to="/routines/new" variant="contained" startIcon={<Plus />}>Create routine</Button>
  );

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Routines" action={!empty && create} />
      {!data ? <RoutineLoadState error={error} retry={retry} /> : empty ? (
        <EmptyState message="No routines yet. A routine is a reusable plan of exercises, target sets and rest, ready to start as a workout." action={create} />
      ) : (
        <Box component="ul" aria-label="Your routines" sx={{ ...surface, m: 0, p: 0, listStyle: 'none', overflow: 'hidden', '& > li + li': { borderTop: 1, borderColor: 'divider' } }}>
          {data.map((routine) => (
            <li key={routine.id}>
              <ButtonBase component={Link} to={`/routines/${routine.id}`}
                sx={{ width: 1, gap: 2, px: 2, py: 1.5, justifyContent: 'space-between', textAlign: 'left', '&:hover': { bgcolor: 'background.raised' }, '&.Mui-focusVisible': { outlineOffset: -2 } }}>
                <Box component="span" sx={{ minWidth: 0 }}>
                  <Typography component="span" variant="h3" sx={{ display: 'block', overflowWrap: 'anywhere' }}>{routine.name}</Typography>
                  {routine.description && <Typography component="span" variant="body2" color="text.secondary" noWrap sx={{ display: 'block' }}>{routine.description}</Typography>}
                  <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {plural(routine.exerciseCount, 'exercise')}, {plural(routine.setCount, 'set')}
                  </Typography>
                </Box>
                <Box component="span" sx={{ display: 'flex', color: 'text.secondary' }}><ChevronRight aria-hidden /></Box>
              </ButtonBase>
            </li>
          ))}
        </Box>
      )}
    </Stack>
  );
}
