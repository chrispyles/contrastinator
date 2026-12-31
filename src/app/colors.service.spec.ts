import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
  Router,
} from '@angular/router';
import Color from 'color';
import { of } from 'rxjs';

import { encodeColors } from '../lib';
import { routes } from './app.routes';
import { ColorsService } from './colors.service';

const WANT_COLORS = [
  new Color('#000000'),
  new Color('#A1A2A3'),
  new Color('#FFFFFF'),
];

// The color that randomColor will always return based on the stub of Math.random below.
const NEW_RANDOM_COLOR = new Color('rgb(128, 128, 128)');

describe('ColorsService', () => {
  let encodedColors: string | undefined;
  let paramMapSpy: jasmine.Spy;
  let service: ColorsService;
  let updateSpy: jasmine.Spy;
  let routerSpy: jasmine.Spy;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [ColorsService, provideRouter(routes)],
    });

    paramMapSpy = spyOnProperty(
      TestBed.inject(ActivatedRoute),
      'paramMap',
    ).and.returnValue(
      of(
        convertToParamMap({
          encodedColors: encodedColors ?? '000000-A1A2A3-FFFFFF',
        }),
      ),
    );

    routerSpy = spyOn(TestBed.inject(Router), 'navigate');

    spyOn(Math, 'random').and.returnValue(0.5);

    service = TestBed.inject(ColorsService);
    updateSpy = spyOn(service, 'update').and.callThrough();
  });

  describe('init', () => {
    describe('.colors', () => {
      it('should be an array of the colors from the route', () => {
        expect(service.colors()).toEqual(WANT_COLORS);
      });
    });

    describe('.locks', () => {
      it('should be an array of false the same length as .colors', () => {
        expect(service.locks).toEqual(
          new Array(WANT_COLORS.length).fill(false),
        );
      });
    });

    describe('.error', () => {
      it('should be undefined if the color parsing is successful', () => {
        expect(service.error()).toBeUndefined();
      });

      describe('', () => {
        beforeAll(() => {
          encodedColors = '00000';
          spyOn(console, 'error'); // suppress the console.error call in the error handling
        });

        afterAll(() => (encodedColors = undefined));

        it('should be a string if the color parsing is unsuccessful', () => {
          expect(service.error()).toBe(
            'Error: Unable to parse color from string: #00000',
          );
        });
      });
    });
  });

  describe('.update()', () => {
    const UPDATED_COLORS = [
      new Color('#001'),
      new Color('#002'),
      new Color('#003'),
      new Color('#004'),
    ];

    const UPDATED_LOCKS = [false, false, true, false];

    it('updates the colors signal', () => {
      service.update(UPDATED_COLORS, UPDATED_LOCKS);
      expect(service.colors()).toEqual(UPDATED_COLORS);
    });

    it('updates the locks array', () => {
      service.update(UPDATED_COLORS, UPDATED_LOCKS);
      expect(service.locks).toEqual(UPDATED_LOCKS);
    });

    it('updates the router', () => {
      routerSpy.calls.reset();
      service.update(UPDATED_COLORS, UPDATED_LOCKS);
      expect(routerSpy).toHaveBeenCalledOnceWith([
        `/${encodeColors(UPDATED_COLORS)}`,
      ]);
    });
  });

  describe('.addNewColor()', () => {
    it('calls .update() with correct new data', () => {
      service.addNewColor(1);
      expect(updateSpy).toHaveBeenCalledOnceWith(
        [WANT_COLORS[0], NEW_RANDOM_COLOR, ...WANT_COLORS.slice(1)],
        [false, false, false, false],
      );
    });
  });

  describe('.changeColor()', () => {
    it('calls .update() with correct new data', () => {
      const newColor = new Color('#eee');
      service.changeColor(1, newColor);
      expect(updateSpy).toHaveBeenCalledOnceWith(
        [WANT_COLORS[0], newColor, WANT_COLORS[2]],
        [false, false, false],
      );
    });
  });

  describe('.removeColor()', () => {
    it('calls .update() with correct new data', () => {
      service.removeColor(2);
      expect(updateSpy).toHaveBeenCalledOnceWith(WANT_COLORS.slice(0, 2), [
        false,
        false,
      ]);
    });
  });

  describe('.moveColor()', () => {
    // Lock one of the colors to check that the locks are also accounted for correctly.
    beforeEach(() => service.setLock(1, true));

    it('calls .update() with correct new data for a move left', () => {
      service.moveColor(1, 'left');
      expect(updateSpy).toHaveBeenCalledOnceWith(
        [WANT_COLORS[1], WANT_COLORS[0], WANT_COLORS[2]],
        [true, false, false],
      );
    });

    it('calls .update() with correct new data for a move right', () => {
      service.moveColor(1, 'right');
      expect(updateSpy).toHaveBeenCalledOnceWith(
        [WANT_COLORS[0], WANT_COLORS[2], WANT_COLORS[1]],
        [false, false, true],
      );
    });

    it('handles boundaries correctly', () => {
      service.moveColor(0, 'left');
      expect(updateSpy)
        .withContext('moving first color left')
        .not.toHaveBeenCalled();

      service.moveColor(WANT_COLORS.length - 1, 'right');
      expect(updateSpy)
        .withContext('moving last color right')
        .not.toHaveBeenCalled();
    });
  });

  describe('.randomize()', () => {
    // Lock one of the colors to check that the locks are also accounted for correctly.
    beforeEach(() => service.setLock(1, true));

    it('calls .update() with correct new data', () => {
      service.randomize();
      expect(updateSpy).toHaveBeenCalledOnceWith(
        [NEW_RANDOM_COLOR, WANT_COLORS[1], NEW_RANDOM_COLOR],
        [false, true, false],
      );
    });
  });

  describe('.setLock()', () => {
    it('updates the locks array in-place', () => {
      const origLocks = service.locks;
      service.setLock(1, true);
      expect(service.locks).toBe(origLocks);
      expect(service.locks).toEqual([false, true, false]);
    });
  });
});
