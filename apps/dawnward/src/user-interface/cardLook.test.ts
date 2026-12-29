import {StatusType} from '../engine/battle/IStatus';
import {
  arrowStorm, chainLightning, defend, delayedBlast, flurry, foresight, keenEdge, secondWind, sharpen, shieldBash, shieldSlam,
  shoot, strike, sunder, toxicDart, twinShot, ward, bagOfTricks, TRICKS, vanish,
  ale, backToTheWall, brawl, lastCall, smokeAndMirrors, bogCurse, judgment, tradePlaces, radiance,
  blessedAegis, holyFire, oathStrike,
} from '../engine/data/Cards';
import {
  amountText, cardClass, cardKeywords, cardTheme, CURSE, effectBoxes, effectLines, ETHEREAL, EXHAUST, hitsEveryEnemy, hitsEveryEnemyInPart,
  hitsRandomEnemies, teamworkReady, UNIQUE,
} from './cardLook';
import {statusHelp} from './statusLabels';

describe('cardLook', () => {
  it('themes a card by its first effect', () => {
    expect(cardTheme(strike)).toBe('attack');
    expect(cardTheme(defend)).toBe('defend');
    expect(cardTheme(toxicDart)).toBe('debuff');
    expect(cardTheme(secondWind)).toBe('defend');
    expect(cardTheme(shieldBash)).toBe('attack');
  });

  it('builds class names with the theme', () => {
    expect(cardClass(strike)).toBe('card card-attack card-class card-class-fighter');
    expect(cardClass(defend, 'card-ghost')).toBe('card card-defend card-class card-class-fighter card-ghost');
    expect(cardClass(secondWind)).toBe('card card-defend');
    expect(cardClass(keenEdge)).toBe('card card-attack card-rare');
    expect(cardClass(arrowStorm)).toBe('card card-attack card-rare card-class card-class-rogue');
  });

  it('gives each effect an icon row and a full sentence', () => {
    expect(effectLines(sunder).map(({icon, amount, label, sentence}) => ({icon, amount, label, sentence}))).toEqual([
      {icon: 'attack', amount: 8, label: 'damage', sentence: 'Deal 8 damage.'},
      {icon: 'vulnerable', amount: 2, label: 'Vulnerable', sentence: 'Apply 2 Vulnerable.'},
    ]);
    expect(effectLines(sunder)[1].help).toBe('Takes 50% more damage from attacks. Lasts 2 turns of its own.');
    expect(effectLines(sunder)[0].help).toBeUndefined();
    expect(effectLines(secondWind).map((line) => line.sentence)).toEqual(['Gain 4 block.', 'Draw a card.']);
  });
});

