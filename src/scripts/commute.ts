import { setupCalc } from './calc-ui';
import { commuteLines, type CommuteStrings } from '../lib/views';

setupCalc<CommuteStrings>('commute', commuteLines);
