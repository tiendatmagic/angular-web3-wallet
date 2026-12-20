import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { TimelineComponent, TimelineItem, TimelineMode } from '@shared/components/timeline/timeline.component';
import { TabGroupComponent, TabOption } from '@shared/components/tab-group/tab-group.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CardComponent } from '@shared/components/card/card.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-timeline-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    TimelineComponent,
    TabGroupComponent,
    CustomSwitchComponent,
    CardComponent,
    TranslatePipe,
  ],
  templateUrl: './timeline-page.component.html',
})
export class TimelinePageComponent {
  private readonly translationService = inject(TranslationService);
  private readonly toastService = inject(ToastService);

  public readonly mode = signal<TimelineMode>('left');
  public readonly isDashed = signal<boolean>(false);

  public readonly modeOptions = computed<TabOption[]>(() => {
    this.translationService.currentLang();
    return [
      { value: 'left', label: this.translationService.t('cards.timeline.mode_left') },
      { value: 'alternate', label: this.translationService.t('cards.timeline.mode_alternate') },
      { value: 'right', label: this.translationService.t('cards.timeline.mode_right') },
    ];
  });

  public readonly items = computed<TimelineItem[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'tx-1',
        title: this.translationService.t('cards.timeline.ev_submitted'),
        description: this.translationService.t('cards.timeline.ev_submitted_desc'),
        time: '13:42:08',
        meta: '0x94a1...7b3e',
        icon: 'send',
        status: 'info',
      },
      {
        id: 'tx-2',
        title: this.translationService.t('cards.timeline.ev_confirmed'),
        description: this.translationService.t('cards.timeline.ev_confirmed_desc'),
        time: '13:42:21',
        meta: 'Block #21,482,910',
        badge: this.translationService.t('cards.timeline.badge_done'),
        badgeVariant: 'success',
        icon: 'check',
        status: 'success',
      },
      {
        id: 'tx-3',
        title: this.translationService.t('cards.timeline.ev_failed'),
        description: this.translationService.t('cards.timeline.ev_failed_desc'),
        time: '13:43:05',
        badge: this.translationService.t('cards.timeline.badge_alert'),
        badgeVariant: 'warning',
        icon: 'warning',
        status: 'warning',
      },
      {
        id: 'tx-4',
        title: this.translationService.t('cards.timeline.ev_indexed'),
        description: this.translationService.t('cards.timeline.ev_indexed_desc'),
        time: '13:43:19',
        badge: this.translationService.t('cards.timeline.badge_live'),
        badgeVariant: 'primary',
        icon: 'sync',
        status: 'primary',
        active: true,
      },
    ];
  });

  public readonly compactItems = computed<TimelineItem[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'c-1',
        title: this.translationService.t('cards.timeline.ev_submitted'),
        time: '2m ago',
        status: 'success',
      },
      {
        id: 'c-2',
        title: this.translationService.t('cards.timeline.ev_confirmed'),
        time: '1m ago',
        status: 'primary',
        active: true,
      },
      {
        id: 'c-3',
        title: this.translationService.t('cards.timeline.ev_indexed'),
        time: 'Now',
        status: 'default',
      },
    ];
  });

  public onModeChange(value: TimelineMode): void {
    this.mode.set(value);
  }

  public onItemClick(item: TimelineItem): void {
    this.toastService.success(`${this.translationService.t('cards.timeline.clicked_toast')}: ${item.title}`);
  }
}
