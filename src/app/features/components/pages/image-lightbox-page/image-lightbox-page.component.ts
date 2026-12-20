import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import {
  ImageLightboxComponent,
  LightboxImage,
} from '@shared/components/image-lightbox/image-lightbox.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

function makeSvgArtwork(title: string, subtitle: string, c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="960" height="600" fill="url(#g)"/>
    <circle cx="760" cy="140" r="180" fill="rgba(255,255,255,0.16)"/>
    <circle cx="200" cy="490" r="220" fill="rgba(0,0,0,0.14)"/>
    <text x="64" y="300" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="60">${title}</text>
    <text x="64" y="362" fill="rgba(255,255,255,0.85)" font-family="system-ui,sans-serif" font-weight="600" font-size="28">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

@Component({
  selector: 'app-image-lightbox-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    ImageLightboxComponent,
    AlertComponent,
    ButtonComponent,
    CardComponent,
    IconComponent,
    TranslatePipe,
  ],
  templateUrl: './image-lightbox-page.component.html',
})
export class ImageLightboxPageComponent {
  public readonly isOpen = signal<boolean>(false);
  public readonly activeIndex = signal<number>(0);

  public readonly gallery: readonly LightboxImage[] = [
    {
      src: makeSvgArtwork('Graphite Study #01', 'Ethereum Mainnet • ERC-721', '#2563eb', '#1e3a8a'),
      title: 'Neon Genesis #01',
      subtitle: 'Ethereum Mainnet • ERC-721',
      downloadName: 'neon-genesis-01.svg',
    },
    {
      src: makeSvgArtwork('Prism Vault #14', 'Arbitrum One • Collectible', '#3b82f6', '#06b6d4'),
      title: 'Prism Vault #14',
      subtitle: 'Arbitrum One • Collectible',
      downloadName: 'prism-vault-14.svg',
    },
    {
      src: makeSvgArtwork('Emerald Node #88', 'Optimism • Validator Pass', '#10b981', '#0f766e'),
      title: 'Emerald Node #88',
      subtitle: 'Optimism • Validator Pass',
      downloadName: 'emerald-node-88.svg',
    },
    {
      src: makeSvgArtwork('Solar Relic #07', 'Avalanche C-Chain • Art', '#f59e0b', '#e11d48'),
      title: 'Solar Relic #07',
      subtitle: 'Avalanche C-Chain • Art',
      downloadName: 'solar-relic-07.svg',
    },
  ];

  public openAt(index: number): void {
    this.activeIndex.set(index);
    this.isOpen.set(true);
  }
}
