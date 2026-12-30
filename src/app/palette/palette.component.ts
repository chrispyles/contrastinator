import { CommonModule, DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  HostListener,
  inject,
  OnInit,
  Signal,
} from '@angular/core';
import { Router } from '@angular/router';
import Color from 'color';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';

import { ColorMove, ColorsService } from '../colors.service';
import { HeaderComponent } from '../header/header.component';
import { PaletteItemComponent } from '../palette-item/palette-item.component';

/** A component that renders a color palette. */
@Component({
  selector: 'app-palette',
  standalone: true,
  imports: [
    ButtonModule,
    CommonModule,
    DialogModule,
    HeaderComponent,
    PaletteItemComponent,
  ],
  templateUrl: './palette.component.html',
  styleUrl: './palette.component.scss',
  providers: [ColorsService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--_num_palette_items]': 'colors().length',
  },
})
export class PaletteComponent implements OnInit {
  private readonly colorsService = inject(ColorsService);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  /** Whether the parser error dialog is open. */
  showParserErrorDialog = false;

  /**
   * A set of indices into {@link colors} that indicates which palette items should have their
   * action buttons showing.
   */
  readonly showActionsIndices = new Set<number>();

  constructor() {
    effect(() => {
      const err = this.colorsService.error();
      this.showParserErrorDialog = !!err;
    });
  }

  ngOnInit(): void {
    // Redirect user to the viewport error page if the device is too small.
    if (window.innerWidth < 1000) {
      this.router.navigateByUrl('/viewport-error');
      return;
    }
  }

  /** An event listener that randomizes the unlocked colors whenever the user presses the space bar. */
  @HostListener('document:keyup', ['$event'])
  onBodyKeyup(evt: KeyboardEvent) {
    if (evt.key !== ' ') return;
    this.randomizeColors();
  }

  get colors(): Signal<readonly Color[]> {
    return this.colorsService.colors;
  }

  get parseError(): Signal<string | undefined> {
    return this.colorsService.error;
  }

  /** Whether the color with the specified index is locked. */
  isLocked(i: number) {
    return this.colorsService.locks[i];
  }

  /** Set whether the color with the specified index is locked. */
  setLock(i: number, locked: boolean) {
    this.colorsService.setLock(i, locked);
    // Un-focus the button element so that the next space bar press doesn't turn off the lock.
  }

  /** Add a new random color at the specified index. */
  addNewColor(index: number) {
    this.colorsService.addNewColor(index);
  }

  /** Update the color at the specified index. */
  colorChanged(i: number, c: Color) {
    this.colorsService.changeColor(i, c);
  }

  /** Remove the color at the specified index. */
  remove(i: number) {
    this.colorsService.removeColor(i);
  }

  /** Move the color at the specified index in the provided direction. */
  move(i: number, dir: ColorMove) {
    this.colorsService.moveColor(i, dir);
  }

  /** Replace all unlocked colors with new random colors. */
  randomizeColors() {
    this.colorsService.randomize();
  }
}
