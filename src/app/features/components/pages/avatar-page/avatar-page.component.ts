import { Component, ChangeDetectionStrategy } from '@angular/core';
import { computed, inject } from '@angular/core';
import { TranslationService } from '@core/services/translation.service';
import { AvatarItem } from '@shared/components/avatar/avatar.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { AvatarComponent } from '@shared/components/avatar/avatar.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-avatar-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    AvatarComponent,
    TranslatePipe
  ],
  templateUrl: './avatar-page.component.html'
})
export class AvatarPageComponent {
  private readonly translationService = inject(TranslationService);
  public readonly demoAvatarList = computed<AvatarItem[]>(() => {
    this.translationService.currentLang();
    return [
      { name: this.translationService.t('cards.dropdown.demo_user_name'), status: 'online', src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
      { name: 'Elena Rostova', status: 'online', src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80' },
      { name: 'Marcus Vance', status: 'busy', src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
      { name: 'Satoshi Nakamoto', status: 'offline' },
      { name: 'Vitalik Buterin', status: 'online' },
      { name: 'Alice Smith', status: 'away' }
    ];
  });
}
