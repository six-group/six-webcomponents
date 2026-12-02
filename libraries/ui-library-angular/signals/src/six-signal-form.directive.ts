import { Directive, input, output } from '@angular/core';
import { FieldTree, submit } from '@angular/forms/signals';

/**
 * Submit handling for Angular Signal Forms, the signal forms counterpart of `sixForm`.
 *
 * On submit, all fields are marked as touched, so that the UI library components display their errors.
 * If the form is valid, `sixSubmit` is emitted. Otherwise, the first invalid form element is focused.
 *
 * ```html
 * <form [sixSignalForm]="form" (sixSubmit)="onSubmit()">
 *   <six-input label="Name" [formField]="form.name" />
 * </form>
 * ```
 *
 * Use either `sixSignalForm` or Angular's `formRoot` directive on a form, not both. When the submit
 * logic is defined with the `submission` option of `form()` and `[formRoot]`, use
 * {@link focusFirstInvalidField} in `onInvalid` instead.
 */
@Directive({
  selector: 'form[sixSignalForm]',
  exportAs: 'sixSignalForm',
  host: {
    novalidate: '',
    '(submit)': 'onSubmit($event)',
  },
})
export class SixSignalFormDirective<TModel> {
  /** The field tree of the form, as returned by `form()`. */
  readonly fieldTree = input.required<FieldTree<TModel>>({ alias: 'sixSignalForm' });

  /** Emits when the form has been submitted and is valid. */
  readonly sixSubmit = output<SubmitEvent>();

  protected async onSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    await submit(this.fieldTree(), {
      action: async () => {
        this.sixSubmit.emit(event);
      },
      onInvalid: () => this.focusInvalidField(),
    });
  }

  /** Focuses the first invalid form element of the form. */
  public focusInvalidField(options?: FocusOptions): boolean {
    return focusFirstInvalidField(this.fieldTree(), options);
  }
}

/**
 * Focuses the first (in DOM order) form element bound to an invalid field of the given field tree.
 *
 * The UI library components do not delegate the focus of their host element, therefore the element
 * is focused with `setFocus()` if available, instead of `FieldState.focusBoundControl()`.
 *
 * ```ts
 * form(model, schema, {
 *   submission: { action: save, onInvalid: (form) => focusFirstInvalidField(form) },
 * });
 * ```
 *
 * @returns `true` if an element has been focused
 */
export function focusFirstInvalidField<TModel>(fieldTree: FieldTree<TModel>, options?: FocusOptions): boolean {
  for (const error of fieldTree().errorSummary()) {
    const binding = error.formField ?? error.fieldTree().formFieldBindings()[0];
    if (binding != null) {
      focusElement(binding.element, options);
      return true;
    }
  }
  return false;
}

function focusElement(
  element: HTMLElement & { setFocus?: (options?: FocusOptions) => Promise<void> },
  options?: FocusOptions
) {
  if (typeof element.setFocus === 'function') {
    void element.setFocus(options);
  } else {
    element.focus(options);
  }
}
