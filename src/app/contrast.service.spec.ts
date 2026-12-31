import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import Color from 'color';

import { contrast } from '../lib';
import { ContrastService } from './contrast.service';

describe('ContrastService', () => {
  let service: ContrastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContrastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('.setColor() updates the .color signal', () => {
    expect(service.color()).toBeUndefined();
    const color = new Color('#000');
    service.setColor(color);
    expect(service.color()).toEqual(color);
  });

  describe('.markChanged()', () => {
    it('updates the contrast color if the old color matches the current contrast color', () => {
      const oldColor = new Color('#000');
      const newColor = new Color('#fff');
      service.setColor(oldColor);
      service.markChanged(oldColor, newColor);
      expect(service.color()).toEqual(newColor);
    });

    it('does nothing if the old color does not match the current contrast color', () => {
      const oldColor = new Color('#000');
      const otherColor = new Color('#f00');
      const newColor = new Color('#fff');
      service.setColor(oldColor);
      service.markChanged(otherColor, newColor);
      expect(service.color()).toEqual(oldColor);
    });
  });

  describe('.clear()', () => {
    it('clears the contrast color', () => {
      const color = new Color('#000');
      service.setColor(color);
      service.clear();
      expect(service.color()).toBeUndefined();
    });
  });

  describe('.contrast()', () => {
    it('returns a signal that gives the contrast of the argument against the contrast color', () => {
      const color = new Color('#000');
      service.setColor(color);

      const otherColor = signal(new Color('#fff'));

      const sig = service.contrast(otherColor);
      expect(sig())
        .withContext('initial value')
        .toEqual(contrast(color, otherColor()));

      otherColor.set(new Color('#f00'));
      expect(sig())
        .withContext('after updating otherColor')
        .toEqual(contrast(color, otherColor()));

      service.setColor(new Color('#f00'));
      expect(sig())
        .withContext('after calling .setColor()')
        .toEqual(contrast(service.color()!, otherColor()));
    });
  });
});
