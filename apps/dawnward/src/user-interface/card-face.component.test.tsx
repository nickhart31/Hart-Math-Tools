// @vitest-environment jsdom
import {cleanup, render} from '@testing-library/react';
import {ICard} from '../engine/battle/ICard';
import {blessedAegis, guardiansVow, judgment, oathStrike, strike, tradePlaces} from '../engine/data/Cards';
import CardFace from './card-face.component';
import {DUO_ART} from './heroArt';
import {TIP_ATTRIBUTE, TIP_TITLE_ATTRIBUTE} from './tooltip';

afterEach(cleanup);

/** The partner crest on a card: whose face it shows, and its tooltip. */
const partnerCrest = (card: ICard, lead?: string) => {
  const context = lead ? {block: 0, cardsPlayed: 0, enemies: 1, lead} : undefined;
  const {container} = render(<CardFace card={card} context={context}/>);
  const crest = container.querySelector<HTMLElement>('.card-partner');
  if (!crest) { return undefined; }
  const face = crest.querySelector<HTMLElement>('.hero-crest')!.style.backgroundImage.replace(/^url\("?|"?\)$/g, '');
  return {face, text: crest.getAttribute(TIP_ATTRIBUTE), title: crest.getAttribute(TIP_TITLE_ATTRIBUTE)};
};
const [paladinArt, priestessArt] = DUO_ART.oathbound.map((p) => p.art);

describe('the partner crest on a duo\'s card', () => {
  it('shows whose card it is, whoever leads, and explains Teamwork', () => {
    expect(partnerCrest(oathStrike, 'priestess')).toEqual({
      face: paladinArt,
      text: 'The Paladin plays it, whoever leads. '
        + 'Teamwork: play it right after a Priestess card in the same turn for 3 more damage.',
      title: 'Paladin\'s card',
    });
    expect(partnerCrest(blessedAegis)).toMatchObject({face: priestessArt, title: 'Priestess\'s card'});
  });

  it('names only what Teamwork adds to on the card: damage, block, or both', () => {
    expect(partnerCrest(oathStrike)?.text).toMatch(/for 3 more damage\.$/);
    expect(partnerCrest(blessedAegis)?.text).toMatch(/for 3 more block\.$/);
    expect(partnerCrest(guardiansVow, 'priestess')?.text).toMatch(/for 3 more block\.$/);
    const both = {...oathStrike, effectList: [...oathStrike.effectList, ...blessedAegis.effectList]};
    expect(partnerCrest(both)?.text).toMatch(/for 3 more damage and block\.$/);
  });

  it('shows the leader on a flip card, as it plays their side', () => {
    expect(partnerCrest(judgment)).toMatchObject({face: paladinArt});
    const flipped = partnerCrest(judgment, 'priestess');
    expect(flipped).toMatchObject({face: priestessArt, title: 'Priestess\'s card'});
    expect(flipped?.text).toContain('Whoever leads plays it: this side is the Priestess\'s.');
    expect(flipped?.text).toContain('right after the other partner\'s card');
  });

  it('is left off every other hero\'s cards', () => {
    expect(partnerCrest(strike)).toBeUndefined();
  });

  it('shows both partners on Trade Places, with its swap in the tooltip', () => {
    const {container} = render(<CardFace card={tradePlaces}/>);
    const crest = container.querySelector<HTMLElement>('.card-partner')!;
    expect(crest.querySelector('.hero-crest-split')).not.toBeNull();
    expect(crest.getAttribute(TIP_TITLE_ATTRIBUTE)).toBe('Trade places');
    expect(crest.getAttribute(TIP_ATTRIBUTE)).toBe('The partner behind steps in front now. Teamwork carries on past it.');
  });
});

describe('a chilled card\'s cost', () => {
  it('shows its raised cost with a snowflake, which a card that isn\'t chilled leaves off', () => {
    const {container} = render(<CardFace card={{...strike, id: 1, chilled: true}}/>);
    const cost = container.querySelector('.card-cost-chilled')!;
    expect(cost.textContent).toBe(String(strike.cost + 1));
    expect(cost.querySelector('.card-cost-flake')).not.toBeNull();
    cleanup();
    expect(render(<CardFace card={{...strike, id: 1}}/>).container.querySelector('.card-cost-flake')).toBeNull();
  });
});
