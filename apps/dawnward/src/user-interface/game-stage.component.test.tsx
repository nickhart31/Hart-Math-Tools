// @vitest-environment jsdom
import {cleanup, createEvent, fireEvent, render, screen} from '@testing-library/react';
import {allowsContextMenu} from './contextMenu';
import GameStage from './game-stage.component';

afterEach(cleanup);

describe('the right-click menu', () => {
  it('is blocked in the game but still opens in text fields', () => {
    render(<GameStage><button>Play</button><input aria-label='Hero name'/></GameStage>);
    const onButton = createEvent.contextMenu(screen.getByRole('button'));
    fireEvent(screen.getByRole('button'), onButton);
    expect(onButton.defaultPrevented).toBe(true);
    const inField = createEvent.contextMenu(screen.getByLabelText('Hero name'));
    fireEvent(screen.getByLabelText('Hero name'), inField);
    expect(inField.defaultPrevented).toBe(false);
  });

  it('is also blocked outside the stage, such as on a dragged card drawn on the page', () => {
    render(<GameStage><span/></GameStage>);
    const onPage = createEvent.contextMenu(document.body);
    fireEvent(document.body, onPage);
    expect(onPage.defaultPrevented).toBe(true);
    expect(allowsContextMenu(null)).toBe(false);
  });
});
