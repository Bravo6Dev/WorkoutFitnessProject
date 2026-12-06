import Add from '@mui/icons-material/Add';
import { Box, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/EmptyState';
import { PageHeader } from '../../../components/PageHeader';
import { RoutineLoadState } from '../components/RoutineLoadState';
import { useRoutineList } from '../hooks/useRoutineQuery';

export function RoutineListScreen() {
  const { data, error, retry } = useRoutineList();

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Routines" />
      <Box>
        <Button component={Link} to="/routines/new" variant="contained" startIcon={<Add />}>Create routine</Button>
      </Box>
      {!data ? <RoutineLoadState error={error} retry={retry} /> : data.length === 0 ? (
        <EmptyState message="No routines yet. Choose Create routine to plan your exercises and target sets." />
      ) : (
        <TableContainer sx={{ bgcolor: 'background.paper' }}>
          <Table size="small" aria-label="Your routines" sx={{ tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell>Routine</TableCell>
                <TableCell align="right" sx={{ width: { xs: 88, sm: 120 } }}>Exercises</TableCell>
                <TableCell align="right" sx={{ width: { xs: 62, sm: 96 } }}>Sets</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((routine) => (
                <TableRow key={routine.id}>
                  <TableCell component="th" scope="row" sx={{ py: 0.5 }}>
                    <Button component={Link} to={`/routines/${routine.id}`} sx={{ px: 0, textAlign: 'left', justifyContent: 'flex-start', overflowWrap: 'anywhere', maxWidth: '100%' }}>
                      {routine.name}
                    </Button>
                    {routine.description && <Typography variant="body2" color="text.secondary" noWrap sx={{ pb: 1 }}>{routine.description}</Typography>}
                  </TableCell>
                  <TableCell align="right">{routine.exerciseCount}</TableCell>
                  <TableCell align="right">{routine.setCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  );
}
