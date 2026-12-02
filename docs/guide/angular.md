# Angular

We provide a
[dedicated npm package for Angular](https://www.npmjs.com/package/@six-group/ui-library-angular),
designed to simplify the utilization of our web components. Check out the instructions in this guide
to learn how to use it.

For additional assistance with the implementation, you can also examine the
[Angular demo](https://six-group.github.io/six-webcomponents/demo/angular) and its
[accompanying code](https://github.com/six-group/six-webcomponents/tree/main/examples/angular).

## Setup

1. Install the web components and the angular library:

   ```bash
   npm install @six-group/ui-library
   npm install @six-group/ui-library-angular
   ```

### With Standalone Bootstrapping

This section explains how to configure web-components in an Angular application that uses
[standalone bootstrapping api](https://angular.dev/reference/migrations/standalone#switch-to-standalone-bootstrapping-api).
Check below for configuring web components with Angular modules.

1. Add `UiLibraryAngularModule` to your `ApplicationsConfig`s providers

   ```ts
   import { UiLibraryAngularModule } from '@six-group/ui-library-angular';
   import { ApplicationConfig, importProvidersFrom } from '@angular/core';

   export const appConfig: ApplicationConfig = {
     providers: [importProvidersFrom(UiLibraryAngularModule.forRoot())],
   };
   ```

2. Import the SIX styles to your global `styles.scss` file (usually located at `src/styles.scss`):

   ```scss
   @import '@six-group/ui-library/dist/ui-library/ui-library.css';
   ```

3. In each standalone component, import the `UiLibraryAngularModule` module to get access to
   web-components components.

   ```angular-ts
   @Component({
     selector: 'some',
     imports: [UiLibraryAngularModule],
     templateUrl: './some.component.html',
     styleUrl: './some.component.scss',
   })
   export class SomeComponent {}
   ```

### With Module Bootstrapping

This section explains how to configure web-components in an Angular application that uses NgModule.

1. Add `UiLibraryAngularModule.forRoot()` to your root angular module imports section.

   ```angular-ts
   @NgModule({
    declarations: [],
    imports: [
      UiLibraryAngularModule.forRoot()
    ]
   })
   ```

2. If your project contains child modules, add the `UiLibraryAngularModule` (without the
   `forRoot()`) to those too.
3. Import the SIX styles to your global `styles.scss` file (usually located at `src/styles.scss`):

   ```scss
   @import '@six-group/ui-library/dist/ui-library/ui-library.css';
   ```

## Configuration

The Angular library provides the ability to customise some of its behaviour when initialising it

### Automatic `required` when using `FormControl` and `Validators.required`

Instead of having to specify the `required` flag property on the component, the flag can be
automatically applied whenever a `FormControl` is used and the `Validators.required` validator is
applied.

So instead of doing:

```angular-html
// my-component.component.html <six-input [formControl]="formControl" [required]="true"></six-input>
```

```angular-ts
// my-component.component.ts
@Component({
  ...
})
export class MyComponent {
  formControl = new FormControl<string>('', Validators.required);
  // ...
}
```

when initialising the library pass the `showAsteriskOnRequiredValidator` property like so:

```ts
UiLibraryAngularModule.forRoot(/* ... other options*/,{
  showAsteriskOnRequiredValidator: true
})
```

Now your component will apply the required flag automatically, without requiring you to set it
manually:

```angular-html
// my-component.component.html <six-input [formControl]="formControl"></six-input> // <-- [required]
prop can be omitted
```

```angular-ts
// my-component.component.ts
@Component({
  ...
})
export class MyComponent {
  formControl = new FormControl<string>('', Validators.required);
  // ...
}
```

### <Badge type="warning" text="⚠️Experimental" /> Customising/Disabling `ValidationService`

<six-alert type="warning" open style="margin-top: 8px">
  <six-icon slot="icon">warning_amber</six-icon>
  <strong>This feature is experimental</strong><br>
  The API, behaviour and implementation may/will change in the future. Please proceed at your own risk.<br>
  For any feedback, please open an issue on the <a href="https://github.com/six-group/six-webcomponents/issues">GitHub repository</a>.
</six-alert>

The Angular library ships with a built-in `ValidationService` that can be used to validate
`FormControl`s.

To override it, create your own implementation that extends `ValidationMessagesService`. You can
then override the `getErrorMessage(language: Language, error: ValidationError)` method to return
custom error messages.

To completely disable the `ValidationService`, pass the `disableValidation` option to the
`forRoot()` method:

```ts
UiLibraryAngularModule.forRoot(/* ... other options*/, {
  disableValidationService: true
})
```

<six-alert type="info" open style="margin-top: 8px">
  <six-icon slot="icon">info</six-icon>
  <strong>Warning:</strong> This will disable any sort of validation service. Even if you pass your own implementation!
</six-alert>

## Testing

Components and directives of the library can be used in unit tests without calling
`UiLibraryAngularModule.forRoot()`. The library configuration falls back to its defaults, so a plain
`TestBed` setup is enough:

```ts
TestBed.configureTestingModule({
  imports: [SomeComponentUsingSixComponents],
});
```

Avoid `importProvidersFrom(UiLibraryAngularModule.forRoot())` in tests: `forRoot()` is meant for the
application root and additionally registers the custom elements, which is unnecessary in unit tests.

To test a specific configuration, provide `UI_LIBRARY_CONFIG` directly:

```ts
import { UI_LIBRARY_CONFIG } from '@six-group/ui-library-angular';

TestBed.configureTestingModule({
  imports: [SomeComponentUsingSixComponents],
  providers: [{ provide: UI_LIBRARY_CONFIG, useValue: { showAsteriskOnRequiredValidator: true } }],
});
```

## Using the Components

The components can be utilized just like any other Angular component. However, there's one caveat:
while you'll receive code completion for attributes/properties of the component, code completion for
events provided by the components is currently unavailable. Please check the
[components documentation](../components/six-alert.md) for available events.

## Forms

Form components like `six-input` work seamlessly in
[Angular forms](https://angular.io/guide/forms-overview), both in template-driven and reactive
forms.

An objective of the SIX library is to ensure a consistent look and feel across all applications.
Hence, the SIX Library takes on the responsibility of displaying error messages, when appropriate.
For instance, it avoids displaying the message if the form is pristine, even if a field is marked as
invalid.

### Error Message Translations

To select the correct translation, your need to set the `lang` attribute on the `html` element.
Supported languages are `en`, `de`, `it` and `fr`. Refer to the
[Angular example](https://github.com/six-group/six-webcomponents/blob/main/examples/angular/src/app/components/header/header.component.ts#L27)
for a concrete implementation.

### Form Directive

From a
[usability standpoint](https://www.bennadel.com/blog/4419-the-user-experience-ux-of-disabled-form-buttons.htm),
we consider that users should always be allowed to submit a form, even if it contains invalid values
The library comes with an additional utility to aid in the process of displaying errors after the
user clicked on the submit button.

The `SixFormDirective` provides a way to set all fields as dirty and touched, and focusing on the
first field that contains an error.

To use it, simply add the `sixForm` directive and replace `ngSubmit` with `sixSubmit`:

```angular-html
<!-- add sixForm and replace (ngSubmit) with (sixSubmit) -->
<form sixForm (sixSubmit)="onSubmit()" [formGroup]="form">
  <six-input>...</six-input>
  <six-button [submit]="true">Submit</six-button>
</form>
```

Consult the
[Angular example](https://github.com/six-group/six-webcomponents/tree/main/examples/angular) and the
[source code documentation](https://github.com/six-group/six-webcomponents/blob/main/libraries/ui-library-angular/src/lib/form/six-form.directive.ts)
of the `SixFormDirective` and for a more flexible alternative, the `SixFormUtilDirective`.

### <Badge type="warning" text="⚠️Experimental" /> Signal Forms

The form components also work with
[Angular Signal Forms](https://angular.dev/guide/forms/signals/overview) (`@angular/forms/signals`,
experimental in Angular 21). Bind a field with the `[formField]` directive as you would on a native
input. Signal Forms helpers live in the secondary entry point
`@six-group/ui-library-angular/signals`.

```ts
import { form, FormField, minLength, required } from '@angular/forms/signals';
import { UiLibraryAngularModule } from '@six-group/ui-library-angular';
import { minDateIso, SixSignalFormDirective } from '@six-group/ui-library-angular/signals';

@Component({
  imports: [UiLibraryAngularModule, FormField, SixSignalFormDirective],
  template: `
    <form [sixSignalForm]="form" (sixSubmit)="onSubmit()">
      <six-input label="Name" [formField]="form.name" />
      <six-date label="Start" [formField]="form.start" />
      <six-button [submit]="true">Submit</six-button>
    </form>
  `,
})
export class MyForm {
  model = signal({ name: '', start: null as string | null });
  form = form(this.model, (path) => {
    required(path.name);
    minLength(path.name, 2);
    minDateIso(path.start, '2025-01-01');
  });
}
```

How Signal Forms differ from reactive forms:

- **Errors** are shown once a field is invalid and touched. A field becomes touched on blur or when
  the form is submitted. An error `message` defined in the schema, such as
  `required(path.name, { message: '...' })`, takes precedence over the translated default message.
- **Required asterisk:** Signal Forms bind the `required` state of a field directly to the
  component, just like on native inputs. `required()` in the schema displays the asterisk, so the
  `showAsteriskOnRequiredValidator` option is not needed. Do not bind `[required]` yourself.
- **Constraints** such as `min()` and `max()` in the schema are bound to the components' `min` and
  `max` properties. On a `six-range`, for example, they limit the selectable values.
- **Validator directives:** the `min`, `max` and `allowedDates` validator directives of `six-date`,
  `six-datepicker` and `six-input[type=number]` only apply to reactive and template-driven forms.
  Signal Forms use schema rules instead: `minDateIso`, `maxDateIso` and `allowedDatesIso` for
  `six-date`, and `minDate`, `maxDate` and `allowedDates` for `six-datepicker`. Use Angular's `min`
  and `max` for numbers.
- **Empty arrays:** `required()` does not treat an empty array as empty. For multi-selects and
  checkbox groups, add a rule such as
  `validate(path.tags, ({ value }) => (value().length ? undefined : requiredError()))`.
- **Submit:** `sixSignalForm` is the Signal Forms counterpart of `sixForm`. It marks all fields as
  touched, emits `sixSubmit` if the form is valid, and otherwise focuses the first invalid field. Do
  not combine it with Angular's `[formRoot]`. If you prefer `[formRoot]` and the `submission` option
  of `form()`, call `focusFirstInvalidField(form)` in `onInvalid`.

See the
[Signal Form example](https://github.com/six-group/six-webcomponents/tree/main/examples/angular/src/app/signal-form)
for a complete form.

## Sidebar

The library provides Angular Router integration for the sidebar component through a set of
directives that automatically manage the selection and expansion states based on the current route.

To enable router integration, add the `sixRouterLinkActive` attribute to the `six-sidebar`
component. This activates three directives that work together:

- `ActiveSidebarDirective`: Enables route-based navigation in the sidebar
- `ActiveSidebarItemDirective`: Automatically manages item selection based on the current route
- `ActiveSidebarItemGroupDirective`: Automatically expands groups when they contain active routes

Example usage:

```angular-html
<!-- add sixRouterLinkActive to six-sidebar to include the sidebar helper directives -->
<six-sidebar position="left" [open]="open" sixRouterLinkActive>
  <six-sidebar-item-group routerLink="/home" name="Home" icon="home"></six-sidebar-item-group>
  <six-sidebar-item-group routerLink="/form" name="Form" icon="assignment"></six-sidebar-item-group>
  <six-sidebar-item-group icon="settings" name="Settings">
    <six-sidebar-item routerLink="/settings/data" icon="analytics">Data</six-sidebar-item>
    <six-sidebar-item routerLink="/settings/history" icon="history">History</six-sidebar-item>
  </six-sidebar-item-group>
</six-sidebar>
```

When the router integration is enabled:

- Sidebar items are automatically selected when their route is active
- Sidebar groups automatically expand when containing active routes
- Manual selection state is preserved when no routes are active

Consult the
[Angular example](https://github.com/six-group/six-webcomponents/tree/main/examples/angular) and the
[source code documentation](https://github.com/six-group/six-webcomponents/blob/main/libraries/ui-library-angular/src/lib/sidebar/active-sidebar.directive.ts)
of the `ActiveSidebarDirective`, `ActiveSidebarItemDirective` and `ActiveSidebarItemGroupDirective`.
