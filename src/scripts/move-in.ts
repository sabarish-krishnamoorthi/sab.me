import { setupCalc } from './calc-ui';
import { moveInLines, type MoveInStrings } from '../lib/views';

setupCalc<MoveInStrings>('move-in', moveInLines);
