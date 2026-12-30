import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Color from 'color';

import { query } from '../../testing';
import { PaletteItemComponent } from './palette-item.component';

const COLOR = new Color('#F00');

describe('PaletteItemComponent', () => {
  let fixture: ComponentFixture<PaletteItemComponent>;
  let de: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaletteItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaletteItemComponent);
    fixture.componentRef.setInput('color', COLOR);
    fixture.componentRef.setInput('locked', false);
    fixture.detectChanges();

    de = fixture.debugElement;
  });

  it("should have the item's color as its background color", () => {
    const style = window.getComputedStyle(de.nativeElement);
    expect(style.backgroundColor).toBe(COLOR.rgb().toString());
  });

  describe('remove color button', () => {
    it('emits the removed event', () => {
      let calls = 0;
      fixture.componentInstance.removed.subscribe(() => calls++);
      query(de, '[data-test-id="remove-button"]').nativeElement.click();
      expect(calls).toBe(1);
    });
  });

  describe('color picker button', () => {
    it('opens the color picker', () => {
      pending('TODO');
    });

    it("replaces the item's color with the color emitted by the picker", () => {
      pending('TODO');
    });

    it('emits the colorChanged event when the color picker closes', () => {
      pending('TODO');
    });

    it('updates the ContrastService when the color picker closes', () => {
      pending('TODO');
    });
  });

  describe('contrast color button', () => {
    it("toggles the item's color as the contrast color", () => {
      pending('TODO');
    });
  });

  describe('move buttons', () => {
    it('moves the palette item to the left', () => {
      pending('TODO');
    });

    it('moves the palette item to the right', () => {
      pending('TODO');
    });
  });

  describe('lock button', () => {
    it('toggles the lock state of the color', () => {
      pending('TODO');
    });

    it('blurs the button element', () => {
      pending('TODO');
    });
  });

  it('shows the contrast against the contrast color', () => {
    pending('TODO');
  });

  describe('hex input', () => {
    it('lets the user enter a different hex code', () => {
      pending('TODO');
    });
  });
});
