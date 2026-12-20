import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentDocShellComponent } from '@features/components/shared/component-doc-shell/component-doc-shell.component';
import { CardComponent } from '@shared/components/card/card.component';
import { IconComponent } from '@shared/components/icon/icon.component';
import { KbdComponent } from '@shared/components/kbd/kbd.component';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

interface ShortcutRow {
  readonly labelKey: string;
  readonly keys: readonly string[];
}

@Component({
  selector: 'app-kbd-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ComponentDocShellComponent,
    CardComponent,
    IconComponent,
    KbdComponent,
    TranslatePipe
  ],
  templateUrl: './kbd-page.component.html'
})
export class KbdPageComponent {
  public readonly singleKeys: readonly string[] = ['⌘', 'Ctrl', 'Alt', 'Shift', 'Enter', 'Tab', 'Esc', '↑', '↓'];

  public readonly combos: readonly (readonly string[])[] = [
    ['Ctrl', 'K'],
    ['Ctrl', 'Shift', 'P'],
    ['Alt', '↓'],
    ['Shift', 'Enter']
  ];

  public readonly shortcutRows: readonly ShortcutRow[] = [
    { labelKey: 'cards.kbd_demo.action_open_cmd', keys: ['Ctrl', 'K'] },
    { labelKey: 'cards.kbd_demo.action_open_time', keys: ['Alt', '↓'] },
    { labelKey: 'cards.kbd_demo.action_close_modal', keys: ['Esc'] },
    { labelKey: 'cards.kbd_demo.action_submit_line', keys: ['Shift', 'Enter'] },
    { labelKey: 'cards.kbd_demo.action_prev_next', keys: ['↑', '↓'] },
    { labelKey: 'cards.kbd_demo.action_jump_input', keys: ['Tab'] }
  ];
}
