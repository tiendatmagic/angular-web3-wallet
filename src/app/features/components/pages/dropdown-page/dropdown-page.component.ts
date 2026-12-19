import { Component, ChangeDetectionStrategy } from '@angular/core';
import { signal, computed, effect, inject } from '@angular/core';
import { StateService } from '@core/services/state.service';
import { TranslationService } from '@core/services/translation.service';
import { DropdownMenuItem, DropdownMenuHeader } from '@shared/components/dropdown-menu/dropdown-menu.component';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { CardComponent } from '@shared/components/card/card.component';
import { DropdownMenuComponent } from '@shared/components/dropdown-menu/dropdown-menu.component';
import { VoiceChatComponent } from '@shared/components/dropdown-menu/voice-chat.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

@Component({
  selector: 'app-dropdown-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    IconComponent,
    CardComponent,
    DropdownMenuComponent,
    VoiceChatComponent,
    TranslatePipe
  ],
  templateUrl: './dropdown-page.component.html'
})
export class DropdownPageComponent {
  public stateService = inject(StateService);
  public translationService = inject(TranslationService);
  public readonly demoDropdownLastAction = signal<string>(this.translationService.t('cards.dropdown.no_action_yet'));
  public readonly demoVoiceMuted = signal<boolean>(false);
  public readonly demoVoiceDeafened = signal<boolean>(false);
  public readonly demoVoiceScreenSharing = signal<boolean>(false);
  public readonly demoVoiceConnected = signal<boolean>(true);

  private readonly syncDropdownLanguage = effect(() => {
    this.translationService.currentLang();
    this.demoDropdownLastAction.set(this.translationService.t('cards.dropdown.no_action_yet'));
  });

  public readonly demoProfileHeader = computed<DropdownMenuHeader>(() => {
    this.translationService.currentLang();
    return {
      title: this.translationService.t('cards.dropdown.demo_user_name'),
      subtitle: '0x71C...39A2 • tiendat.eth',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      statusBadge: 'PRO'
    };
  });