describe('class flavor', () => {
  const line = (card: Parameters<typeof effectLines>[0], context?: Parameters<typeof effectLines>[1]) => {
    const {icon, amount, label, sentence, times} = effectLines(card, context)[0];
    return {amount, icon, label, sentence, times};
  };

  it('gives the flavored basics their own words, with the same numbers and the standard icons', () => {
    expect(line(shoot)).toEqual({amount: 6, icon: 'attack', label: 'damage', sentence: 'Loose an arrow for 6 damage.', times: undefined});
    expect(line(ward)).toMatchObject({amount: 5, icon: 'block', label: 'block'});
    expect(line(strike)).toMatchObject({icon: 'attack', sentence: 'Deal 6 damage.'});
  });

  it('folds repeated hits into one row, with the status each hit applies under it', () => {
    expect(effectLines(arrowStorm)).toHaveLength(2);
    expect(line(arrowStorm)).toMatchObject({amount: 3, icon: 'attack', times: 4});
    expect(effectLines(arrowStorm)[1]).toMatchObject({amount: 1, icon: 'poison', label: 'Poison per hit'});
    expect(effectLines(twinShot).map((l) => [l.amount, l.label, l.times])).toEqual([[3, 'damage', 2], [1, 'Poison per hit', undefined]]);
    expect(effectLines(arrowStorm, {block: 0, cardsPlayed: 0, enemies: 1})[0].sentence).toBe('Deal 3 damage to a random enemy, 4 times.');
    expect(hitsRandomEnemies(arrowStorm)).toBe(true);
    expect(hitsRandomEnemies(twinShot)).toBe(false);
  });

  it('shows Sharpen, and adds it to every hit in a fight', () => {
    expect(effectLines(sharpen)[0]).toMatchObject({
      amount: 2, icon: 'sharpen', label: 'per hit', sentence: 'This turn, each hit deals 2 more damage.',
    });
    const sharpened = {cardsPlayed: 0, enemies: 1, statuses: {[StatusType.SHARPEN]: 2}};
    expect(line(twinShot, {...sharpened, block: 0})).toMatchObject({amount: 5, times: 2});
    expect(line(shieldSlam, {...sharpened, block: 5})).toMatchObject({amount: 10});
  });

  it('shows the rule for scaling damage, and the real number in a fight', () => {
    expect(line(shieldSlam)).toMatchObject({amount: undefined, label: 'block +3', sentence: 'Deal damage equal to your block plus 3.'});
    expect(line(shieldSlam, {block: 9, cardsPlayed: 0, enemies: 1})).toMatchObject({amount: 12, label: 'damage'});
    expect(effectLines(shieldSlam)[1]).toMatchObject({amount: 3, icon: 'block', sentence: 'Gain 3 block.'});
    expect(line(flurry, {block: 0, cardsPlayed: 3, enemies: 1})).toMatchObject({amount: 9});
  });

  it('marks only the lines that hit every enemy when the rest are for the hero', () => {
    expect(hitsEveryEnemy(smokeAndMirrors)).toBe(false);
    expect(hitsEveryEnemyInPart(smokeAndMirrors)).toBe(true);
    expect(effectLines(smokeAndMirrors).map((l) => l.everyEnemy)).toEqual([undefined, true]);
  });

  it('boxes lines that belong together, so a busy card still fits', () => {
    const shape = (boxes: ReturnType<typeof effectBoxes>) => boxes.map((box) => [box.lines.map((l) => l.icon), box.everyEnemy]);
    // Radiance's damage and Weak both hit every enemy, so they share one box and one "every enemy"
    expect(shape(effectBoxes(radiance))).toEqual([[['attack', 'weak'], true], [['heal'], false]]);
    expect(shape(effectBoxes(smokeAndMirrors))).toEqual([[['block'], false], [['confuse'], true]]);
    // a status each hit applies sits with its hits
    expect(shape(effectBoxes(arrowStorm))).toEqual([[['attack', 'poison'], false]]);
    // a card that hits every enemy with everything says so in its play hint, so its boxes aren't marked
    expect(shape(effectBoxes(chainLightning))).toEqual([[['attack'], false]]);
  });

  it('describes hit-all, Delayed Blast and Foresight', () => {
    expect(line(chainLightning)).toMatchObject({amount: 7, icon: 'attack', label: 'damage'});
    expect(effectLines(chainLightning, {block: 0, cardsPlayed: 0, enemies: 1})[0].sentence).toBe('Deal 7 damage to every enemy.');
    expect(hitsEveryEnemy(chainLightning)).toBe(true);
    expect(hitsEveryEnemy(shoot)).toBe(false);
    expect(hitsEveryEnemyInPart(chainLightning)).toBe(false);
    expect(line(delayedBlast)).toMatchObject({
      amount: 13, icon: 'blast', label: 'next turn', sentence: 'At the start of your next turn, deal 13 damage.',
    });
    expect(effectLines(foresight).map((l) => l.icon)).toEqual(['foresight', 'draw']);
    expect(effectLines(foresight)[0].label).toBe('See next plans');
  });
});

