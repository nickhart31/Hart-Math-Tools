import FactFluencySettings from './fact-fluency-settings.component';
import {facts, IFact, IFactSettings, IMode, store} from './factFluencyLib';
import {BLANK, IMath, IProblem} from './IMath';

/** Which of Fact Fluency's practice modes the game asks. The rest of the settings are Fact Fluency's own. */
export const MODE_KEY = 'dawnward-math/mode';
export const DEFAULT_MODE = 'mul';

const modeById = (id?: string | null): IMode | undefined => facts.MODES.find((mode) => mode.id === id);

// where the browser blocks storage, a choice still lasts until the page is closed
let unsavedMode: IMode | undefined;
let unsavedSettings: IFactSettings | undefined;

/** Runs something that touches localStorage, which throws where the browser blocks it. */
function tryStorage<T>(action: () => T): T | undefined {
  try { return action(); } catch { return undefined; }
}

export function readMode(): IMode {
  return unsavedMode ?? modeById(tryStorage(() => localStorage.getItem(MODE_KEY))) ?? modeById(DEFAULT_MODE)!;
}

export function chooseMode(id: string): void {
  const mode = modeById(id);
  if (!mode) { return; }
  unsavedMode = tryStorage(() => { localStorage.setItem(MODE_KEY, id); return true; }) ? undefined : mode;
}

/** A link can pick the facts, as Fact Fluency's practice links do: dawnward/?mode=add-sub. */
export function applyModeFromLink(search: string): void {
  const id = new URLSearchParams(search).get('mode');
  if (id) { chooseMode(id); }
}

export const readSettings = (): IFactSettings => unsavedSettings ?? tryStorage(() => store.loadSettings()) ?? store.DEFAULTS;

export function changeSettings(change: Partial<IFactSettings>): void {
  const settings = {...readSettings(), ...change};
  unsavedSettings = tryStorage(() => store.saveSettings(settings)) ? undefined : settings;
}

interface IFactProblem extends IProblem { readonly fact: IFact }
const factOf = (problem?: IProblem): IFact | undefined => (problem as IFactProblem | undefined)?.fact;

/** A fact as the game shows it. */
export function toProblem(fact: IFact, negatives = false): IFactProblem {
  const [first, sign, second, result] = facts.equationParts(fact).map((part) => (part === '☐' ? BLANK : part));
  return {
    blankLabel: fact.missing === 'result' ? 'Answer' : 'The missing number',
    check: (typed) => {
      const value = facts.parseAnswer(typed);
      return value === null ? undefined : value === fact.answer;
    },
    extraKey: negatives ? '±' : undefined,
    fact,
    parts: [first, sign, second, '=', result],
    solution: facts.factText(fact),
    topic: facts.OPS[fact.op].name,
    unreadable: negatives ? 'Type a whole number. Use ± for a negative.' : 'Type a whole number.',
  };
}

/** Math facts from the Fact Fluency applet, with its settings and its scores. */
export const factFluency: IMath = {
  Settings: FactFluencySettings,
  next: (previous) => {
    const settings = readSettings();
    return toProblem(facts.makeProblem(facts.pickOp(readMode().ops), settings, Math.random, factOf(previous) ?? null), settings.negatives);
  },
  record: (problem, right) => {
    const fact = factOf(problem);
    if (fact) { tryStorage(() => store.recordAnswer(fact.op, right)); }
  },
  settingsId: () => JSON.stringify([readMode().id, readSettings()]),
  summary: () => readMode().name,
};
