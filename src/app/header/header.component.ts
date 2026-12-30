import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import Color from 'color';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TooltipModule } from 'primeng/tooltip';

import { Router } from '@angular/router';
import { encodeColors } from '../../lib';
import { ColorHistoryService } from '../color-history.service';
import { ContrastChartComponent } from '../contrast-chart/contrast-chart.component';
import { GitHubLogoComponent } from '../svgs/github-logo.component';

/** The application header. */
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    ButtonModule,
    ContrastChartComponent,
    DialogModule,
    GitHubLogoComponent,
    OverlayPanelModule,
    TooltipModule,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements AfterViewInit {
  readonly colors = input.required<readonly Color[]>();

  /** Whether the color contrast chart dialog is currently open. */
  showContrastChart = false;

  /** Whether the history dropdown is currently open. */
  showHistory = false;

  readonly colorHistoryService = inject(ColorHistoryService);
  private readonly el = inject(ElementRef);
  private readonly pMessageService = inject(MessageService);
  private readonly router = inject(Router);

  ngAfterViewInit(): void {
    // Not sure why this can't be in the scss file but it has different results if it's applied
    // before or after the initial paint.
    this.el.nativeElement.style.position = 'relative';
  }

  /** Copy the URL of the current palette to the user's clipboard. */
  async share() {
    await navigator.clipboard.writeText(location.toString());
    this.pMessageService.add({ summary: 'Link copied to clipboard' });
  }

  /** Update the router so that the app shows the specified colors. */
  goTo(colors: readonly Color[]) {
    this.router.navigate([`/${encodeColors(colors)}`]);
  }
}