describe('curses', () => {
  it('shows a curse as junk with no effects, that Exhausts when played', () => {
    expect(effectLines(bogCurse)).toEqual([]);
    expect(cardKeywords(bogCurse)).toEqual([CURSE, EXHAUST]);
    expect(cardTheme(bogCurse)).toBe('curse');
    expect(hitsEveryEnemy(bogCurse)).toBe(false);
  });

  it('explains Regenerate with the wound that stops it', () => {
    expect(statusHelp(StatusType.REGENERATE, 6))
      .toBe('Heals 6 at the start of its turn, unless it lost 12 or more health since its last turn.');
  });
});

describe('statusHelp', () => {
  it('explains each status at its amount, the same way for cards and character chips', () => {
    expect(statusHelp(StatusType.POISON, 3)).toBe('Loses 3 health at the start of its turn, then Poison goes down by 1.');
    expect(statusHelp(StatusType.WEAK, 1)).toBe('Deals 25% less damage with attacks. Lasts 1 turn of its own.');
    expect(statusHelp(StatusType.VULNERABLE, 2)).toBe('Takes 50% more damage from attacks. Lasts 2 turns of its own.');
  });

  it('shows the Trickster\'s keywords and tricks', () => {
    const rabbit = TRICKS.find((card) => card.name === 'Rabbit from a Hat')!;
    expect(cardKeywords(vanish)).toEqual([EXHAUST]);
    expect(cardKeywords(rabbit)).toEqual([ETHEREAL]);
    expect(cardKeywords(strike)).toEqual([]);
    expect(cardKeywords(foresight)).toEqual([]);
    expect(cardKeywords({...strike, unique: true})).toEqual([UNIQUE]);
    expect(cardKeywords({...vanish, unique: true})).toEqual([EXHAUST, UNIQUE]);
    expect(cardClass(rabbit)).toBe('card card-skill card-class card-class-trickster card-ethereal');
    // two draws show as one line
    expect(effectLines(rabbit).map(({amount, sentence}) => ({amount, sentence}))).toEqual([{amount: 2, sentence: 'Draw 2 cards.'}]);
    expect(effectLines(bagOfTricks)[0].label).toBe('Pick 1 of 3');
    expect(effectLines(vanish)[0].sentence).toBe('Take no damage or debuffs until your next turn.');
  });
});

describe('the Brawler\'s cards', () => {
  const fight = (statuses = {}, enemies = 3) => ({block: 0, cardsPlayed: 0, enemies, statuses});

  it('shows Ale as Drunk for the hero, with what Drunk does', () => {
    expect(effectLines(ale)[0]).toMatchObject({amount: 2, icon: 'drunk', label: 'Drunk', theme: 'skill'});
    expect(effectLines(ale, fight())[0].sentence).toBe('Gain 2 Drunk.');
    expect(effectLines(ale)[0].help).toBe('Each hit deals 2 more damage. Goes down by 1 at the end of each turn.');
  });

  it('shows Brawl\'s damage range, folded into one line, and adds Drunk in a fight', () => {
    expect(effectLines(brawl)).toHaveLength(1);
    expect(effectLines(brawl)[0]).toMatchObject({amount: 2, maxAmount: 5, random: true, times: 3});
    expect(amountText(effectLines(brawl)[0])).toBe('2–5');
    expect(effectLines(brawl, fight({[StatusType.DRUNK]: 3}))[0]).toMatchObject({
      amount: 5, maxAmount: 8, sentence: 'Deal 5–8 damage to a random enemy, 3 times.',
    });
  });

  it('shows Back to the Wall\'s rule, and its block for the enemies standing in a fight', () => {
    expect(effectLines(backToTheWall)[0].amount).toBeUndefined();
    expect(effectLines(backToTheWall)[0]).toMatchObject({
      label: '4 +3/enemy', sentence: 'Gain 4 block, plus 3 for each enemy still standing.', theme: 'defend',
    });
    expect(effectLines(backToTheWall, fight({}, 2))[0]).toMatchObject({amount: 10, label: 'block'});
  });

  it('shows Last Call as a hit per Drunk, and how many hits it has now', () => {
    expect(effectLines(lastCall)[0]).toMatchObject({amount: 3, label: 'per Drunk'});
    expect(effectLines(lastCall)[0].times).toBeUndefined();
    expect(effectLines(lastCall, fight({[StatusType.DRUNK]: 4}))[0]).toMatchObject({amount: 7, label: 'damage', times: 4});
    expect(effectLines(lastCall, fight())[0].times).toBe(0);
    expect(hitsRandomEnemies(lastCall)).toBe(true);
  });
});

