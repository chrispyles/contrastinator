import { DebugElement } from '@angular/core';
import {
  ComponentFixture,
  fakeAsync,
  flush,
  TestBed,
} from '@angular/core/testing';
import Color from 'color';
import { MessageService } from 'primeng/api';

import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { query } from '../../testing';
import { ColorHistoryService } from '../color-history.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  const colorHistory: string[][] = [
    ['#000000', '#A1A1A1', '#FFFFFF'],
    ['#000000', '#A1A1A1', '#FFFFFF', '#A20D03'],
    ['#0000AA', '#AAAAAA', '#DEADBE'],
  ];

  let fixture: ComponentFixture<HeaderComponent>;
  let de: DebugElement;
  let pMessageServiceAddSpy: jasmine.Spy;
  let routerNavigateSpy: jasmine.Spy;

  beforeEach(async () => {
    const colorHistoryService = jasmine.createSpyObj(
      'ColorHistoryService',
      ['add'],
      { history: colorHistory.map((a) => a.map((s) => new Color(s))) }
    );

    await TestBed.configureTestingModule({
      imports: [HeaderComponent, NoopAnimationsModule],
      providers: [
        MessageService,
        { provide: ColorHistoryService, useValue: colorHistoryService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('colors', []);
    fixture.detectChanges();

    de = fixture.debugElement;

    pMessageServiceAddSpy = spyOn(TestBed.inject(MessageService), 'add');
    routerNavigateSpy = spyOn(TestBed.inject(Router), 'navigate');
  });

  const openHistoryPanel = () => {
    const btn = query(de, '[data-test-id="history-button"]');
    btn.nativeElement.click();
    // Run two change detection cycles since it takes 1 to open the overlay panel
    // and a second to render the history container.
    fixture.detectChanges();
    flush();
    fixture.detectChanges();
    flush();
  };

  describe('history button', () => {
    it('should open history panel', fakeAsync(() => {
      openHistoryPanel();
      expect(query(de, '.history-container')).toBeTruthy();
    }));
  });

  describe('history panel', () => {
    it('should render the color history', fakeAsync(() => {
      openHistoryPanel();
      const items = Array.from(
        document.querySelectorAll('.p-overlaypanel-content .history-item')
      );
      expect(items.map((i) => i.children.length)).toEqual(
        colorHistory.map((i) => i.length)
      );
    }));

    it('should set the background color on each history item', fakeAsync(() => {
      openHistoryPanel();
      document
        .querySelectorAll<HTMLDivElement>('.history-container .history-item')[1]
        .click();
      flush();
      expect(routerNavigateSpy).toHaveBeenCalledOnceWith([
        '/' + colorHistory[1].map((s) => s.substring(1)).join('-'),
      ]);
    }));

    it('should navigate to a palette when it is clicked', fakeAsync(() => {
      openHistoryPanel();
      const items = Array.from(
        document.querySelectorAll<HTMLDivElement>(
          '.p-overlaypanel-content .history-item'
        )
      );
      expect(
        items.map((i) =>
          Array.from(i.children).map((hi) =>
            new Color((hi as HTMLDivElement).style.backgroundColor).hex()
          )
        )
      ).toEqual(colorHistory);
    }));
  });

  describe('contrast button', () => {
    it('should open the contrast dialog', fakeAsync(() => {
      const btn = query(de, '[data-test-id="contrast-button"]');
      btn.nativeElement.click();
      fixture.detectChanges();
      flush();
      expect(query(de, 'p-dialog').componentInstance.visible).toBe(true);
      expect(query(de, 'p-dialog app-contrast-chart')).toBeTruthy();
      expect(
        query(de, 'app-contrast-chart').componentInstance.colors()
      ).toEqual(fixture.componentInstance.colors());
    }));
  });

  describe('share button', () => {
    it('should copy the current URL to the clipboard', fakeAsync(() => {
      const copySpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(
        Promise.resolve()
      );
      query(de, '[data-test-id="share-button"]').nativeElement.click();
      flush();
      expect(copySpy).toHaveBeenCalledOnceWith(location.toString());
    }));

    it('should show a confirmation message', fakeAsync(() => {
      const copySpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(
        Promise.resolve()
      );
      query(de, '[data-test-id="share-button"]').nativeElement.click();
      flush();
      expect(pMessageServiceAddSpy).toHaveBeenCalledOnceWith({
        summary: 'Link copied to clipboard',
      });
    }));
  });
});
