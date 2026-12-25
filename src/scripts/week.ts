import { setupCalc } from './calc-ui';
import { weekLines, type WeekStrings } from '../lib/views';

setupCalc<WeekStrings>('week', weekLines);
