import {endDrag, moveDrag, startDrag} from './cardDrag';

const start = (cardId: number, pointerId: number) => ({cardId, pointerId, x: 10, y: 20, offsetX: 1, offsetY: 2});

describe('cardDrag', () => {
  it('starts a drag when none is active', () => {
    expect(startDrag(undefined, start(3, 1))).toEqual(start(3, 1));
  });

  it('ignores a second card while one is being dragged', () => {
    const dragging = startDrag(undefined, start(3, 1));
    expect(startDrag(dragging, start(5, 2))).toBe(dragging);
  });

  it('ignores a second pointer on the same card', () => {
    const dragging = startDrag(undefined, start(3, 1));
    expect(startDrag(dragging, start(3, 2))).toBe(dragging);
  });

  it('follows the dragging pointer and remembers the target under it', () => {
    const dragging = startDrag(undefined, start(3, 1));
    expect(moveDrag(dragging, 1, 50, 60, 7)).toEqual({...start(3, 1), x: 50, y: 60, targetId: 7});
  });

  it('ignores movement from other pointers', () => {
    const dragging = startDrag(undefined, start(3, 1));
    expect(moveDrag(dragging, 2, 50, 60, 7)).toBe(dragging);
  });

  it('ignores movement when nothing is being dragged', () => {
    expect(moveDrag(undefined, 1, 50, 60)).toBeUndefined();
  });

  it('only the dragging pointer ends the drag', () => {
    const dragging = startDrag(undefined, start(3, 1));
    expect(endDrag(dragging, 2)).toBe(dragging);
    expect(endDrag(dragging, 1)).toBeUndefined();
  });

  it('allows a new drag once the last one ended', () => {
    const ended = endDrag(startDrag(undefined, start(3, 1)), 1);
    expect(startDrag(ended, start(5, 2))).toEqual(start(5, 2));
  });
});
