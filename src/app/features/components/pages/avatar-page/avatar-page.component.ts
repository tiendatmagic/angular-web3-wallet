import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '@core/services/translation.service';
import { AvatarComponent, AvatarItem } from '@shared/components/avatar/avatar.component';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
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

  public readonly demoPhotos = {
    primary: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&auto=format&fit=crop&crop=faces&q=85',
    elena: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&auto=format&fit=crop&crop=faces&q=85',
    marcus: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&auto=format&fit=crop&crop=faces&q=85',
  };

  public readonly demoAvatarList = computed<AvatarItem[]>(() => {
    this.translationService.currentLang();
    return [
      { name: this.translationService.t('cards.dropdown.demo_user_name'), status: 'online', src: this.demoPhotos.primary },
      { name: 'Elena Rostova', status: 'online', src: this.demoPhotos.elena },
      { name: 'Marcus Vance', status: 'busy', src: this.demoPhotos.marcus },
      { name: 'Satoshi Nakamoto', status: 'offline' },
      { name: 'Vitalik Buterin', status: 'online' },
      { name: 'Alice Smith', status: 'away' }
    ];
  });
}
