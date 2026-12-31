import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { DebugElement, TemplateRef } from '@angular/core';
import {
  ComponentFixture,
  fakeAsync,
  flush,
  TestBed,
} from '@angular/core/testing';
import { FakeMatIconRegistry } from '@angular/material/icon/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import Color from 'color';

import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';

import { query, queryDialogElement } from '../../testing';
import { ColorHistoryService } from '../color-history.service';
import { ColorsService } from '../colors.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  const colorHistory: string[][] = [
    ['#000000', '#A1A1A1', '#FFFFFF'],
    ['#000000', '#A1A1A1', '#FFFFFF', '#A20D03'],
    ['#0000AA', '#AAAAAA', '#DEADBE'],
  ];

  let fixture: ComponentFixture<HeaderComponent>;
  let de: DebugElement;
  let colorsService: jasmine.SpyObj<Partial<ColorsService>>;
  let matDialogOpenSpy: jasmine.Spy;
  let matSnackBarOpenSpy: jasmine.Spy;
  let routerNavigateSpy: jasmine.Spy;

  beforeEach(async () => {
    const colorHistoryService = jasmine.createSpyObj(
      'ColorHistoryService',
      ['add'],
      { history: colorHistory.map((a) => a.map((s) => new Color(s))) },
    );
    colorsService = jasmine.createSpyObj('ColorsService', ['goTo']);

    await TestBed.configureTestingModule({
      imports: [HeaderComponent, NoopAnimationsModule],
      providers: [
        MatSnackBar,
        FakeMatIconRegistry,
        { provide: ColorsService, useValue: colorsService },
        { provide: ColorHistoryService, useValue: colorHistoryService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('colors', []);
    fixture.detectChanges();

    de = fixture.debugElement;

    matDialogOpenSpy = spyOn(
      TestBed.inject(MatDialog),
      'open',
    ).and.callThrough();
    matSnackBarOpenSpy = spyOn(TestBed.inject(MatSnackBar), 'open');
    routerNavigateSpy = spyOn(TestBed.inject(Router), 'navigate');
  });

  const openHistoryPanel = () => {
    const btn = query(de, '[data-test-id="history-button"]');
    btn.nativeElement.click();
  };

  describe('history button', () => {
    it('should open history panel', fakeAsync(() => {
      openHistoryPanel();
      expect(queryDialogElement('.history-item')).toBeTruthy();
    }));
  });

  describe('history panel', () => {
    it('should render the color history', fakeAsync(() => {
      openHistoryPanel();
      const items = Array.from(
        document.querySelectorAll('[mat-menu-item].history-item'),
      );
      expect(
        items.map((i) => i.querySelectorAll('.history-item-color').length),
      ).toEqual(colorHistory.map((i) => i.length));
    }));

    it('should set the background color on each history item', async () => {
      openHistoryPanel();
      const items = Array.from(
        document.querySelectorAll<HTMLDivElement>(
          '[mat-menu-item].history-item',
        ),
      );
      expect(
        items.map((i) =>
          Array.from(i.querySelectorAll('.history-item-color')).map((hi) =>
            new Color((hi as HTMLDivElement).style.backgroundColor).hex(),
          ),
        ),
      ).toEqual(colorHistory);
    });

    it('should update the ColorsService to a palette when it is clicked', async () => {
      openHistoryPanel();
      const loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
      const harness = await loader.getHarness(MatMenuHarness);
      await (await harness.getItems())[1].click();
      expect(colorsService.goTo).toHaveBeenCalledOnceWith(
        colorHistory[1].map((c) => new Color(c)),
      );
    });
  });

  describe('contrast button', () => {
    it('should open the contrast dialog', fakeAsync(() => {
      const btn = query(de, '[data-test-id="contrast-button"]');
      btn.nativeElement.click();
      flush();
      expect(matDialogOpenSpy).toHaveBeenCalledOnceWith(
        jasmine.any(TemplateRef),
      );
      const chart = queryDialogElement('app-contrast-chart');
      expect(chart.componentInstance.colors()).toEqual(
        fixture.componentInstance.colors(),
      );
    }));
  });

  describe('share button', () => {
    it('should copy the current URL to the clipboard', fakeAsync(() => {
      const copySpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(
        Promise.resolve(),
      );
      query(de, '[data-test-id="share-button"]').nativeElement.click();
      flush();
      expect(copySpy).toHaveBeenCalledOnceWith(location.toString());
    }));

    it('should show a confirmation message', fakeAsync(() => {
      const copySpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(
        Promise.resolve(),
      );
      query(de, '[data-test-id="share-button"]').nativeElement.click();
      flush();
      expect(matSnackBarOpenSpy).toHaveBeenCalledOnceWith(
        'Link copied to clipboard',
      );
    }));
  });
});
