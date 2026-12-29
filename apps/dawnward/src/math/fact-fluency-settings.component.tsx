import {ReactNode, useState} from 'react';
import GameButton from '../user-interface/game-button.component';
import {clickSound} from '../user-interface/sound';
import './fact-fluency-settings.component.css';
import {changeSettings, chooseMode, readMode, readSettings} from './factFluency';
import {facts, IScore, store} from './factFluencyLib';

const NUMBERS = [{label: 'Positive only', value: false}, {label: 'Positive and negative', value: true}];
const FACTORS = [{label: '1 to 12', value: 12}, {label: '1 to 25', value: 25}];
const MISSING = [
  {label: 'Never', value: 'off'},
  {label: 'About half', value: 'some'},
  {label: 'Every problem', value: 'all'},
] as const;

function readScores() {
  try { return store.loadScores(); } catch { return undefined; }
}

const scoreText = (score: IScore) => (score.done ? `${score.right} of ${score.done} (${store.accuracy(score)}%)` : 'None yet');

function Choice<T>({label, options, chosen, onChoose}: {
  label: string,
  options: readonly {readonly label: ReactNode, readonly value: T, readonly name?: string}[],
  chosen: T,
  onChoose: (value: T) => void,
}) {
  return (
    <div className='fact-choice' role='group' aria-label={label}>
      <h3>{label}</h3>
      <div className='fact-choice-options'>
        {options.map((option, i) => (
          <GameButton
            key={i}
            variant='toggle'
            pressed={option.value === chosen}
            aria-label={option.name}
            onClick={() => { clickSound(); onChoose(option.value); }}
          >
            {option.label}
          </GameButton>
        ))}
      </div>
    </div>
  );
}

/** Which facts to practice, and Fact Fluency's own settings and scores. A choice saves at once. */
export default function FactFluencySettings() {
  const [mode, setMode] = useState(readMode);
  const [settings, setSettings] = useState(readSettings);
  const [scores] = useState(readScores);
  const change = (next: Parameters<typeof changeSettings>[0]) => { changeSettings(next); setSettings(readSettings()); };

  return (
    <>
      <Choice
        label='Practice'
        options={facts.MODES.map(({id, name, ops}) => ({label: ops.map((op) => facts.OPS[op].symbol).join(' '), name, value: id}))}
        chosen={mode.id}
        onChoose={(id) => { chooseMode(id); setMode(readMode()); }}
      />
      <p className='fact-mode-name' aria-live='polite'>{mode.name}</p>
      <Choice label='Numbers' options={NUMBERS} chosen={settings.negatives} onChoose={(negatives) => change({negatives})}/>
      <Choice label='× and ÷ factors' options={FACTORS} chosen={settings.factorMax} onChoose={(factorMax) => change({factorMax})}/>
      <Choice
        label='Missing numbers, like 7 × ☐ = 56'
        options={MISSING}
        chosen={settings.missing}
        onChoose={(missing) => change({missing})}
      />
      {scores && (
        <div className='fact-scores'>
          <h3>Correct so far</h3>
          <ul>
            {(['add', 'sub', 'mul', 'div'] as const).map((op) => (
              <li key={op}><span>{facts.OPS[op].name}</span> <strong>{scoreText(scores[op])}</strong></li>
            ))}
          </ul>
        </div>
      )}
      <p className='fact-note'>These settings and scores are shared with the Fact Fluency tool on this device.</p>
    </>
  );
}