  public readonly demoProfileMenuItems = computed<DropdownMenuItem[]>(() => {
    this.translationService.currentLang();
    return [
      { type: 'header', label: this.translationService.t('cards.dropdown.header_dapp') },
      { id: 'profile', label: this.translationService.t('cards.dropdown.profile'), icon: 'user' },
      { id: 'wallet', label: this.translationService.t('cards.dropdown.connected_wallet'), icon: 'wallet', badge: this.translationService.t('showcase.active'), badgeColor: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50' },
      { id: 'settings', label: this.translationService.t('cards.dropdown.system_settings'), icon: 'settings' },
      { id: 'keyboard', label: this.translationService.t('cards.dropdown.keyboard_shortcuts'), icon: 'keyboard' },
      { type: 'separator' },
      { type: 'header', label: this.translationService.t('cards.dropdown.header_services') },
      { id: 'pro', label: this.translationService.t('cards.dropdown.upgrade_vip'), icon: 'sparkles', iconColor: 'text-amber-500', badge: 'PRO', badgeColor: 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50' },
      { id: 'team', label: this.translationService.t('cards.dropdown.manage_members'), icon: 'user-plus' },
      { id: 'referral', label: this.translationService.t('cards.dropdown.invite_friends'), icon: 'gift' },
      { type: 'separator' },
      { id: 'help', label: this.translationService.t('cards.dropdown.help_center'), icon: 'life-buoy' },
      { id: 'github', label: this.translationService.t('cards.dropdown.github_source'), icon: 'github' },
      { type: 'separator' },
      { id: 'logout', label: this.translationService.t('cards.dropdown.logout'), icon: 'logout', variant: 'danger' }
    ];
  });

  public readonly demoDisplayMenuItems = computed<DropdownMenuItem[]>(() => {
    this.translationService.currentLang();
    return [
      { type: 'header', label: this.translationService.t('cards.dropdown.header_ui') },
      { id: 'show-sidebar', label: this.translationService.t('cards.dropdown.show_sidebar'), type: 'checkbox', checked: true },
      { id: 'show-chart', label: this.translationService.t('cards.dropdown.show_chart'), type: 'checkbox', checked: false },
      { id: 'show-tx', label: this.translationService.t('cards.dropdown.tx_notif'), type: 'checkbox', checked: true },
      { type: 'separator' },
      { type: 'header', label: this.translationService.t('cards.dropdown.header_layout') },
      { id: 'layout-grid', label: this.translationService.t('cards.dropdown.grid_view'), type: 'radio', radioValue: 'grid' },
      { id: 'layout-list', label: this.translationService.t('cards.dropdown.list_view'), type: 'radio', radioValue: 'list' },
      { id: 'layout-compact', label: this.translationService.t('cards.dropdown.compact_view'), type: 'radio', radioValue: 'compact' }
    ];
  });

  public readonly demoWeb3ActionItems = computed<DropdownMenuItem[]>(() => {
    this.translationService.currentLang();
    return [
      { id: 'new-tx', label: this.translationService.t('cards.dropdown.new_tx'), icon: 'plus', iconColor: 'text-purple-500' },
      { id: 'copy-addr', label: this.translationService.t('cards.dropdown.copy_address'), icon: 'copy' },
      {
        id: 'share-wallet',
        label: this.translationService.t('cards.dropdown.share_wallet'),
        icon: 'share',
        type: 'sub',
        children: [
          { id: 'share-email', label: this.translationService.t('cards.dropdown.share_email'), icon: 'mail' },
          { id: 'share-qr', label: this.translationService.t('cards.dropdown.share_qr'), icon: 'qr-code' },
          { id: 'share-link', label: this.translationService.t('cards.dropdown.share_link'), icon: 'external-link' }
        ]
      },
      {
        id: 'permissions',
        label: this.translationService.t('cards.dropdown.permissions'),
        icon: 'shield',
        type: 'sub',
        children: [
          { id: 'perm-read', label: this.translationService.t('cards.dropdown.perm_read'), icon: 'eye' },
          { id: 'perm-multisig', label: this.translationService.t('cards.dropdown.perm_multisig'), icon: 'key' },
          { id: 'perm-admin', label: this.translationService.t('cards.dropdown.perm_admin'), icon: 'shield-check', iconColor: 'text-emerald-500' }
        ]
      },
      { type: 'separator' },
      { id: 'delete-cache', label: this.translationService.t('cards.dropdown.clear_cache'), icon: 'trash', variant: 'danger' }
    ];
  });

  public onDropdownSelect(item: DropdownMenuItem): void {
    const template = this.translationService.t('cards.dropdown.action_triggered');
    this.demoDropdownLastAction.set(template.replace('{label}', item.label || ''));
  }

  public readonly demoVoiceParticipants = computed(() => {
    this.translationService.currentLang();
    return [
      { id: '1', name: this.translationService.t('cards.dropdown.demo_user_name'), role: this.translationService.t('showcase.role_host'), avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80', isSpeaking: true, isMuted: false },
      { id: '2', name: 'Elena Rostova', role: this.translationService.t('showcase.role_cohost'), avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: false },
      { id: '3', name: 'Marcus Vance', role: this.translationService.t('showcase.role_speaker'), avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: true },
      { id: '4', name: 'Sophia Chen', role: this.translationService.t('showcase.role_listener'), avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: true },
      { id: '5', name: 'Alexander Wright', role: this.translationService.t('showcase.role_listener'), avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: true },
      { id: '6', name: 'Liam Sterling', role: this.translationService.t('showcase.role_listener'), avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: true },
      { id: '7', name: 'Chloe Bennett', role: this.translationService.t('showcase.role_listener'), avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80', isSpeaking: false, isMuted: true }
    ];
  });

  public toggleVoiceMic(): void {
    this.demoVoiceMuted.update(v => !v);
    const stateKey = this.demoVoiceMuted() ? 'cards.voice_chat.mic_muted' : 'cards.voice_chat.mic_unmuted';
    this.stateService.showToast(`${this.translationService.t('showcase.voice_chat')}: ${this.translationService.t(stateKey)}`, this.demoVoiceMuted() ? 'warning' : 'success');
  }

  public toggleVoiceSound(): void {
    this.demoVoiceDeafened.update(v => !v);
    const stateKey = this.demoVoiceDeafened() ? 'cards.voice_chat.deafened' : 'cards.voice_chat.undeafened';
    this.stateService.showToast(`${this.translationService.t('showcase.voice_chat')}: ${this.translationService.t(stateKey)}`, this.demoVoiceDeafened() ? 'warning' : 'success');
  }

  public toggleVoiceScreenShare(): void {
    this.demoVoiceScreenSharing.update(v => !v);
    const stateKey = this.demoVoiceScreenSharing() ? 'cards.voice_chat.sharing_screen' : 'cards.voice_chat.stopped_sharing';
    this.stateService.showToast(`${this.translationService.t('showcase.voice_chat')}: ${this.translationService.t(stateKey)}`, 'success');
  }

  public toggleVoiceConnection(): void {
    this.demoVoiceConnected.update(v => !v);
    const stateKey = this.demoVoiceConnected() ? 'cards.voice_chat.connected' : 'cards.voice_chat.disconnected';
    this.stateService.showToast(this.translationService.t(stateKey), this.demoVoiceConnected() ? 'success' : 'warning');
  }
}
