import {
  Component,
  Input,
  InjectionToken,
  Signal,
  computed,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export interface FormFieldContext {
  readonly autoId: string;
  readonly errorId: Signal<string | null>;
  readonly hintId: Signal<string | null>;
  readonly hasError: Signal<boolean>;
  readonly isRequired: Signal<boolean>;
  registerControlId(id: string): void;
  unregisterControlId(id: string): void;
}

export const FORM_FIELD_CONTEXT = new InjectionToken<FormFieldContext>('FORM_FIELD_CONTEXT');

let nextFormFieldId = 0;

@Component({
  selector: 'app-form-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, IconComponent],
  templateUrl: './form-field.component.html',
  host: { class: 'block w-full' },
  providers: [
    {
      provide: FORM_FIELD_CONTEXT,
      useExisting: FormFieldComponent
    }
  ]
})
export class FormFieldComponent implements FormFieldContext {
  public readonly autoId = `app-form-field-${++nextFormFieldId}`;

  private readonly forIdSignal = signal<string>('');
  private readonly registeredControlIdSignal = signal<string | null>(null);
  private readonly errorSignal = signal<string>('');
  private readonly hintSignal = signal<string>('');
  private readonly requiredSignal = signal<boolean>(false);

  @Input() label: string = '';
  @Input() customClass: string = '';

  @Input() set forId(value: string) {
    this.forIdSignal.set(value || '');
  }
  get forId(): string {
    return this.forIdSignal();
  }

  @Input() set required(value: boolean) {
    this.requiredSignal.set(Boolean(value));
  }
  get required(): boolean {
    return this.requiredSignal();
  }

  @Input() set hint(value: string) {
    this.hintSignal.set(value || '');
  }
  get hint(): string {
    return this.hintSignal();
  }

  @Input() set error(value: string) {
    this.errorSignal.set(value || '');
  }
  get error(): string {
    return this.errorSignal();
  }

  public readonly hasError = computed(() => this.errorSignal().trim().length > 0);
  public readonly isRequired = computed(() => this.requiredSignal());
  public readonly errorId = computed(() => (this.hasError() ? `${this.autoId}-error` : null));
  public readonly hintId = computed(() =>
    !this.hasError() && this.hintSignal().trim().length > 0 ? `${this.autoId}-hint` : null
  );
  public readonly resolvedForId = computed(
    () => this.forIdSignal() || this.registeredControlIdSignal()
  );

  public registerControlId(id: string): void {
    if (this.registeredControlIdSignal() !== id) {
      this.registeredControlIdSignal.set(id);
    }
  }

  public unregisterControlId(id: string): void {
    if (this.registeredControlIdSignal() === id) {
      this.registeredControlIdSignal.set(null);
    }
  }
}
