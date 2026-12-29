import {useEffect, useRef, useState} from 'react';
import MathControl from './math-control.component';
import Icon from './icon.component';
import {reducedMotion} from './motion';
import './title-screen.component.css';
import {startSound} from './sound';
import {GAME_VERSION} from './version';

/** The game's name until the logo art arrives. */
export const GAME_TITLE = 'Dawnward';

/** How long the sunrise flash takes to fill the screen before the save slots appear. */
export const TITLE_EXIT_MS = 650;

interface IProps {
  readonly onStart: () => void;
}

/** The first screen: the three heroes on a hilltop at sunrise, the title and a start button. */
export default function TitleScreen({onStart}: IProps) {
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (leaving) { return; }
    startSound();
    if (reducedMotion()) { onStart(); return; }
    setLeaving(true);
    timer.current = window.setTimeout(onStart, TITLE_EXIT_MS);
  };

  return (
    <div className={`run title-screen${leaving ? ' title-screen-leaving' : ''}`}>
      <div className='title-screen-side'>
        {/* placeholder for the title logo image */}
        <h1 className='title-screen-logo'>{GAME_TITLE}</h1>
        <p className='title-screen-tagline'>A math card battle</p>
        {/* eslint-disable-next-line no-restricted-syntax -- one-off: the title screen's Start plaque */}
        <button className='title-screen-start' aria-disabled={leaving} onClick={start}>
          <Icon name='play'/> Start
        </button>
      </div>
      <MathControl labelled/>
      <a className='title-screen-home' href='../'><Icon name='back'/> Hart Math Tools</a>
      <div className='title-screen-corner'>
        <p className='title-screen-version'>v{GAME_VERSION}</p>
      </div>
      <div className='title-screen-sunrise' aria-hidden/>
    </div>
  );
}
