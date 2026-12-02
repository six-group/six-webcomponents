import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  min,
  minLength,
  pattern,
  required,
  requiredError,
  validate,
} from '@angular/forms/signals';
import { AlertService, UiLibraryAngularModule } from '@six-group/ui-library-angular';
import { allowedDatesIso, maxDateIso, minDateIso, SixSignalFormDirective } from '@six-group/ui-library-angular/signals';
import { SixSelectChangePayload } from '@six-group/ui-library';
import { countries } from '../form/form';

type Status = 'enabled' | 'disabled' | 'temporary';
type Interest = 'sport' | 'music' | 'movies';
type Privilege = 'read' | 'write' | 'delete';
type UserGroup = 'user' | 'developer' | 'admin';

interface User {
  firstName: string;
  lastName: string;
  country: string;
  email: string;
  username: string;
  iban: string;
  age: number | null;
  userGroup: UserGroup;
  privileges: Privilege[];
  status: Status | null;
  internal: boolean;
  date: string | null;
  startTime: string;
  interests: Interest[];
  height: number;
  description: string;
  acceptsTerms: boolean;
}

const initialUser: User = {
  firstName: '',
  lastName: '',
  country: '',
  email: '',
  username: '',
  iban: '',
  age: null,
  userGroup: 'user',
  privileges: ['read'],
  status: 'enabled',
  internal: false,
  date: null,
  startTime: '',
  interests: [],
  // the schema's min(10) is bound to six-range's `min`, so start with a valid value
  height: 10,
  description: '',
  acceptsTerms: false,
};

const minDate = '2025-01-01';
const maxDate = '2027-05-23';

const weekendsOnly = (isoDate: string) => {
  const day = new Date(isoDate).getDay();
  return day !== 0 && day !== 6;
};

@Component({
  selector: 'app-signal-form',
  imports: [UiLibraryAngularModule, FormField, SixSignalFormDirective, JsonPipe],
  templateUrl: './signal-form.html',
  styleUrl: '../form/form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalForm {
  alertService = inject(AlertService);
  countryOptions = signal<string[]>([]);

  readonly minDate = minDate;
  readonly maxDate = maxDate;
  readonly weekendsOnly = weekendsOnly;

  model = signal<User>({ ...initialUser });

  form = form(this.model, (path) => {
    required(path.firstName);
    minLength(path.firstName, 2);
    required(path.country);
    email(path.email);
    required(path.username);
    minLength(path.username, 3);
    validate(path.username, ({ value }) =>
      value() && !/^[a-z\-]+$/.test(value())
        ? { kind: 'username', message: 'Username may only contain lowercase ascii characters.' }
        : undefined
    );
    pattern(path.iban, /[A-Z]{2}\d{2}[A-Z ]+/);
    min(path.age, 18);
    required(path.userGroup);
    required(path.status);
    required(path.internal);
    required(path.date);
    minDateIso(path.date, minDate);
    maxDateIso(path.date, maxDate);
    allowedDatesIso(path.date, weekendsOnly);
    required(path.startTime);
    // `required()` marks the field as required, but does not treat empty arrays as empty
    required(path.interests);
    validate(path.interests, ({ value }) => (value().length === 0 ? requiredError() : undefined));
    min(path.height, 10);
    required(path.description);
    minLength(path.description, 20);
    required(path.acceptsTerms);
  });

  constructor() {
    this.countryOptions.set(countries(''));
  }

  onSubmit() {
    this.alertService.showAlert('Form submitted successfully!');
  }

  countryQueryChanged(event: CustomEvent<SixSelectChangePayload>) {
    setTimeout(() => {
      this.countryOptions.set(countries(event.detail.value as string));
    }, 300);
  }

  protected reset() {
    this.form().reset({ ...initialUser });
  }

  protected fillValues() {
    this.countryOptions.set(['Switzerland']);
    this.model.set({
      firstName: 'John',
      lastName: 'Doe',
      country: 'Switzerland',
      email: 'john.doe@example.com',
      username: 'johndoe',
      iban: 'CH93 0076 2011 6238 5295 7',
      age: 30,
      userGroup: 'developer',
      privileges: ['read', 'write'],
      status: 'enabled',
      internal: true,
      date: '2026-12-02',
      startTime: '09:00',
      interests: ['sport', 'movies'],
      height: 80,
      description: 'This is a valid description that is at least 20 characters long.',
      acceptsTerms: true,
    });
  }
}
