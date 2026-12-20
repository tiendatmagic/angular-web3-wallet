import {
  Component,
  Input,
  Output,
  EventEmitter,
  ElementRef,
  ViewChild,
  forwardRef,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PopoverComponent, PopoverPlacement } from '../popover/popover.component';
import { IconComponent } from '../icon/icon.component';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { ToastService } from '@core/services/toast.service';
import { TranslationService } from '@core/services/translation.service';
import { TranslatePipe } from '@shared/pipes/translate.pipe';

export interface HsvColor {
  h: number; // 0..360
  s: number; // 0..1
  v: number; // 0..1
}

export const DEFAULT_COLOR_PRESETS: readonly string[] = [
  '#ff00dd',
  '#8000ff',
  '#7c3aed',
  '#c084fc',
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#0f172a',
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw.toLowerCase()}`;
  }
  return null;
}

export function hexToHsv(hex: string): HsvColor {
  const normalized = normalizeHex(hex) ?? '#ff00dd';
  const r = parseInt(normalized.slice(1, 3), 16) / 255;
  const g = parseInt(normalized.slice(3, 5), 16) / 255;
  const b = parseInt(normalized.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

export function hsvToHex(hsv: HsvColor): string {
  const h = ((hsv.h % 360) + 360) % 360;
  const s = clamp(hsv.s, 0, 1);
  const v = clamp(hsv.v, 0, 1);

  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

let nextColorPickerId = 0;

@Component({
  selector: 'app-color-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, PopoverComponent, IconComponent, TranslatePipe],
  templateUrl: './color-picker.component.html',
  host: {
    class: 'block',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorPickerComponent),
      multi: true,
    },
  ],
})
export class ColorPickerComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly formFieldContext = inject(FORM_FIELD_CONTEXT, { optional: true });
  private readonly toastService = inject(ToastService);
  private readonly translationService = inject(TranslationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly autoId = `app-color-picker-${++nextColorPickerId}`;

  @ViewChild('svArea') svArea?: ElementRef<HTMLElement>;
  @ViewChild('hueBar') hueBar?: ElementRef<HTMLElement>;

  public readonly hexSignal = signal<string>('#ff00dd');
  public readonly hsvSignal = signal<HsvColor>(hexToHsv('#ff00dd'));
  public readonly hexDraft = signal<string>('#ff00dd');
  public readonly isOpen = signal<boolean>(false);

  private readonly disabledSignal = signal<boolean>(false);

  @Input() id = '';
  @Input() inline = false;
  @Input() placement: PopoverPlacement = 'bottom';
  @Input() showHexInput = true;
  @Input() showCopyButton = true;
  @Input() presets: readonly string[] = DEFAULT_COLOR_PRESETS;
  @Input() triggerLabel = '';

  @Input() set value(val: string) {
    const normalized = normalizeHex(val || '');
    if (normalized) {
      this.applyHex(normalized, false);
    }
  }
  get value(): string {
    return this.hexSignal();
  }

  @Input() set disabled(val: boolean) {
    this.disabledSignal.set(Boolean(val));
  }
  get disabled(): boolean {
    return this.disabledSignal();
  }

  @Output() valueChange = new EventEmitter<string>();

  public readonly resolvedId = computed(() => this.id || this.autoId);
  public readonly pureHueHex = computed(() => hsvToHex({ h: this.hsvSignal().h, s: 1, v: 1 }));
  public readonly svThumbLeft = computed(() => `${this.hsvSignal().s * 100}%`);
  public readonly svThumbTop = computed(() => `${(1 - this.hsvSignal().v) * 100}%`);
  public readonly hueThumbLeft = computed(() => `${(this.hsvSignal().h / 360) * 100}%`);

  private activeDrag: 'sv' | 'hue' | null = null;
  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    this.formFieldContext?.registerControlId(this.resolvedId());
  }

  ngOnDestroy(): void {
    this.formFieldContext?.unregisterControlId(this.resolvedId());
    this.detachDragListeners();
  }

  public onSvPointerDown(event: PointerEvent): void {
    if (this.disabledSignal() || !this.isBrowser) return;
    event.preventDefault();
    this.activeDrag = 'sv';
    this.updateSvFromPointer(event.clientX, event.clientY, event.currentTarget as HTMLElement);
    this.attachDragListeners(event.currentTarget as HTMLElement);
  }

  public onHuePointerDown(event: PointerEvent): void {
    if (this.disabledSignal() || !this.isBrowser) return;
    event.preventDefault();
    this.activeDrag = 'hue';
    this.updateHueFromPointer(event.clientX, event.currentTarget as HTMLElement);
    this.attachDragListeners(event.currentTarget as HTMLElement);
  }

  public onHexInput(event: Event): void {
    if (this.disabledSignal()) return;
    const raw = (event.target as HTMLInputElement).value;
    this.hexDraft.set(raw);
    const normalized = normalizeHex(raw);
    if (normalized) {
      this.applyHex(normalized, true);
    }
  }

  public onHexBlur(): void {
    const normalized = normalizeHex(this.hexDraft());
    if (normalized) {
      this.hexDraft.set(normalized);
    } else {
      this.hexDraft.set(this.hexSignal());
    }
    this.onTouched();
  }

  public selectPreset(hex: string): void {
    if (this.disabledSignal()) return;
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    this.applyHex(normalized, true);
    this.onTouched();
  }

  public async copyHex(): Promise<void> {
    if (!this.isBrowser) return;
    try {
      await navigator.clipboard.writeText(this.hexSignal());
      this.toastService.success(this.translationService.t('common.copied_to_clipboard'));
    } catch {
      this.toastService.error(this.translationService.t('common.error'));
    }
  }

  public isPresetActive(preset: string): boolean {
    return (normalizeHex(preset) ?? '').toLowerCase() === this.hexSignal().toLowerCase();
  }

  writeValue(value: string | null | undefined): void {
    if (!value) return;
    const normalized = normalizeHex(value);
    if (normalized) {
      this.applyHex(normalized, false);
    }
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabledSignal.set(isDisabled);
  }

  private applyHex(hex: string, emit: boolean): void {
    this.hexSignal.set(hex);
    this.hexDraft.set(hex);
    this.hsvSignal.set(hexToHsv(hex));
    if (emit) {
      this.valueChange.emit(hex);
      this.onChange(hex);
    }
  }

  private applyHsv(hsv: HsvColor): void {
    this.hsvSignal.set(hsv);
    const hex = hsvToHex(hsv);
    this.hexSignal.set(hex);
    this.hexDraft.set(hex);
    this.valueChange.emit(hex);
    this.onChange(hex);
  }

  private updateSvFromPointer(clientX: number, clientY: number, el: HTMLElement): void {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const s = clamp((clientX - rect.left) / rect.width, 0, 1);
    const v = 1 - clamp((clientY - rect.top) / rect.height, 0, 1);
    this.applyHsv({ ...this.hsvSignal(), s, v });
  }

  private updateHueFromPointer(clientX: number, el: HTMLElement): void {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    this.applyHsv({ ...this.hsvSignal(), h: ratio * 360 });
  }

  private dragTargetEl: HTMLElement | null = null;

  private readonly handlePointerMove = (event: PointerEvent) => {
    if (!this.activeDrag || !this.dragTargetEl) return;
    if (this.activeDrag === 'sv') {
      this.updateSvFromPointer(event.clientX, event.clientY, this.dragTargetEl);
    } else {
      this.updateHueFromPointer(event.clientX, this.dragTargetEl);
    }
  };

  private readonly handlePointerUp = () => {
    this.activeDrag = null;
    this.detachDragListeners();
    this.onTouched();
  };

  private attachDragListeners(targetEl: HTMLElement): void {
    this.detachDragListeners();
    this.dragTargetEl = targetEl;
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
  }

  private detachDragListeners(): void {
    if (!this.isBrowser) return;
    this.dragTargetEl = null;
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
  }
}
