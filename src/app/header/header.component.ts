import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialog,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MAT_TOOLTIP_DEFAULT_OPTIONS,
  MatTooltip,
} from '@angular/material/tooltip';
import Color from 'color';

import { Router } from '@angular/router';
import { ColorHistoryService } from '../color-history.service';
import { ColorsService } from '../colors.service';
import { ContrastChartComponent } from '../contrast-chart/contrast-chart.component';

/** The application header. */
@Component({
    selector: 'app-header',
    imports: [
        ContrastChartComponent,
        MatButtonModule,
        MatDialogClose,
        MatDialogContent,
        MatDialogTitle,
        MatIconModule,
        MatMenuModule,
        MatTooltip,
    ],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: MAT_TOOLTIP_DEFAULT_OPTIONS,
            useValue: {
                position: 'left',
                disableTooltipInteractivity: true, // hide immediately on mouseleave
            },
        },
    ]
})
export class HeaderComponent implements AfterViewInit {
  readonly colors = input.required<readonly Color[]>();

  /** Whether the color contrast chart dialog is currently open. */
  showContrastChart = false;

  /** Whether the history dropdown is currently open. */
  showHistory = false;

  readonly colorHistoryService = inject(ColorHistoryService);
  readonly matDialog = inject(MatDialog);
  private readonly colorsService = inject(ColorsService);
  private readonly el = inject(ElementRef);
  private readonly matSnackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  ngAfterViewInit(): void {
    // Not sure why this can't be in the scss file but it has different results if it's applied
    // before or after the initial paint.
    this.el.nativeElement.style.position = 'relative';
  }

  /** Copy the URL of the current palette to the user's clipboard. */
  async share() {
    await navigator.clipboard.writeText(location.toString());
    this.matSnackBar.open('Link copied to clipboard');
  }

  /** Update the router so that the app shows the specified colors. */
  goTo(colors: readonly Color[]) {
    this.colorsService.goTo(colors);
  }
}
