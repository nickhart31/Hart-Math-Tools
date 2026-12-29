import './desk.component.css';

/**
 * Hand-drawn math, for the loose papers under the menu. What's near the edges is what shows. The
 * handwriting differs between devices, so a mark that belongs to some text is part of that text.
 */
const NOTES = [
  // a yellow legal pad
  <svg key='pad' className='note-pad' viewBox='0 0 300 390'>
    <path className='note-margin' d='M44 0V390M48 0V390'/>
    <text x='58' y='52'>7 × 8 = 56</text>
    <text x='58' y='92'>6 × 7 = <tspan className='note-struck'>48</tspan> <tspan className='note-red'>42!</tspan></text>
    <text x='56' y='146'>12 + ? = 20</text>
    <ellipse className='note-pen' cx='116' cy='178' rx='25' ry='18' transform='rotate(-8 116 178)'/>
    <text x='106' y='188'>8</text>
    <text x='58' y='240'>9² = 81</text>
    <text x='58' y='278'>√81 = 9</text>
    <path className='note-pen' d='M58 290C90 286 130 293 160 287'/>
    <text x='56' y='338'>so 3 × 9 + 4</text>
    <text x='72' y='374'>= 31</text>
  </svg>,
  // graph paper
  <svg key='graph' className='note-graph' viewBox='0 0 300 390'>
    <path className='note-pen' d='M168 40V176M100 158H284M162 50 168 38 174 50M274 152 286 158 274 164'/>
    <path className='note-pen note-red' d='M122 52C140 190 200 190 222 50'/>
    <text x='292' y='34' textAnchor='end'>y = x²</text>
    <path className='note-pen' d='M190 226V322H262ZM190 310H202V322'/>
    <text x='168' y='282'>4</text><text x='218' y='348'>3</text><text x='234' y='270'>5</text>
    <text x='288' y='380' textAnchor='end'>9 + 16 = 25</text>
    <text x='20' y='240'>a² + b²</text>
  </svg>,
  // a plain scrap, with a long division
  <svg key='scrap' className='note-scrap' viewBox='0 0 300 250'>
    <text x='34' y='76'>4</text><path className='note-pen' d='M54 50C62 62 61 76 54 86M55 50C80 46 104 51 128 47'/>
    <text x='68' y='76'>96</text><text x='68' y='40'>24</text>
    <text x='52' y='108'>−8</text><path className='note-pen' d='M54 116H100'/><text x='70' y='144'>16</text>
    <text x='150' y='96'>π ≈ 3.14</text>
    <path className='note-pen' d='M212 128A30 30 0 1 0 213 128M212 158 238 144'/>
    <text x='28' y='196'>2 + 2 = 4 <tspan className='note-red'>✓</tspan></text>
    <text x='28' y='234'>10 − 3 × 2 = 4</text>
  </svg>,
];

export const MathNote = ({which}: {which: number}) => <div aria-hidden>{NOTES[which]}</div>;

/** The barrel's stripes move as it rolls in, so it turns rather than slides. */
export const Pencil = () => (
  <div className='pencil' aria-hidden>
    <i className='pencil-eraser'/><i className='pencil-band'/><i className='pencil-barrel'/><i className='pencil-tip'/>
  </div>
);

export const Pen = () => (
  <div className='pencil pencil--pen' aria-hidden>
    <i className='pencil-barrel'/><i className='pencil-band'/><i className='pencil-barrel pencil-grip'/><i className='pencil-tip'/>
  </div>
);
