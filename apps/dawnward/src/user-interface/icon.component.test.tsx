// @vitest-environment jsdom
import {cleanup, render, screen} from '@testing-library/react';
import Icon from './icon.component';
import {ICONS} from './icons';

afterEach(cleanup);

describe('Icon', () => {
  it('draws a 24x24 outline in the text color, hidden from screen readers by default', () => {
    const {container} = render(<Icon name='block'/>);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('class')).toBe('icon');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.children).toHaveLength(ICONS.block.length);
  });

  it('can be filled, and named for screen readers', () => {
    render(<Icon name='dot' filled label='Current phase'/>);
    const svg = screen.getByRole('img', {name: 'Current phase'});
    expect(svg.getAttribute('fill')).toBe('currentColor');
  });
});
