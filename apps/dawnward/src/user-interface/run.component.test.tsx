// @vitest-environment jsdom
import {huntingBounty, huntingRun, onBoard} from '../engine/run/testRuns';
import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {bulwark, FIGHTER_DECK as STARTER_DECK, keenEdge, quake} from '../engine/data/Cards';
import {fighter, heroRewardPool} from '../engine/data/Heroes';

const REWARD_POOL = heroRewardPool(fighter);
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {
  BOUNTY_FREE_REMOVALS, HIRE_PRICE, MAX_DECK_SIZE, MIN_DECK_SIZE, SHOP_CARD_PRICE, SHOP_RARE_PRICE, SHOP_REMOVAL_PRICE,
} from '../engine/run/RunService';
import {CROSS_OUT_MS} from './bounty-payout.component';
import {REST_HEAL_MS} from './camp-hero.component';
import RunComponent from './run.component';
import {HIRE_LINES} from './heroesForHire';
import {HIRE_LINE_WAIT_MS} from './hire-spot.component';
import {HERO_ARRIVE_MS} from './shop-stage.component';
import {readEndlessBests} from './records';
import {SHOPKEEPERS} from './shopkeepers';
import {lineMs} from './speechBubble';

afterEach(cleanup);

const fresh = () => huntingRun(4);

