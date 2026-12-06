import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { LocaleContent } from '../content/content';
import { ReviewsSection } from './reviews';

const reviews: LocaleContent['reviews'] = {
  backgroundImage: '/uploads/reviews.webp',
  items: [
    { quote: 'First', name: 'A' },
    { quote: 'Second', name: 'B' },
    { quote: 'Third', name: 'C' },
  ],
};

describe('ReviewsSection', () => {
  let fixture: ComponentFixture<ReviewsSection>;
  let section: HTMLElement;

  const quote = () => section.querySelector('blockquote p')?.textContent?.trim();
  const position = () => section.querySelector('button + button + p')?.textContent?.trim();

  function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    section.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function swipe(dx: number, dy = 0, pointerType = 'touch'): void {
    const debug = fixture.debugElement.children[0];
    debug.triggerEventHandler('pointerdown', { pointerType, isPrimary: true, pointerId: 1, clientX: 200, clientY: 300 });
    debug.triggerEventHandler('pointerup', { pointerType, pointerId: 1, clientX: 200 + dx, clientY: 300 + dy });
    fixture.detectChanges();
  }

  function setup(content: LocaleContent['reviews'] = reviews): void {
    fixture = TestBed.createComponent(ReviewsSection);
    fixture.componentRef.setInput('reviews', content);
    fixture.componentRef.setInput('locale', 'en');
    fixture.detectChanges();
    section = fixture.nativeElement.querySelector('section');
  }

  beforeEach(() => setup());

  it('shows the first review and its position', () => {
    expect(quote()).toBe('“First”');
    expect(position()).toBe('1 / 3');
  });

  it('is focusable and announces changes politely', () => {
    expect(section.getAttribute('tabindex')).toBe('0');
    expect(section.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('prev/next buttons wrap around', () => {
    const [prev, next] = Array.from(section.querySelectorAll('button'));
    prev.click();
    fixture.detectChanges();
    expect(quote()).toBe('“Third”');
    next.click();
    next.click();
    fixture.detectChanges();
    expect(position()).toBe('2 / 3');
  });

  it('arrow keys switch reviews and do not scroll the page', () => {
    expect(press('ArrowRight').defaultPrevented).toBe(true);
    expect(quote()).toBe('“Second”');
    press('ArrowLeft');
    press('ArrowLeft');
    expect(quote()).toBe('“Third”');
  });

  it('leaves other keys and Alt+arrow (browser back) alone', () => {
    expect(press('ArrowLeft', { altKey: true }).defaultPrevented).toBe(false);
    expect(press('Tab').defaultPrevented).toBe(false);
    expect(quote()).toBe('“First”');
  });

  it('swipes on touch, ignoring short, vertical and mouse moves', () => {
    swipe(-80);
    expect(quote()).toBe('“Second”');
    swipe(80);
    expect(quote()).toBe('“First”');
    swipe(-20);
    swipe(-60, 120);
    swipe(-80, 0, 'mouse');
    expect(quote()).toBe('“First”');
  });

  it('a cancelled pointer (browser took over to scroll) does not swipe', () => {
    const debug = fixture.debugElement.children[0];
    debug.triggerEventHandler('pointerdown', { pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: 200, clientY: 300 });
    debug.triggerEventHandler('pointercancel', {});
    debug.triggerEventHandler('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 100, clientY: 300 });
    fixture.detectChanges();
    expect(quote()).toBe('“First”');
  });

  it('has no controls, tab stop or key handling with a single review', () => {
    fixture.destroy();
    setup({ ...reviews, items: [reviews.items[0]] });
    expect(section.querySelectorAll('button').length).toBe(0);
    expect(section.hasAttribute('tabindex')).toBe(false);
    expect(press('ArrowRight').defaultPrevented).toBe(false);
  });
});
