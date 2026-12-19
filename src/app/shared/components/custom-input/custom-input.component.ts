import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  forwardRef,
  signal,
  inject,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field.component';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-custom-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './custom-input.component.html',
  host: { 'class': 'block' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true
    }
  ]
})
export class CustomInputComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly formField = inject(FORM_FIELD_CONTEXT, { optional: true });
  private readonly translationService = inject(TranslationService);
  private registeredId: string | null = null;

  public readonly val = signal<any>('');
  public readonly showPassword = signal<boolean>(false);

  @Input() id: string = '';
  @Input() type: 'text' | 'number' | 'email' | 'password' | 'textarea' = 'text';
  @Input() placeholder: string = '';
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() required: boolean = false;
  @Input() invalid: boolean = false;
  @Input() autocomplete: string = '';
  @Input() showPasswordToggle: boolean = true;
  @Input() prefixIcon: string = '';
  @Input() suffixIcon: string = '';
  @Input() rows: number = 3;
  @Input() min: number | string = '';
  @Input() max: number | string = '';
  @Input() step: number | string = '';
  @Input() name: string = '';
  @Input() customClass: string = '';
  @Input() inputmode: string = '';
  @Input() autofocus: boolean = false;

  @Output() enter = new EventEmitter<void>();
  @Output() valueChange = new EventEmitter<any>();

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  public ngOnInit(): void {
    const resolvedId = this.effectiveId;
    if (this.formField && resolvedId) {
      this.registeredId = resolvedId;
      this.formField.registerControlId(resolvedId);
    }
  }

  public ngOnDestroy(): void {
    if (this.formField && this.registeredId) {
      this.formField.unregisterControlId(this.registeredId);
    }
  }

  public get effectiveId(): string | null {
    return this.id || this.formField?.autoId || null;
  }

  public get effectiveType(): string {
    if (this.type === 'password' && this.showPassword()) {
      return 'text';
    }
    return this.type;
  }

  public get isInvalid(): boolean {
    return this.invalid || Boolean(this.formField?.hasError());
  }

  public get isRequired(): boolean {
    return this.required || Boolean(this.formField?.isRequired());
  }

  public get describedBy(): string | null {
    return this.formField?.errorId() || this.formField?.hintId() || null;
  }

  public get hasPasswordToggle(): boolean {
    return this.type === 'password' && this.showPasswordToggle;
  }

  public get hasRightSlot(): boolean {
    return this.hasPasswordToggle || Boolean(this.suffixIcon);
  }

  public get passwordToggleLabel(): string {
    return this.showPassword()
      ? this.translationService.t('common.hide_password')
      : this.translationService.t('common.show_password');
  }

  public togglePasswordVisibility(): void {
    if (this.disabled) return;
    this.showPassword.update(visible => !visible);
  }

  public onInput(event: Event): void {
    if (this.disabled || this.readonly) return;
    const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
    this.updateValue(value);
  }

  public onBlur(): void {
    this.onTouched();
  }

  private updateValue(value: any): void {
    this.val.set(value);
    this.onChange(value);
    this.onTouched();
    this.valueChange.emit(value);
  }

  public writeValue(value: any): void {
    this.val.set(value === null || value === undefined ? '' : value);
  }

  public registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
