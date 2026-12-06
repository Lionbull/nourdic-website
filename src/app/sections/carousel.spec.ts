import { keyStep, SWIPE_THRESHOLD, swipeStep, wrapIndex } from './carousel';

const key = (key: string, modifiers: Partial<Record<'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey', boolean>> = {}) => ({
  key,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  ...modifiers,
});

describe('wrapIndex', () => {
  it('moves forward and back', () => {
    expect(wrapIndex(0, 1, 3)).toBe(1);
    expect(wrapIndex(2, -1, 3)).toBe(1);
  });

  it('wraps around both ends', () => {
    expect(wrapIndex(2, 1, 3)).toBe(0);
    expect(wrapIndex(0, -1, 3)).toBe(2);
  });

  it('stays at 0 for an empty list', () => {
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });
});

describe('swipeStep', () => {
  it('swiping left goes to the next item, right to the previous', () => {
    expect(swipeStep(-80, 5)).toBe(1);
    expect(swipeStep(80, -5)).toBe(-1);
  });

  it('ignores short moves', () => {
    expect(swipeStep(-(SWIPE_THRESHOLD - 1), 0)).toBe(0);
  });

  it('ignores mostly vertical moves (scrolling)', () => {
    expect(swipeStep(-60, 90)).toBe(0);
  });
});

describe('keyStep', () => {
  it('maps the left and right arrows', () => {
    expect(keyStep(key('ArrowLeft'))).toBe(-1);
    expect(keyStep(key('ArrowRight'))).toBe(1);
  });

  it('ignores other keys and arrows with modifiers', () => {
    expect(keyStep(key('ArrowUp'))).toBe(0);
    expect(keyStep(key('Enter'))).toBe(0);
    expect(keyStep(key('ArrowLeft', { altKey: true }))).toBe(0);
    expect(keyStep(key('ArrowRight', { ctrlKey: true }))).toBe(0);
  });
});
