import {
  effect,
  inject,
  Injectable,
  OnDestroy,
  Signal,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Color from 'color';
import { first, Subject, takeUntil } from 'rxjs';

import { decodeColors, encodeColors, randomColor } from '../lib';
import { ColorHistoryService } from './color-history.service';
import { ContrastService } from './contrast.service';

export type ColorMove = 'left' | 'right';

/**
 * A service for managing and manipulating the active set of colors in the palette.
 *
 * N.B. This can't be provided in the root injector because it injects ActivatedRoute, which needs
 * to be injected from the route page component to get the route's params.
 */
@Injectable()
export class ColorsService implements OnDestroy {
  /** The current set of colors in the palette. */
  private readonly colorsInternal = signal<Color[]>([]);

  /** A list indicating which colors are currently locked, in the same order as {@link colorsInternal}. */
  private locksInternal: boolean[] = [];

  /** An error message thrown while parsing the encoded colors. */
  private readonly errorInternal = signal<string | undefined>(undefined);

  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly colorHistoryService = inject(ColorHistoryService);
  private readonly contrastService = inject(ContrastService);
  private readonly router = inject(Router);

  private readonly destroyed = new Subject<void>();

  constructor() {
    // Every time the list of colors changes, add a new entry to the color history.
    effect(() => this.colorHistoryService.add(this.colors()));

    // Initialize the colors and locks from the ActivatedRoute.
    this.activatedRoute.paramMap
      .pipe(first(), takeUntil(this.destroyed))
      .subscribe((paramMap) => {
        let colors = randomColorSet();
        const encodedColors = paramMap.get('encodedColors');
        if (encodedColors) {
          try {
            colors = decodeColors(encodedColors);
          } catch (e) {
            console.error(e);
            this.errorInternal.set((e as Error).toString());
          }
        }
        this.update(colors, new Array(colors.length).fill(false));
      });
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }

  /** The current set of colors in the palette. */
  get colors(): Signal<readonly Color[]> {
    return this.colorsInternal;
  }

  /** A list indicating which colors are currently locked, in the same order as {@link colors}. */
  get locks(): readonly boolean[] {
    return this.locksInternal;
  }

  /** An error message thrown while parsing the encoded colors. */
  get error(): Signal<string | undefined> {
    return this.errorInternal;
  }

  /** Update the palette to the provided set of colors. Does not update the locks. */
  update(colors: readonly Color[], locks: readonly boolean[]) {
    this.colorsInternal.set(Array.from(colors));
    this.locksInternal = Array.from(locks);
    this.router.navigate([`/${encodeColors(colors)}`]);
  }

  /** Create a copy of the color and lock arrays for modification. */
  private copyData(): [Color[], boolean[]] {
    return [this.colors().slice(), this.locks.slice()];
  }

  /** Add a random new color at the specified index. */
  addNewColor(index: number) {
    const [colors, locks] = this.copyData();
    colors.splice(index, 0, randomColor());
    locks.splice(index, 0, false);
    this.update(colors, locks);
  }

  /** Change the color at the specified index to the provided color. */
  changeColor(index: number, color: Color) {
    const [colors, locks] = this.copyData();
    colors.splice(index, 1, color);
    this.update(colors, locks);
  }

  /** Remove the color at the specified index. */
  removeColor(index: number) {
    const [colors, locks] = this.copyData();
    colors.splice(index, 1);
    locks.splice(index, 1);
    this.update(colors, locks);
  }

  /** Move the color at the specified index in the specified direction. */
  moveColor(index: number, dir: ColorMove) {
    const [colors, locks] = this.copyData();
    // Do nothing if trying to move a boundary color past the boundary.
    if (
      (index === 0 && dir === 'left') ||
      (index === colors.length - 1 && dir === 'right')
    ) {
      return;
    }
    if (dir === 'right') index += 1;
    const [c] = colors.splice(index, 1);
    colors.splice(index - 1, 0, c);
    const [l] = locks.splice(index, 1);
    locks.splice(index - 1, 0, l);
    this.update(colors, locks);
  }

  /** Replace all unlocked colors with random colors. */
  randomize() {
    const [colors, locks] = this.copyData();
    for (let i = 0; i < colors.length; i++) {
      if (locks[i]) continue;
      const nc = randomColor();
      this.contrastService.markChanged(colors[i], nc);
      colors[i] = nc;
    }
    this.update(colors, locks);
  }

  /** Set whether the color at the specified index is locked. */
  setLock(index: number, locked: boolean) {
    this.locksInternal[index] = locked;
  }

  goTo(colors: readonly Color[]) {
    const locks = new Array(colors.length).fill(false);
    this.update(colors, locks);
  }
}

/** Generate a set of 6 random colors. */
function randomColorSet(): Color[] {
  return new Array(6).fill(undefined).map(randomColor);
}
