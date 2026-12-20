import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastItem, ToastService } from '@core/services/toast.service';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent, TranslatePipe],
  templateUrl: './toast.component.html',
  host: { 'class': 'block' },
})
export class ToastComponent {
  public readonly toastService = inject(ToastService);

  getIconName(type: ToastItem['type']): string {
    switch (type) {
      case 'error':
        return 'close';
      case 'warning':
        return 'warning';
      default:
        return 'check';
    }
  }

  getIconBgClass(type: ToastItem['type']): string {
    switch (type) {
      case 'error':
        return 'bg-rose-500 shadow-rose-500/20';
      case 'warning':
        return 'bg-amber-500 shadow-amber-500/20';
      default:
        return 'bg-emerald-500 shadow-emerald-500/20';
    }
  }

  getProgressBgClass(type: ToastItem['type']): string {
    switch (type) {
      case 'error':
        return 'bg-rose-500';
      case 'warning':
        return 'bg-amber-500';
      default:
        return 'bg-emerald-500';
    }
  }
}
