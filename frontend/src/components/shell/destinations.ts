import FitnessCenterOutlined from '@mui/icons-material/FitnessCenterOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import ListAltOutlined from '@mui/icons-material/ListAltOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import PersonOutline from '@mui/icons-material/PersonOutline';

export const mainDestinations = [
  { path: '/', title: 'Workout', icon: FitnessCenterOutlined, message: 'Workout logging is being prepared.' },
  { path: '/library', title: 'Library', icon: MenuBookOutlined, message: 'The exercise library is being prepared.' },
  { path: '/routines', title: 'Routines', icon: ListAltOutlined, message: 'Routine planning is being prepared.' },
  { path: '/history', title: 'History', icon: HistoryOutlined, message: 'Workout history is being prepared.' },
  { path: '/stats', title: 'Stats', icon: BarChartOutlined, message: 'Workout statistics are being prepared.' },
];

export const accountDestination = { path: '/account', title: 'Account', icon: PersonOutline };