describe('RunComponent', () => {
  it('shows the map with only the first floor open', () => {
    const run = fresh();
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    const enabled = screen.getAllByRole('button').filter((b) => b.className.includes('map-node') && !b.hasAttribute('disabled'));
    expect(enabled).toHaveLength(run.map!.floors[0].length);
    expect(screen.getByText('80/80 HP')).toBeTruthy();
  });

  it('shows the boss as the run\'s goal, in the place you\'ll fight him, and what his bounty pays', () => {
    const run = fresh();
    const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    const portrait = screen.getByText('The Overlord').closest('figure')!;
    expect(portrait.getAttribute('data-tip-title')).toBe('Bounty');
    expect(portrait.getAttribute('data-tip'))
      .toBe(`Defeat The Overlord at the end of the road for ${RunService.bountyGold(run)} gold. Calls Hellpups to his side.`);
    const boss = run.map!.floors[run.map!.floors.length - 1][0];
    const window = container.querySelector<HTMLElement>('.boss-portrait-window')!;
    expect(window.style.backgroundImage).toContain(boss.background);
  });

  it('keeps places covered until you can go there, and uncovers the ones you\'ve cleared', () => {
    const run = fresh();
    const [first] = run.map!.floors[0];
    const moved: IRun = {...run, currentNodeId: first.id, path: [first.id]};
    const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={moved} onExit={() => {}}/>);
    container.querySelectorAll('.map-node').forEach((node) => {
      const shown = node.classList.contains('available') || node.classList.contains('visited');
      expect(!!node.querySelector('.map-node-window')).toBe(shown);
    });
    expect(screen.getByRole('button', {name: /stage 1, cleared/})).toBeTruthy();
  });

  it('adds the chosen reward card to the deck and returns to the map', () => {
    const run: IRun = {...fresh(), rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    expect(screen.getByText('Choose a card to add to your deck')).toBeTruthy();
    fireEvent.click(screen.getByText(REWARD_POOL[1].name));
    expect(screen.getByText(`${REWARD_POOL[1].name} added to your deck.`)).toBeTruthy();
    expect(screen.getByText('11 cards')).toBeTruthy();
  });

  it('shows the gold a fight paid, and can skip the card for a little more', () => {
    const run: IRun = {...fresh(), gold: 14, rewardChoices: REWARD_POOL.slice(0, 3), rewardGold: 14, screen: RunScreen.REWARD};
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    expect(screen.getByText(/You found/).textContent).toBe('You found 14 gold');
    expect(screen.getByLabelText('14 gold', {selector: '.purse'})).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Skip 10 gold'}));
    expect(screen.getByLabelText('24 gold', {selector: '.purse'})).toBeTruthy();
    expect(screen.getByText('10 cards')).toBeTruthy();
  });

  const atRest = (deck = fresh().deck): IRun => {
    const run = fresh();
    const rest = run.map!.floors.flat().find((n) => n.type === NodeType.REST)!;
    const before = run.map!.floors[rest.floor - 1].find((n) => n.next.includes(rest.id))!;
    return RunService.chooseNode({...run, currentNodeId: before.id, deck, health: 20, path: [before.id]}, rest.id);
  };

  it('heals at a rest stop', () => {
    let run = fresh();
    const rest = run.map!.floors.flat().find((n) => n.type === NodeType.REST)!;
    const before = run.map!.floors[rest.floor - 1].find((n) => n.next.includes(rest.id))!;
    run = {...run, currentNodeId: before.id, health: 20, path: [before.id]};
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    fireEvent.click(screen.getAllByRole('button', {name: new RegExp(`Rest, stage ${rest.floor + 1}`)})[0]);
    expect(screen.getByText('A quiet campfire. Choose one.')).toBeTruthy();
    // the hero waits by the fire
    expect(screen.getByRole('img', {name: run.heroName})).toBeTruthy();
    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole('button', {name: /Recover 24 HP/}));
      expect(screen.getByText('44/80 HP')).toBeTruthy();
      // the heal floats over the hero at the camp, like a heal in battle, before the map shows
      expect(screen.getByText('A quiet campfire. Choose one.')).toBeTruthy();
      expect(screen.getByRole('status').textContent).toBe('+24');
      act(() => { vi.advanceTimersByTime(REST_HEAL_MS); });
      expect(screen.getByText('You rest and recover 24 HP.')).toBeTruthy();
      // it played at the camp, so it doesn't play again on the map
      expect(screen.queryByRole('status')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('goes straight to the map after a rest at full health', () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={{...atRest(), health: 80}} onExit={() => {}}/>);
    fireEvent.click(screen.getByRole('button', {name: /Already at full HP/}));
    expect(screen.getByText('You rest and recover 0 HP.')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows no heal on arriving at the map', () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={fresh()} onExit={() => {}}/>);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('removes a card at a rest stop after confirming', () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={atRest([...fresh().deck, REWARD_POOL[0]])} onExit={() => {}}/>);
    fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
    fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
    const yes = screen.getByRole('button', {name: 'Yes, remove', description: 'Remove one Strike from your deck?'});
    fireEvent.click(yes);
    expect(screen.getByText('Strike removed from your deck.')).toBeTruthy();
    expect(screen.getByText('10 cards')).toBeTruthy();
    expect(screen.getByText('20/80 HP')).toBeTruthy();
  });

  it(`won't remove a card from a ${MIN_DECK_SIZE} card deck`, () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={atRest()} onExit={() => {}}/>);
    const remove = screen.getByRole('button', {name: /Remove a card/}) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    expect(screen.getByText(`Your deck can't go below ${MIN_DECK_SIZE} cards`)).toBeTruthy();
  });

  it('shows the deck from the map, grouped by card', () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={fresh()} onExit={() => {}}/>);
    fireEvent.click(screen.getByRole('button', {name: /View deck/}));
    const viewer = screen.getByRole('dialog', {name: 'Your deck'});
    expect(viewer.textContent).toContain('×4');
    expect(screen.getAllByLabelText('4 copies')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', {name: /Close/}));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it(`asks for room before taking a reward into a ${MAX_DECK_SIZE} card deck`, () => {
    const deck = Array.from({length: MAX_DECK_SIZE}, (_, i) => STARTER_DECK[i % STARTER_DECK.length]);
    const run: IRun = {...fresh(), deck, rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    expect(screen.getByText(/Your deck is full/)).toBeTruthy();
    const reward = screen.getByText(REWARD_POOL[1].name).closest('button') as HTMLButtonElement;
    expect(reward.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
    fireEvent.click(screen.getByRole('button', {name: 'Remove Defend'}));
    fireEvent.click(screen.getByRole('button', {name: 'Yes, remove'}));
    expect(screen.getByText('Defend removed from your deck.')).toBeTruthy();
    expect(screen.queryByText(/Your deck is full/)).toBeNull();
    fireEvent.click(screen.getByText(REWARD_POOL[1].name));
    expect(screen.getByText(`${MAX_DECK_SIZE} cards`)).toBeTruthy();
  });

  describe('endless mode', () => {
    beforeEach(() => {
      localStorage.clear();
      vi.useFakeTimers();
    });
    afterEach(() => { vi.useRealTimers(); });
    // without motion, as in tests, the new board goes up straight away
    const swapBoard = () => act(() => { vi.advanceTimersByTime(0); });
    const allCleared = (run: IRun): IRun => ({...run, bounties: run.bounties.map((b) => ({...b, cleared: true}))});
    const won = (): IRun => ({...allCleared(RunService.create(4)), screen: RunScreen.WON});
    const posters = () => screen.getAllByRole('button', {name: /^(Hunt|Cleared): /});
    const spot = () => screen.getByRole('complementary', {name: /for hire/i});

    it('goes on from the won board to new bounties, and the hero for hire leaves', () => {
      const run = won();
      const onChange = vi.fn();
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onChange={onChange} onExit={() => {}}/>);
      // no free trim before going on
      expect(screen.queryByRole('button', {name: /Manage your deck/})).toBeNull();
      expect(screen.getByText(/The Brawler won't wait for you/)).toBeTruthy();
      fireEvent.click(screen.getByRole('button', {name: /Keep hunting/}));
      swapBoard();
      const next = RunService.postNewBoard(run);
      expect(onChange.mock.lastCall![0]).toEqual(next);
      expect(posters().map((poster) => poster.getAttribute('aria-label')!.startsWith('Hunt'))).toEqual([true, true, true]);
      expect(screen.getByText('Endless hunt: 3 bounties')).toBeTruthy();
      expect(within(spot()).getByText('The Brawler got tired of waiting and moved on.')).toBeTruthy();
      expect(screen.getByText('Word of your deeds has spread. Foes fight harder: +60% health, +45% damage.')).toBeTruthy();
    });

    it('takes a cleared endless board down by itself and posts the next one', () => {
      const going = RunService.postNewBoard(won());
      const cleared = allCleared(going);
      const onChange = vi.fn();
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={cleared} onChange={onChange} onExit={() => {}}/>);
      swapBoard();
      expect(onChange.mock.lastCall![0]).toEqual(RunService.postNewBoard(cleared));
      expect(screen.getByText('Endless hunt: 6 bounties')).toBeTruthy();
      expect(screen.queryByText(/Every bounty is cleared!/)).toBeNull();
    });

    it('ends with how far the hero got, and keeps the best for that hero', () => {
      const fallen: IRun = {...RunService.postNewBoard(won()), health: 0, screen: RunScreen.LOST};
      const {unmount} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={fallen} onExit={() => {}}/>);
      expect(screen.getByText('Your hunt is over')).toBeTruthy();
      expect(screen.getByText('You cleared 3 bounties before you fell.')).toBeTruthy();
      expect(screen.getByText('A new best for the Fighter!')).toBeTruthy();
      expect(readEndlessBests()).toEqual({fighter: 3});
      unmount();
      const worse: IRun = {...fallen, endless: {cleared: 1, undealt: []}};
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={worse} onExit={() => {}}/>);
      expect(screen.getByText('Best for the Fighter: 3 bounties.')).toBeTruthy();
      expect(readEndlessBests()).toEqual({fighter: 3});
    });

    it('keeps no record for a run that fell before going on', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={{...fresh(), screen: RunScreen.LOST}} onExit={() => {}}/>);
      expect(screen.getByText('Your run is over')).toBeTruthy();
      expect(readEndlessBests()).toEqual({});
    });
  });

  it('goes back to the save slots after losing', () => {
    const run: IRun = {...fresh(), health: 0, path: ['0-0', '1-0'], screen: RunScreen.LOST};
    const onExit = vi.fn();
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={onExit}/>);
    expect(screen.getByText('Your run is over')).toBeTruthy();
    fireEvent.click(screen.getByText('Back to save slots'));
    expect(onExit).toHaveBeenCalled();
  });

  const inFirstBattle = (run: IRun): IRun => {
    const first = run.map!.floors[0].find((n) => n.type === NodeType.BATTLE)!;
    return RunService.chooseNode(run, first.id);
  };

  it('heads a battle with its kind and stage, and no difficulty tag before any bounty is cleared', () => {
    const run = inFirstBattle(fresh());
    const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    const title = container.querySelector('.encounter-title')!;
    expect(within(title as HTMLElement).getByText(run.encounterName!)).toBeTruthy();
    expect(within(title as HTMLElement).getByText('Battle')).toBeTruthy();
    expect(within(title as HTMLElement).getByText(`Stage 1/${run.map!.floors.length}`)).toBeTruthy();
    expect(container.querySelector('.encounter-tag-danger')).toBeNull();
  });

  it('shows how much tougher foes are once bounties are cleared, past the first board in endless mode', () => {
    const run = inFirstBattle({...fresh(), endless: {cleared: 7, undealt: []}});
    const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    const tag = container.querySelector<HTMLElement>('.encounter-tag-danger')!;
    expect(tag.textContent!.trim()).toMatch(/^\+140% +\+105%$/);
    expect(tag.getAttribute('aria-label')).toBe('Foes fight harder: +140% health, +105% damage');
    expect(tag.getAttribute('data-tip')).toBe(
      'Word of your deeds has spread. You\'ve cleared 7 bounties, so foes have +140% health and deal +105% damage.'
      + ' In the endless hunt it climbs with every bounty, with no cap.',
    );
  });

  it('reports every change so it can be saved, and can save and quit', () => {
    const onChange = vi.fn();
    const onExit = vi.fn();
    const run = fresh();
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onChange={onChange} onExit={onExit}/>);
    expect(onChange).toHaveBeenLastCalledWith(run);
    fireEvent.click(screen.getAllByRole('button', {name: /Battle, stage 1/})[0]);
    expect(onChange.mock.lastCall![0].screen).toBe(RunScreen.BATTLE);
    cleanup();
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={onExit}/>);
    fireEvent.click(screen.getByText('Save & quit'));
    expect(onExit).toHaveBeenCalled();
  });

  describe('the hero for hire', () => {
    const atBoard = (cleared: number, gold = 0): IRun => {
      const run = RunService.create(4);
      const bounties = run.bounties.map((posting, i) => ({...posting, cleared: i < cleared}));
      return {...run, bounties, gold, screen: cleared === bounties.length ? RunScreen.WON : RunScreen.BOARD};
    };
    const spot = () => screen.getByRole('complementary', {name: /for hire/i});

    it('waits beside the board from the first visit, with their fee and the terms, and can\'t be hired yet', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={atBoard(0, 999)} onExit={() => {}}/>);
      expect(within(spot()).getByText('Brawler')).toBeTruthy();
      expect(within(spot()).getByLabelText(`${HIRE_PRICE} gold`)).toBeTruthy();
      expect(within(spot()).getByText('Works only for a hero who clears every bounty.')).toBeTruthy();
      expect(within(spot()).queryByRole('button')).toBeNull();
    });

    it('is the next hero still to hire, over every run', () => {
      render(<RunComponent heroesHired={2} onHire={() => {}} initialRun={atBoard(0)} onExit={() => {}}/>);
      expect(within(spot()).getByText('Oathbound')).toBeTruthy();
    });

    it('has a word on each bounty cleared on coming back to the board, which goes by itself', () => {
      vi.useFakeTimers();
      try {
        [1, 2, 3].forEach((cleared) => {
          const {container, unmount} = render(
            <RunComponent heroesHired={1} onHire={() => {}} initialRun={atBoard(cleared)} onExit={() => {}}/>,
          );
          const bubble = () => container.querySelector('.speech-bubble')?.textContent;
          expect(bubble()).toBe(HIRE_LINES.trickster[cleared - 1]);
          act(() => { vi.advanceTimersByTime(HIRE_LINE_WAIT_MS + lineMs(HIRE_LINES.trickster[cleared - 1])); });
          expect(bubble()).toBeUndefined();
          unmount();
        });
      } finally {
        vi.useRealTimers();
      }
    });

    it('says nothing before a bounty is cleared', () => {
      const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={atBoard(0)} onExit={() => {}}/>);
      expect(container.querySelector('.speech-bubble')).toBeNull();
    });

    it('back at the board with every bounty crossed out, hires the hero once, and the spot stands empty after', () => {
      const onHire = vi.fn();
      const onChange = vi.fn();
      const run = atBoard(3, HIRE_PRICE + 50);
      render(<RunComponent heroesHired={0} onHire={onHire} initialRun={run} onChange={onChange} onExit={() => {}}/>);
      expect(screen.getByText(/Every bounty is cleared!/)).toBeTruthy();
      expect(screen.getAllByRole('button', {name: /^Cleared: /})).toHaveLength(3);
      expect(within(spot()).getByText('Ready to join you for good.')).toBeTruthy();
      fireEvent.click(within(spot()).getByRole('button', {name: /Hire/}));
      expect(onHire).toHaveBeenCalledTimes(1);
      expect(onChange.mock.lastCall![0]).toMatchObject({gold: 50, hiredHeroId: 'brawler'});
      expect(screen.getByText(/The Brawler joins you/)).toBeTruthy();
      expect(within(spot()).getByText('No one else is looking for work.')).toBeTruthy();
    });

    it('can\'t be hired without the fee, and says how much more it takes', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={atBoard(3, HIRE_PRICE - 120)} onExit={() => {}}/>);
      expect((within(spot()).getByRole('button', {name: /Hire/}) as HTMLButtonElement).disabled).toBe(true);
      expect(within(spot()).getByText('You need 120 more gold.')).toBeTruthy();
    });

    it('stands empty once every hero is hired', () => {
      render(<RunComponent heroesHired={3} onHire={() => {}} initialRun={atBoard(3, 999)} onExit={() => {}}/>);
      expect(within(spot()).getByText('No one else is looking for work.')).toBeTruthy();
      expect(within(spot()).queryByRole('button')).toBeNull();
    });
  });

  it('starts at the bounty board, and a poster takes you to its map', () => {
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={onBoard(RunService.create(4))} onExit={() => {}}/>);
    expect(screen.getByText('Bounties 0/3')).toBeTruthy();
    const posters = screen.getAllByRole('button', {name: /^Hunt: /});
    expect(posters.map((poster) => poster.getAttribute('aria-label'))).toEqual([
      'Hunt: The Overlord, 100 gold',
      'Hunt: The Bog Witch, 125 gold',
      'Hunt: The Frost Giant, 150 gold',
    ]);
    expect(posters[1].textContent).toContain('Poisons you and curses your deck.');
    fireEvent.click(posters[1]);
    expect(screen.getByText('Choose your path')).toBeTruthy();
    expect(screen.getByText('Stage 0/7')).toBeTruthy();
    // the map's boss portrait is the Bog Witch, in her swamp, with her poster's payout and warning
    const portrait = screen.getByText('The Bog Witch').closest('figure')!;
    expect(portrait.getAttribute('data-tip'))
      .toBe('Defeat The Bog Witch at the end of the road for 125 gold. Poisons you and curses your deck.');
  });

  it('keeps cleared bounties on the board, crossed out', () => {
    const run = onBoard(RunService.create(4));
    const bounties = run.bounties.map((b, i) => ({...b, cleared: i === 0}));
    const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={{...run, bounties}} onExit={() => {}}/>);
    const cleared = screen.getByRole('button', {name: 'Cleared: The Overlord, 100 gold'}) as HTMLButtonElement;
    expect(cleared.disabled).toBe(true);
    expect(cleared.querySelector('.boss-portrait-cross')).toBeTruthy();
    expect(container.querySelectorAll('.boss-portrait-cross')).toHaveLength(1);
    expect(screen.getByText('Bounties 1/3')).toBeTruthy();
  });

  it('says how much harder foes fight once a bounty is cleared', () => {
    const run = RunService.create(4);
    const {container, unmount} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
    expect(container.querySelector('.bounty-board-danger')).toBeNull();
    unmount();
    const bounties = run.bounties.map((b, i) => ({...b, cleared: i < 2}));
    render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={{...run, bounties}} onExit={() => {}}/>);
    expect(screen.getByText('Word of your deeds has spread. Foes fight harder: +40% health, +30% damage.')).toBeTruthy();
  });

  describe('a cleared bounty', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    const paidOut = (): IRun => {
      const run = fresh();
      const boss = run.map!.floors[run.map!.floors.length - 1][0];
      return {
        ...run, currentNodeId: boss.id, gold: 140, health: 20, path: [boss.id],
        rewardChoices: [quake, keenEdge, bulwark], rewardGold: 100, screen: RunScreen.BOUNTY,
      };
    };

    it('crosses out the boss in his arena, then pays out', () => {
      const run = paidOut();
      const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
      expect(screen.getByText('The Overlord is defeated!')).toBeTruthy();
      expect(container.querySelector('.bounty-cleared-portrait .boss-portrait-cross')).toBeTruthy();
      const arena = run.map!.floors[run.map!.floors.length - 1][0].background!;
      expect(container.querySelector<HTMLElement>('.boss-portrait-window')!.style.backgroundImage).toContain(arena);
      expect(screen.queryByRole('dialog')).toBeNull();
      act(() => { vi.advanceTimersByTime(CROSS_OUT_MS); });
      const payout = screen.getByRole('dialog', {name: 'Bounty collected'});
      expect(within(payout).getByLabelText('100 gold')).toBeTruthy();
    });

    it('takes the rare card picked, and goes back to the board rested', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={paidOut()} onExit={() => {}}/>);
      act(() => { vi.advanceTimersByTime(CROSS_OUT_MS); });
      fireEvent.click(screen.getByText(keenEdge.name));
      expect(screen.getByRole('img', {name: 'Bounties'})).toBeTruthy();
      expect(screen.getByText('80/80 HP')).toBeTruthy();
      expect(screen.getByText('11 cards')).toBeTruthy();
      expect(screen.getByRole('button', {name: 'Cleared: The Overlord, 100 gold'})).toBeTruthy();
    });

    it(`removes up to ${BOUNTY_FREE_REMOVALS} cards for free before collecting`, () => {
      const run = {...paidOut(), bountyRemovalsLeft: BOUNTY_FREE_REMOVALS, deck: [...STARTER_DECK, ...REWARD_POOL.slice(0, 3)]};
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
      act(() => { vi.advanceTimersByTime(CROSS_OUT_MS); });
      fireEvent.click(screen.getByRole('button', {name: 'Remove a card (2 free left)'}));
      expect(screen.getByRole('heading', {name: /Remove up to 2 cards for free/})).toBeTruthy();
      fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
      fireEvent.click(screen.getByRole('button', {name: 'Yes, remove'}));
      // still open for the second one, which closes it
      expect(screen.getByRole('heading', {name: /Remove 1 more card for free/})).toBeTruthy();
      fireEvent.click(screen.getByRole('button', {name: 'Remove Defend'}));
      fireEvent.click(screen.getByRole('button', {name: 'Yes, remove'}));
      expect(screen.queryByRole('button', {name: 'Remove Strike'})).toBeNull();
      const used = screen.getByRole('button', {name: 'Remove a card (0 free left)'}) as HTMLButtonElement;
      expect(used.disabled).toBe(true);
      expect(screen.getByText('11 cards')).toBeTruthy();
    });

    it('can pass on the card for a little more gold', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={paidOut()} onExit={() => {}}/>);
      act(() => { vi.advanceTimersByTime(CROSS_OUT_MS); });
      fireEvent.click(screen.getByRole('button', {name: 'Pass on the card 25 gold'}));
      expect(screen.getByRole('img', {name: 'Bounties'})).toBeTruthy();
      expect(screen.getByText('10 cards')).toBeTruthy();
      expect(screen.getByLabelText('165 gold', {selector: '.purse'})).toBeTruthy();
    });
  });

  describe('a shop', () => {
    /** A run on the Bog Witch's map, in its shop. */
    const inShop = (gold: number, deck = fresh().deck): IRun => {
      const run = huntingBounty(4, 'bog-witch');
      const shop = run.map!.floors.flat().find((n) => n.type === NodeType.SHOP)!;
      const [stock] = RunService.shopStock(fighter, deck, 9);
      return {...run, currentNodeId: shop.id, deck, gold, path: [shop.id], screen: RunScreen.SHOP, shop: stock};
    };

    it('shows its picture and name, its cards with prices, and its card removal', () => {
      const run = inShop(60);
      const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
      expect(screen.getByRole('heading', {name: 'The Hermit\'s Hut'})).toBeTruthy();
      expect(container.querySelector<HTMLElement>('.shop-screen')!.style.backgroundImage).toContain('hermits-hut');
      const [classCard, , , rare] = run.shop!.offers;
      const buyClassCard = screen.getByRole<HTMLButtonElement>('button', {name: `Buy ${classCard.card.name} for ${SHOP_CARD_PRICE} gold`});
      expect(buyClassCard.disabled).toBe(false);
      // its price tag is pinned to the card itself, not floating between the rows
      expect(within(buyClassCard).getByLabelText(`${SHOP_CARD_PRICE} gold`).closest('.shop-price-tag')).toBeTruthy();
      // a rare costs more than the purse holds
      expect((screen.getByRole('button', {name: `Buy ${rare.card.name} for ${SHOP_RARE_PRICE} gold`}) as HTMLButtonElement)
        .disabled).toBe(true);
      // the starter deck is at its smallest
      expect((screen.getByRole('button', {name: /Remove a card/}) as HTMLButtonElement).disabled).toBe(true);
    });

    it('sells a card, takes the gold, and marks it sold', () => {
      const run = inShop(60);
      const offer = run.shop!.offers[0];
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
      fireEvent.click(screen.getByRole('button', {name: `Buy ${offer.card.name} for ${SHOP_CARD_PRICE} gold`}));
      expect(screen.getByText(`${offer.card.name} added to your deck for ${SHOP_CARD_PRICE} gold.`)).toBeTruthy();
      expect(screen.getByText('11 cards')).toBeTruthy();
      expect(screen.getByLabelText(`${60 - SHOP_CARD_PRICE} gold`, {selector: '.purse'})).toBeTruthy();
      expect(screen.getByText('Sold')).toBeTruthy();
    });

    it('sells one card removal, picked from the deck', () => {
      const run = inShop(100, [...fresh().deck, REWARD_POOL[0]]);
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
      fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
      fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
      fireEvent.click(screen.getByRole('button', {name: 'Yes, remove', description: 'Remove one Strike from your deck?'}));
      expect(screen.getByText(`Strike removed from your deck for ${SHOP_REMOVAL_PRICE} gold.`)).toBeTruthy();
      expect(screen.getByText('10 cards')).toBeTruthy();
      expect(screen.getByLabelText(`${100 - SHOP_REMOVAL_PRICE} gold`, {selector: '.purse'})).toBeTruthy();
      expect(screen.getByText('Sold. One per shop.')).toBeTruthy();
      expect((screen.getByRole('button', {name: /Remove a card/}) as HTMLButtonElement).disabled).toBe(true);
    });

    describe('its keeper', () => {
      beforeEach(() => { vi.useFakeTimers(); });
      afterEach(() => { vi.useRealTimers(); });

      const keeper = SHOPKEEPERS['hermits-hut'];
      const bubble = (container: HTMLElement) => container.querySelector('.speech-bubble')?.textContent;

      it('stands across from the hero and greets them by who they are, and the greeting goes by itself', () => {
        const run = inShop(60);
        const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
        expect(screen.getByRole('img', {name: keeper.name})).toBeTruthy();
        expect(screen.getByRole('img', {name: run.heroName})).toBeTruthy();
        const greeting = bubble(container)!;
        expect(keeper.heroGreet[run.heroId]).toContain(greeting);
        act(() => { vi.advanceTimersByTime(HERO_ARRIVE_MS + lineMs(greeting)); });
        expect(bubble(container)).toBeUndefined();
      });

      it('shrugs at a purse that can\'t pay for anything', () => {
        const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={inShop(10)} onExit={() => {}}/>);
        expect(keeper.lines.broke).toContain(bubble(container));
      });

      it('has a word for each sale, which replaces whatever they were saying', () => {
        const run = inShop(100, [...fresh().deck, REWARD_POOL[0]]);
        const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
        fireEvent.click(screen.getByRole('button', {name: `Buy ${run.shop!.offers[0].card.name} for ${SHOP_CARD_PRICE} gold`}));
        expect(keeper.lines.buy).toContain(bubble(container));
        expect(container.querySelectorAll('.speech-bubble')).toHaveLength(1);
        const said = bubble(container)!;
        act(() => { vi.advanceTimersByTime(lineMs(said) - 1); });
        expect(bubble(container)).toBe(said);
        act(() => { vi.advanceTimersByTime(1); });
        expect(bubble(container)).toBeUndefined();
      });

      it('has a word for a card removal', () => {
        const run = inShop(100, [...fresh().deck, REWARD_POOL[0]]);
        const {container} = render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={run} onExit={() => {}}/>);
        fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
        fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
        fireEvent.click(screen.getByRole('button', {name: 'Yes, remove', description: 'Remove one Strike from your deck?'}));
        expect(keeper.lines.remove).toContain(bubble(container));
      });
    });

    it('leaves for the map', () => {
      render(<RunComponent heroesHired={0} onHire={() => {}} initialRun={inShop(10)} onExit={() => {}}/>);
      fireEvent.click(screen.getByRole('button', {name: 'Leave the shop'}));
      expect(screen.getByText('Choose your next stop')).toBeTruthy();
    });
  });
});
