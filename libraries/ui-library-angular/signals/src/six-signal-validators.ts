import { PathKind, SchemaPath, SchemaPathRules, validate, ValidationError } from '@angular/forms/signals';

/**
 * Validation rules for Angular Signal Forms, equivalent to the `min`, `max` and `allowedDates`
 * validator directives of `six-date` and `six-datepicker` used with reactive forms.
 *
 * The produced errors use the same kinds as the reactive validators (`mindate`, `maxdate`, `invaliddate`),
 * so the default error messages of the UI library are displayed.
 *
 * ```ts
 * form(model, (path) => {
 *   minDateIso(path.date, '2025-01-01');
 *   allowedDatesIso(path.date, (date) => isWorkingDay(date));
 * });
 * ```
 */

export interface SixValidatorOptions {
  /** A user-facing error message, overrides the default message of the UI library. */
  message?: string;
}

export interface MinDateValidationError<T = Date | string> extends ValidationError.WithoutFieldTree {
  readonly kind: 'mindate';
  readonly mindate: T;
  readonly actual: T;
}

export interface MaxDateValidationError<T = Date | string> extends ValidationError.WithoutFieldTree {
  readonly kind: 'maxdate';
  readonly maxdate: T;
  readonly actual: T;
}

export interface InvalidDateValidationError<T = Date | string> extends ValidationError.WithoutFieldTree {
  readonly kind: 'invaliddate';
  readonly actual: T;
}

type IsoDateValue = string | null | undefined;
type DateValue = Date | null | undefined;

/** Validates that an ISO date string (`six-date`) is on or after `mindate` (ISO date string). */
export function minDateIso<TValue extends IsoDateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  mindate: string,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: IsoDateValue = value();
    if (actual == null || actual === '' || actual >= mindate) return undefined;
    const error: MinDateValidationError<string> = { kind: 'mindate', mindate, actual, message: options?.message };
    return error;
  });
}

/** Validates that an ISO date string (`six-date`) is on or before `maxdate` (ISO date string). */
export function maxDateIso<TValue extends IsoDateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxdate: string,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: IsoDateValue = value();
    if (actual == null || actual === '' || actual <= maxdate) return undefined;
    const error: MaxDateValidationError<string> = { kind: 'maxdate', maxdate, actual, message: options?.message };
    return error;
  });
}

/** Validates an ISO date string (`six-date`) with the given predicate, e.g. the one passed to `[allowedDates]`. */
export function allowedDatesIso<TValue extends IsoDateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  allowedDates: (date: string) => boolean,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: IsoDateValue = value();
    if (actual == null || actual === '' || allowedDates(actual)) return undefined;
    const error: InvalidDateValidationError<string> = { kind: 'invaliddate', actual, message: options?.message };
    return error;
  });
}

/** Validates that a date (`six-datepicker`) is on or after `mindate`. */
export function minDate<TValue extends DateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  mindate: Date,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: DateValue = value();
    if (actual == null || actual.getTime() >= mindate.getTime()) return undefined;
    const error: MinDateValidationError<Date> = { kind: 'mindate', mindate, actual, message: options?.message };
    return error;
  });
}

/** Validates that a date (`six-datepicker`) is on or before `maxdate`. */
export function maxDate<TValue extends DateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  maxdate: Date,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: DateValue = value();
    if (actual == null || actual.getTime() <= maxdate.getTime()) return undefined;
    const error: MaxDateValidationError<Date> = { kind: 'maxdate', maxdate, actual, message: options?.message };
    return error;
  });
}

/** Validates a date (`six-datepicker`) with the given predicate, e.g. the one passed to `[allowedDates]`. */
export function allowedDates<TValue extends DateValue, TPathKind extends PathKind = PathKind.Root>(
  path: SchemaPath<TValue, SchemaPathRules.Supported, TPathKind>,
  allowedDates: (date: Date) => boolean,
  options?: SixValidatorOptions
): void {
  validate(path, ({ value }) => {
    const actual: DateValue = value();
    if (actual == null || allowedDates(actual)) return undefined;
    const error: InvalidDateValidationError<Date> = { kind: 'invaliddate', actual, message: options?.message };
    return error;
  });
}
