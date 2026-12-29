import './clean-mark.component.css';

const STAR = 'M0-11 3-6.2 8.6-6.9 6.9-1.5 10.7 2.6 5.4 4.3 4.6 9.8 0 6.8-4.6 9.8-5.4 4.3'
  + '-10.7 2.6-6.9-1.5-8.6-6.9-3-6.2Z';

/** The ticked gold star that means "clean": at the end of a line, in its tooltip and on the scorecard. For a viewBox of -12 -12 24 24. */
export default function CleanMark() {
  return (
    <g className='clean-mark'>
      <path className='clean-mark-star' d={STAR}/>
      <path className='clean-mark-tick' d='M-3.6 .2-1 2.8 3.8-2.6'/>
    </g>
  );
}
