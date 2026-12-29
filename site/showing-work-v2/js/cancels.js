// Which terms cancel when the same thing is added to or subtracted from both sides. No DOM, unit tested.
import { SIDES, columns } from '../../showing-work/js/work.js';

/** The pairs in an operation that add to 0: { side, i }, where i is the column. */
export function canceled(line) {
  const { op } = line;
  if (op?.move !== '+' && op?.move !== '-') return [];
  return SIDES.flatMap((side) => {
    const cols = columns(line[side], line.literal);
    return op.cells[side].filter(({ i, t }) => cols[i]?.k === t.k && cols[i].v.p * t.v.q === -t.v.p * cols[i].v.q).map(({ i }) => ({ side, i }));
  });
}
