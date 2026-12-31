import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Color from 'color';
import { NgxColorsTriggerDirective } from 'ngx-colors';

import { By } from '@angular/platform-browser';
import { contrast } from '../../lib';
import { query } from '../../testing';
import { ContrastService } from '../contrast.service';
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
    function setPickerColor(hex: string) {
      const dir = fixture.debugElement.query(
        By.directive(NgxColorsTriggerDirective),
      );
      dir.triggerEventHandler('ngModelChange', hex);
      dir.triggerEventHandler('close');
      fixture.detectChanges();
    }

    it('opens the color picker', () => {
      query(de, '[data-test-id="color-picker-button"]').nativeElement.click();
      expect(document.querySelector('ngx-colors-panel')).toEqual(
        jasmine.anything(),
      );
    });

    it("replaces the item's color with the color emitted by the picker", () => {
      setPickerColor('#0F0');
      const style = window.getComputedStyle(de.nativeElement);
      expect(style.backgroundColor).toBe(new Color('#0F0').rgb().toString());
    });

    it('emits the colorChanged event when the color picker closes', () => {
      const calls: Color[] = [];
      fixture.componentInstance.colorChanged.subscribe((c) => calls.push(c));

      setPickerColor('#0F0');
      expect(calls).toEqual([new Color('#0F0')]);
    });

    it('updates the ContrastService when the color picker closes', () => {
      const spy = spyOn(TestBed.inject(ContrastService), 'markChanged');
      setPickerColor('#0F0');
      expect(spy).toHaveBeenCalledOnceWith(COLOR, new Color('#0F0'));
    });
  });

  describe('contrast color button', () => {
    it("toggles the item's color as the contrast color", () => {
      const service = TestBed.inject(ContrastService);
      const setColorSpy = spyOn(service, 'setColor').and.callThrough();
      const clearSpy = spyOn(service, 'clear');

      const btn = query(
        de,
        '[data-test-id="contrast-color-button"]',
      ).nativeElement;
      btn.click();
      expect(setColorSpy)
        .withContext('first click')
        .toHaveBeenCalledOnceWith(COLOR);
      expect(clearSpy).withContext('first click').not.toHaveBeenCalled();

      btn.click();
      expect(clearSpy).withContext('second click').toHaveBeenCalledOnceWith();
    });
  });

  describe('move buttons', () => {
    let calls: string[];

    beforeEach(() => {
      calls = [];
      fixture.componentInstance.moved.subscribe((c) => calls.push(c));
    });

    it('moves the palette item to the left', () => {
      query(de, '[data-test-id="move-left-button"]').nativeElement.click();
      expect(calls).toEqual(['left']);
    });

    it('moves the palette item to the right', () => {
      query(de, '[data-test-id="move-right-button"]').nativeElement.click();
      expect(calls).toEqual(['right']);
    });
  });

  describe('lock button', () => {
    it('toggles the lock state of the color', () => {
      const calls: boolean[] = [];
      fixture.componentInstance.lockChanged.subscribe((c) => calls.push(c));

      const btn = query(de, '[data-test-id="lock-button"]').nativeElement;
      btn.click();
      expect(calls).withContext('first click').toEqual([true]);

      // Update the input to simulate the parent component handling the lockChanged event.
      fixture.componentRef.setInput('locked', true);
      btn.click();
      expect(calls).withContext('second click').toEqual([true, false]);
    });

    it('blurs the button element', () => {
      // .focus() won't work unless the button is visible.
      fixture.componentRef.setInput('showActions', true);
      fixture.detectChanges();

      const btn = query(de, '[data-test-id="lock-button"]').nativeElement;
      btn.focus();
      expect(document.activeElement).withContext('before click').toBe(btn);

      btn.click();
      expect(document.activeElement).withContext('after click').not.toBe(btn);
    });
  });

  describe('contrast display', () => {
    it('shows the contrast against the contrast color', () => {
      const contrastColor = new Color('#0F0');
      TestBed.inject(ContrastService).setColor(contrastColor);
      fixture.detectChanges();

      expect(
        query(de, '[data-test-id="contrast-text"]').nativeElement.textContent,
      ).toBe(contrast(COLOR, contrastColor).toString());
    });

    it('shows nothing if there is no contrast color', () => {
      expect(query(de, '[data-test-id="contrast-text"]')).toBeNull();
    });
  });

  describe('hex input', () => {
    it('lets the user enter a different hex code', () => {
      const calls: Color[] = [];
      fixture.componentInstance.colorChanged.subscribe((c) => calls.push(c));

      query(de, '[data-test-id="hex-text"]').nativeElement.click();
      fixture.detectChanges();

      const input = query(de, '[data-test-id="hex-input"]').nativeElement;
      input.value = '#0F0';
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(calls).toEqual([new Color('#0F0')]);
    });
  });
});
