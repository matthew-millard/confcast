# confcast

## Components

- Name a component's prop type `Props`, not `ButtonProps`.
- Only surfaces that float above the page get a shadow: cards, menus, toasts and modals. Buttons and inputs stay flat.
- Icons are Phosphor, bold by default via `IconProvider`. Import the `Icon`-suffixed names (`PlusIcon`, not `Plus`).
- Keep field error messages to one line. TextField reserves one line for them, so longer messages cause layout shift.
- Pass a button's icon through its `icon` prop. Anywhere else, an icon next to a visible label gets `aria-hidden`.

## Test fixtures

- Emails name the user's role: `owner@example.com`, `admin@example.com`, `member@example.com`, `attendee@example.com`.
- People are Jane Doe and John Doe.
- Organizations are `Example Org`.
