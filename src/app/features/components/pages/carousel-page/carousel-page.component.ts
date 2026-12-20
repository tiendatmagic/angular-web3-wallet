import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CarouselComponent, CarouselSlide } from '@shared/components/carousel/carousel.component';
import { CustomSwitchComponent } from '@shared/components/custom-switch/custom-switch.component';
import { CardComponent } from '@shared/components/card/card.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';
import { TranslationService } from '@core/services/translation.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-carousel-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CarouselComponent,
    CustomSwitchComponent,
    CardComponent,
    TranslatePipe,
  ],
  templateUrl: './carousel-page.component.html',
})
export class CarouselPageComponent {
  private readonly translationService = inject(TranslationService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  public readonly autoplay = signal<boolean>(true);
  public readonly activeSlide = signal<number>(0);

  public readonly slides = computed<readonly CarouselSlide[]>(() => {
    this.translationService.currentLang();
    return [
      {
        id: 'web3',
        badge: 'Web3 Starter',
        title: this.translationService.t('cards.carousel.slide_1_title'),
        subtitle: this.translationService.t('cards.carousel.slide_1_sub'),
        actionLabel: this.translationService.t('cards.carousel.slide_1_cta'),
        gradient: 'linear-gradient(135deg, #19191b, #232325)',
      },
      {
        id: 'kit',
        badge: 'UI Kit v22',
        title: this.translationService.t('cards.carousel.slide_2_title'),
        subtitle: this.translationService.t('cards.carousel.slide_2_sub'),
        actionLabel: this.translationService.t('cards.carousel.slide_2_cta'),
        gradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
      },
      {
        id: 'theme',
        badge: 'Dynamic Theme',
        title: this.translationService.t('cards.carousel.slide_3_title'),
        subtitle: this.translationService.t('cards.carousel.slide_3_sub'),
        actionLabel: this.translationService.t('cards.carousel.slide_3_cta'),
        gradient: 'linear-gradient(135deg, #10b981, #0f766e)',
      },
    ];
  });

  public onSlideAction(slide: CarouselSlide): void {
    this.toastService.success(`${this.translationService.t('cards.carousel.action_toast')}: ${slide.title}`);
    if (slide.id === 'web3') {
      this.router.navigateByUrl('/web3-demo');
    } else if (slide.id === 'theme') {
      this.router.navigateByUrl('/components/color-picker');
    } else {
      this.router.navigateByUrl('/home');
    }
  }
}
