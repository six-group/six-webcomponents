import {
  AfterViewInit,
  Directive,
  effect,
  EffectRef,
  ElementRef,
  HostListener,
  inject,
  Injector,
  OnDestroy,
} from '@angular/core';
import { AbstractControl, ControlValueAccessor, NgControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { getLanguage, ValidationError } from '@six-group/ui-library';
import { ValidationMessagesService } from '../services/validation-messages.service';
import { UI_LIBRARY_CONFIG, UiLibraryConfig } from '../ui-library-angular-config';

@Directive()
export class ValueAccessor implements ControlValueAccessor, AfterViewInit, OnDestroy {
  private statusChanges?: Subscription;
  private signalFormsEffect?: EffectRef;
  /** `true` if the control is bound with Angular Signal Forms (`[formField]`) */
  private isSignalFormsControl = false;
  public ngControl?: NgControl;
  private initialErrorText?: string;
  private validationMessagesService = inject(ValidationMessagesService);

  protected config: UiLibraryConfig = inject(UI_LIBRARY_CONFIG);

  constructor(
    protected injector: Injector,
    protected el: ElementRef
  ) {}

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};
  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  writeValue(value: any): void {
    this.el.nativeElement.value = value;
    this.updateValidation();
  }

  /**
   * Notifies the ControlValueAccessor of a change in the value of the control.
   *
   * This is called by each of the ValueAccessor directives when we want to update
   * the status and validity of the form control. For example with text components this
   * is called when the input event is fired. For select components this is called
   * when the change event is fired.
   *
   * This also updates the form status on the element by setting the 'invalid' property to true/false.
   *
   * @param el The component element.
   * @param value The new value of the control.
   */
  handleValueChange(el: HTMLElement, value: any): void {
    if (el === this.el.nativeElement) {
      this.onChange(value);
      this.updateValidation();
    }
  }

  @HostListener('blur', ['$event.target'])
  _handleBlurEvent(el: any): void {
    if (el === this.el.nativeElement) {
      this.onTouched();
      this.updateValidation();
    }
  }

  updateValidation() {
    nextTick(() => {
      const control = this.ngControl?.control;
      if (control == null) return;
      this.applyValidationState(control, this.computeValidationState(control));
    });
  }

  /**
   * Computes whether the control should be displayed as invalid and which error texts to show.
   *
   * Reactive and template-driven forms: an error is shown once the control is invalid, dirty and touched.
   *
   * Signal forms: an error is shown once the field is invalid and touched. `submit()` marks all fields
   * as touched (but not dirty), so this is the condition recommended by Angular for signal forms.
   */
  private computeValidationState(control: AbstractControl): ValidationState {
    const invalid = this.isSignalFormsControl
      ? control.invalid && control.touched
      : control.status === 'INVALID' && control.dirty && control.touched;

    if (this.config.disableValidationService) {
      return { invalid };
    }
    const errorText = invalid ? this.initialErrorText || this.getErrorTexts(control) : '';
    return { invalid, errorText };
  }

  private applyValidationState(control: AbstractControl, state: ValidationState): void {
    const element = this.el.nativeElement as HTMLSixInputElement;
    element.invalid = state.invalid;

    // If the module is configured to do so, display error messages for invalid controls
    if (state.errorText !== undefined) {
      element.errorText = state.errorText;
    }

    // When the module is configured to do so, display an asterisk next to any form control that has a required validator.
    // Signal forms bind the `required` state of a field directly to the component, so nothing needs to be done here.
    if (
      !this.isSignalFormsControl &&
      this.config.showAsteriskOnRequiredValidator &&
      control.hasValidator(Validators.required)
    ) {
      element.required = true;
    }
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  ngOnDestroy(): void {
    if (this.statusChanges) {
      this.statusChanges.unsubscribe();
    }
    this.signalFormsEffect?.destroy();
  }

  ngAfterViewInit(): void {
    this.initialErrorText = this.el.nativeElement?.errorText?.trim() || undefined;
    try {
      this.ngControl = this.injector.get<NgControl>(NgControl);
    } catch {
      /* No FormControl or ngModel binding */
    }
    if (!this.ngControl) {
      return;
    }

    const control = this.ngControl.control;
    if (control != null && !(control instanceof AbstractControl)) {
      this.setupSignalFormsValidation(control);
      return;
    }

    // Listen for changes in validity, disabled, or pending states
    if (this.ngControl.statusChanges) {
      this.statusChanges = this.ngControl.statusChanges.subscribe(() => this.updateValidation());
    }

    /**
     * TODO FW-2787: Remove this in favor of https://github.com/angular/angular/issues/10887
     * whenever it is implemented.
     */
    const formControl = this.ngControl.control as any;
    if (formControl) {
      const methodsToPatch = ['markAsTouched', 'markAllAsTouched', 'markAsUntouched', 'markAsDirty', 'markAsPristine'];
      methodsToPatch.forEach((method) => {
        if (typeof formControl[method] !== 'undefined') {
          const oldFn = formControl[method].bind(formControl);
          formControl[method] = (...params: any[]) => {
            oldFn(...params);
            this.updateValidation();
          };
        }
      });
    }
  }

  /**
   * Angular Signal Forms (`[formField]`) provide an interop `NgControl` instead of an `AbstractControl`.
   * Its state getters (`invalid`, `touched`, `errors`, ...) are backed by signals, but it neither exposes
   * `statusChanges` nor `markAs*` methods. An effect reading these getters keeps the displayed validation
   * state in sync with the field state.
   */
  private setupSignalFormsValidation(control: AbstractControl): void {
    this.isSignalFormsControl = true;
    this.signalFormsEffect = effect(
      () => {
        const state = this.computeValidationState(control);
        // Signal forms write the raw `invalid` state of the field to the component during change
        // detection. Applying our state afterwards ensures that errors are only shown once touched.
        nextTick(() => this.applyValidationState(control, state));
      },
      { injector: this.injector }
    );
  }

  getErrorTexts(control: AbstractControl): string[] {
    if (control.errors == null) {
      console.warn('no errors for invalid control', control);
      return [];
    }

    const errorList = Object.entries(control.errors);
    if (errorList.length <= 0) {
      console.warn('no errors for invalid control', control);
      return [];
    }

    if (this.isSignalFormsControl) {
      return errorList.map(([kind, error]) => this.getSignalFormsErrorText(control, kind, error));
    }

    return errorList.map((error) => {
      const [key, value] = error;
      return (
        this.validationMessagesService.getErrorMessage(getLanguage(), { key: key, ...value } as ValidationError) ?? key
      );
    });
  }

  /**
   * Translates a signal forms validation error into an error text.
   *
   * A `message` defined on the error (e.g. `required(path, { message: '...' })`) always takes precedence.
   * Otherwise, the error is mapped onto the keys understood by the {@link ValidationMessagesService}.
   */
  private getSignalFormsErrorText(control: AbstractControl, kind: string, error: SignalFormsError): string {
    if (typeof error?.message === 'string' && error.message !== '') {
      return error.message;
    }
    const validationError = toValidationError(kind, error, control.value);
    return this.validationMessagesService.getErrorMessage(getLanguage(), validationError) ?? kind;
  }
}

interface ValidationState {
  invalid: boolean;
  /** `undefined` if error texts are not managed by the library (see `disableValidationService`) */
  errorText?: string | string[];
}

/** Shape of a signal forms validation error, see `ValidationError` in `@angular/forms/signals` */
type SignalFormsError = { readonly kind?: string; readonly message?: string; readonly [key: string]: unknown } | null;

function toValidationError(kind: string, error: SignalFormsError, value: unknown): ValidationError {
  switch (kind) {
    case 'required':
      // signal forms use `required` for boolean fields as well, reactive forms use `requiredTrue`
      return value === false ? { key: 'requiredtrue' } : { key: 'required' };
    case 'minLength':
      return { key: 'minlength', requiredLength: Number(error?.['minLength']) };
    case 'maxLength':
      return { key: 'maxlength', requiredLength: Number(error?.['maxLength']) };
    case 'pattern':
      return { key: 'pattern', requiredPattern: String(error?.['pattern']) };
    default:
      return { ...error, key: kind } as ValidationError;
  }
}

declare const __zone_symbol__requestAnimationFrame: any;
declare const requestAnimationFrame: any;
const nextTick = (h: any): any => {
  if (typeof __zone_symbol__requestAnimationFrame === 'function') {
    return __zone_symbol__requestAnimationFrame(h);
  }
  if (typeof requestAnimationFrame === 'function') {
    return requestAnimationFrame(h);
  }
  return setTimeout(h);
};
