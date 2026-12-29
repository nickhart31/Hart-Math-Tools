// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import {CharacterType} from '../engine/battle/ICharacter';
import HealthBarComponent from './health-bar.component';

afterEach(cleanup);

const loss = (attacks: number, poison = 0) => ({attacks, poison});
const both = (attacks: number, poison = 0) => ({sure: loss(attacks, poison), worst: loss(attacks, poison)});

const hero = {characterType: CharacterType.HERO, name: 'Hero', health: 20, maxHealth: 40} as const;

describe('health bar', () => {
  it('stripes the health about to be lost over the end of the fill and says how much', () => {
    const {container} = render(<HealthBarComponent character={hero} incoming={both(6)}/>);
    expect((container.querySelector('.health-fill') as HTMLElement).style.width).toBe('50%');
    const stripe = container.querySelector('.health-incoming-bar') as HTMLElement;
    expect(stripe.style.left).toBe('35%');
    expect(stripe.style.width).toBe('15%');
    expect(screen.getByText('−6')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('20 of 40, about to lose 6 to attacks');
  });

  it('marks a lethal turn and shows nothing when no damage is coming', () => {
    const {container, rerender} = render(<HealthBarComponent character={hero} incoming={both(25)}/>);
    expect(container.querySelector('.health-bar-lethal')).not.toBeNull();
    expect(screen.getByText('−25')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('20 of 40, about to lose 25 to attacks');
    // the stripe stops at the health that is left
    const stripe = container.querySelector('.health-incoming-bar') as HTMLElement;
    expect(stripe.style.left).toBe('0%');
    expect(stripe.style.width).toBe('50%');
    rerender(<HealthBarComponent character={hero} incoming={both(0)}/>);
    expect(container.querySelector('.health-incoming-bar')).toBeNull();
  });

  it('keeps the fill at the health the hero has, so it does not grow back when the preview clears', () => {
    const {container, rerender} = render(<HealthBarComponent character={hero} incoming={{sure: loss(6), worst: loss(10)}}/>);
    const fill = container.querySelector('.health-fill') as HTMLElement;
    expect(fill.style.width).toBe('50%');
    rerender(<HealthBarComponent character={hero}/>);
    expect(fill.style.width).toBe('50%');
    expect(container.querySelector('.health-incoming-bar')).toBeNull();
    expect(container.querySelector('.health-maybe-bar')).toBeNull();
  });

  it('faintly stripes what confused enemies might take too, without saying whether they will', () => {
    const {container} = render(<HealthBarComponent character={hero} incoming={{sure: loss(6), worst: loss(10)}}/>);
    expect((container.querySelector('.health-fill') as HTMLElement).style.width).toBe('50%');
    const maybe = container.querySelector('.health-maybe-bar') as HTMLElement;
    expect(maybe.style.left).toBe('25%');
    expect(maybe.style.width).toBe('10%');
    expect(screen.getByText('−6 to 10')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('20 of 40, about to lose 6 to attacks, maybe 4 more');
    expect(container.querySelector('.health-bar-lethal')).toBeNull();
  });

  it('says "up to" when only confused enemies might hit', () => {
    render(<HealthBarComponent character={hero} incoming={{sure: loss(0), worst: loss(10)}}/>);
    expect(screen.getByText('up to −10')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('20 of 40, maybe 10 more');
  });

  it('stripes poison in green before the attacks, with one number for both', () => {
    const {container} = render(<HealthBarComponent character={hero} incoming={both(6, 4)}/>);
    const attacks = container.querySelector('.health-incoming-bar') as HTMLElement;
    expect(attacks.style.left).toBe('35%');
    expect(attacks.style.width).toBe('15%');
    const poison = container.querySelector('.health-poison-bar') as HTMLElement;
    expect(poison.style.left).toBe('25%');
    expect(poison.style.width).toBe('10%');
    expect(screen.getByText('−10')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe('20 of 40, about to lose 6 to attacks, 4 to poison');
  });

  it('stops the poison stripe at the health that is left after the attacks', () => {
    const {container} = render(<HealthBarComponent character={hero} incoming={both(18, 4)}/>);
    expect((container.querySelector('.health-poison-bar') as HTMLElement).style.width).toBe('5%');
    expect(container.querySelector('.health-bar-lethal')).not.toBeNull();
  });
});
