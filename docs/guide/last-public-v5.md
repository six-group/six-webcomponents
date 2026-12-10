# Upgrade to latest public v5 release

::: info

This guide assumes that you have already updated your app to version 5 of the six-webcomponents.

:::

## Introduction

In the last publicly released version 5.6.0, our primary focus has been on bugfixing and improving
the dependencies and some design choices for components.

## Six-Card changes (Breaking Change)

The `six-card` component has been redesigned to match the design guidelines. Previously it was a
simple container with a single default slot and all styling applied to the host. It now provides a
structured layout with dedicated sections. See the
[six-card documentation](../components/six-card.md) for all examples.

### New features

- **Slots:** `media`, `header`, `header-actions`, `footer` and `footer-actions`. Headings
  (`h1`-`h6`) in the `header` slot are styled as title, other elements (e.g. `p`) as subtitle.
  Sections without slotted content are hidden automatically.
- **Prop:** `elevated` lets the card cast a shadow.
- **Parts:** `base`, `media`, `header`, `content` and `footer`.
- **CSS custom properties:** `--six-card-padding` and `--six-card-box-shadow`.

### Breaking changes

- **No shadow by default:** add the `elevated` attribute to restore the previous shadow.
- **`display: block` instead of `inline-block`:** cards now take the full available width. Set
  `display: inline-block` (or a width) on `six-card` to restore the previous behavior.
- **New default look:** the border is darker (`--six-color-web-rock-300` instead of
  `--six-color-web-rock-100`), has rounded corners, and the card has a white background.
- **Styling moved from the host to an inner wrapper:** border, shadow and padding are no longer set
  on the `six-card` host. Custom `padding`, `border` or `box-shadow` overrides on the host now apply
  outside the card (e.g. resulting in extra spacing or double borders). Use `--six-card-padding`,
  `--six-card-box-shadow` or `six-card::part(base)` instead.
- **Default slot layout:** default-slot content is now laid out as a flex column with a gap, and the
  margins of slotted elements are reset. Spacing of existing content may change.

### Migration example

Move titles and subtitles into the `header` slot and add `elevated` if you want to keep the shadow:

```html
<!-- Before -->
<six-card>
  <h3>Task #1</h3>
  <p>Review pull request</p>
</six-card>

<!-- After -->
<six-card elevated>
  <h3 slot="header">Task #1</h3>
  <p slot="header">Review pull request</p>
</six-card>
```

## Angular specific upgrade (Breaking Change)

Our Angular example application has been updated to use the latest version of Angular 21. Also the
library can now be used only with Angular 21 or higher. Please make sure to update your Angular
version accordingly.

## Removed deprecated features (Breaking Change)

Refer to the _Removed_ section in the [changelog](../changelog.md).
