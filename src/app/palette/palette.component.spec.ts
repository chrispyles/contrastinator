/// <reference types="karma-viewport" />
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { DebugElement, signal, WritableSignal } from '@angular/core';
import {
  ComponentFixture,
  fakeAsync,
  flush,
  TestBed,
} from '@angular/core/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import Color from 'color';

import { query, queryAll } from '../../testing';
import { routes } from '../app.routes';
import { ColorsService } from '../colors.service';
import { PaletteComponent } from './palette.component';

const WANT_COLORS = [
  new Color('#000000'),
  new Color('#A1A1A1'),
  new Color('#50F0D3'),
  new Color('#A1D2E3'),
  new Color('#B2B3B4'),
  new Color('#FFFFFF'),
];

describe('PaletteComponent', () => {
  let fixture: ComponentFixture<PaletteComponent>;
  let de: DebugElement;
  let viewportWidth = 1000;
  let colorsSignal: WritableSignal<Color[]>;
  let errorSignal: WritableSignal<string | undefined>;
  let colorsServiceSpy: jasmine.SpyObj<ColorsService>;
  let routerNavigateByUrlSpy: jasmine.Spy<Router['navigateByUrl']>;

  beforeEach(async () => {
    // Ensure the testing browser meets minimum viewport size
    viewport.set(viewportWidth);

    colorsSignal = signal(WANT_COLORS);
    errorSignal = signal(undefined);
    colorsServiceSpy = jasmine.createSpyObj(
      'ColorsService',
      [
        'addNewColor',
        'changeColor',
        'removeColor',
        'moveColor',
        'randomize',
        'setLock',
      ],
      {
        colors: colorsSignal,
        // All colors except the one at index 2 will be unlocked
        locks: new Array(WANT_COLORS.length).fill(false).map((_, i) => i === 2),
        error: errorSignal,
      },
    );

    await TestBed.configureTestingModule({
      imports: [PaletteComponent, MatIconTestingModule, NoopAnimationsModule],
      providers: [provideRouter(routes)],
    }).compileComponents();

    TestBed.overrideProvider(ColorsService, { useValue: colorsServiceSpy });

    fixture = TestBed.createComponent(PaletteComponent);

    routerNavigateByUrlSpy = spyOn(
      fixture.debugElement.injector.get(Router),
      'navigateByUrl',
    );

    fixture.detectChanges();

    de = fixture.debugElement;
  });

  afterEach(() => viewport.reset());

  it('should render the header', () => {
    const headerDE = query(de, 'app-header');
    expect(headerDE).toBeTruthy();
    expect(headerDE.componentInstance.colors()).toEqual(WANT_COLORS);
  });

  describe('palette items', () => {
    it('should render a palette item for each color', () => {
      const paletteItemDEs = queryAll(de, 'app-palette-item');
      expect(paletteItemDEs.length).toBe(WANT_COLORS.length);
      expect(
        paletteItemDEs.map((de) => de.componentInstance.initialColor()),
      ).toEqual(WANT_COLORS);
    });

    it('should pass the correct inputs to each palette item', fakeAsync(() => {
      const paletteItemDEs = queryAll(de, 'app-palette-item');
      expect(
        paletteItemDEs.map((de) => de.componentInstance.initialColor()),
      ).toEqual(WANT_COLORS);
      expect(paletteItemDEs.map((de) => de.componentInstance.locked())).toEqual(
        colorsServiceSpy.locks,
      );
    }));

    it('should handle the colorChanged event from the palette item', () => {
      const newColor = new Color('#EEEEEE');
      const paletteItemDE = queryAll(de, 'app-palette-item')[1];
      paletteItemDE.componentInstance.colorChanged.emit(newColor);

      expect(colorsServiceSpy.changeColor).toHaveBeenCalledOnceWith(
        1,
        newColor,
      );
    });

    it('should handle the lockChanged event from the palette item', () => {
      const locked = true;
      const paletteItemDE = queryAll(de, 'app-palette-item')[1];
      paletteItemDE.componentInstance.lockChanged.emit(locked);

      expect(colorsServiceSpy.setLock).toHaveBeenCalledOnceWith(1, locked);
    });

    it('should handle the removed event from the palette item', () => {
      const paletteItemDE = queryAll(de, 'app-palette-item')[1];
      paletteItemDE.componentInstance.removed.emit(undefined);

      expect(colorsServiceSpy.removeColor).toHaveBeenCalledOnceWith(1);
    });

    it('should handle the moved event from the palette item', () => {
      const dir = 'left';
      const paletteItemDE = queryAll(de, 'app-palette-item')[1];
      paletteItemDE.componentInstance.moved.emit(dir);

      expect(colorsServiceSpy.moveColor).toHaveBeenCalledOnceWith(1, dir);
    });

    it('should toggle showActions on the palette item when the cursor enters and exits the element', () => {
      const paletteItemDE = queryAll(de, 'app-palette-item')[1];
      expect(paletteItemDE.componentInstance.showActions()).toBe(false);

      paletteItemDE.triggerEventHandler('mouseover');
      fixture.detectChanges();

      expect(paletteItemDE.componentInstance.showActions()).toBe(true);

      paletteItemDE.triggerEventHandler('mouseout');
      fixture.detectChanges();

      expect(paletteItemDE.componentInstance.showActions()).toBe(false);
    });
  });

  describe('add item buttons', () => {
    it('should render an add color button between each palette item', () => {
      expect(queryAll(de, '.add-item-button').length).toBe(
        WANT_COLORS.length - 1,
      );
    });

    it('should call ColorsService.addNewColor() when the add button is clicked', fakeAsync(() => {
      const btn = queryAll(de, '.add-item-button button')[2];
      btn.nativeElement.click();
      fixture.detectChanges();
      flush();

      // the button at index 2 is between palette items 2 and 3, so the new color will be at index 3
      expect(colorsServiceSpy.addNewColor).toHaveBeenCalledWith(3);
    }));
  });

  describe('color randomization', () => {
    it('should randomize the colors when the space bar is pressed', () => {
      de.nativeElement.dispatchEvent(
        new KeyboardEvent('keyup', { key: ' ', bubbles: true }),
      );

      expect(colorsServiceSpy.randomize).toHaveBeenCalledTimes(1);
    });

    it('should ignore other key presses', () => {
      de.nativeElement.dispatchEvent(
        new KeyboardEvent('keyup', { key: 'a', bubbles: true }),
      );

      expect(colorsServiceSpy.randomize).not.toHaveBeenCalled();
    });
  });

  it('should render an error dialog if parsing the colors fails', async () => {
    errorSignal.set('nope');
    const loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialogs = await loader.getAllHarnesses(MatDialogHarness);
    expect(dialogs.length).toBe(1);
    const dialogEl = await dialogs[0].host();
    expect(await dialogEl.text()).toBe('nope');
  });

  describe('viewport width', () => {
    beforeAll(() => (viewportWidth = 999));

    afterAll(() => (viewportWidth = 1000));

    it('should navigate to the viewport error page if the viewport is not wide enough', () => {
      expect(routerNavigateByUrlSpy).toHaveBeenCalledOnceWith(
        '/viewport-error',
      );
    });
  });
});