describe('the Oathbound\'s cards', () => {
  it('shows the leading partner\'s side of a flip card, the Paladin\'s outside a fight', () => {
    const counts = {block: 0, cardsPlayed: 0, enemies: 1};
    const read = (lead?: string) => effectLines(judgment, lead ? {...counts, lead} : undefined)
      .map((line) => `${line.amount} ${line.label}`);
    expect(read()).toEqual(['10 damage', '1 lose HP']);
    expect(read('paladin')).toEqual(['10 damage', '1 lose HP']);
    expect(read('priestess')).toEqual(['7 damage', '2 heal']);
  });

  it('reads a sacrifice as health given up, and Trade Places as a swap with energy and a draw', () => {
    const [, sacrifice] = effectLines(judgment);
    expect(sacrifice).toMatchObject({icon: 'sacrifice', sentence: 'Lose 1 health.'});
    const [swap, energy, draw] = effectLines(tradePlaces);
    expect(swap).toMatchObject({icon: 'swap', label: 'Trade places'});
    expect(energy).toMatchObject({amount: 2, icon: 'energy', label: 'energy', sentence: 'Gain 2 energy.'});
    expect(draw).toMatchObject({amount: 1, icon: 'draw'});
    expect(cardClass(judgment)).toBe('card card-attack card-class card-class-oathbound card-partnered');
    // its swap shows as both partners' crest in the corner, not as a row
    expect(effectBoxes(tradePlaces).flatMap((box) => box.lines.map((line) => line.icon))).toEqual(['energy', 'draw']);
    expect(cardClass(tradePlaces)).toBe('card card-skill card-rare card-class card-class-oathbound card-partnered');
  });
});

describe('Teamwork on a duo\'s cards', () => {
  const fight = {block: 0, cardsPlayed: 1, enemies: 2, lead: 'paladin'};

  it('raises the numbers of a card played right after the other partner\'s card, and says so', () => {
    const after = {...fight, lastPartner: 'priestess'};
    expect(teamworkReady(oathStrike, after)).toBe(true);
    expect(effectLines(oathStrike, after)[0]).toMatchObject({amount: 9, teamwork: true, sentence: 'Deal 9 damage. Teamwork adds 3.'});
    // Holy Fire's hit to every enemy gains it; the health it costs doesn't
    expect(effectLines(holyFire, after).map((line) => [line.amount, line.teamwork])).toEqual([[13, true], [2, undefined]]);
  });

  it('leaves a card alone after its own partner\'s card, at the start of a turn, and outside a fight', () => {
    expect(teamworkReady(oathStrike, {...fight, lastPartner: 'paladin'})).toBe(false);
    expect(teamworkReady(oathStrike, fight)).toBe(false);
    expect(teamworkReady(oathStrike)).toBe(false);
    expect(effectLines(oathStrike, fight)[0]).toMatchObject({amount: 6});
    expect(effectLines(oathStrike, fight)[0].teamwork).toBeUndefined();
    expect(effectLines(blessedAegis)[0]).toMatchObject({amount: 5});
  });

  it('counts a flip card as whoever leads', () => {
    expect(teamworkReady(judgment, {...fight, lastPartner: 'priestess'})).toBe(true);
    expect(teamworkReady(judgment, {...fight, lead: 'priestess', lastPartner: 'priestess'})).toBe(false);
    expect(effectLines(judgment, {...fight, lead: 'priestess', lastPartner: 'paladin'})[0]).toMatchObject({amount: 10});
  });
});
