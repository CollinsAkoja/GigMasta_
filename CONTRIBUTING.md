# Contributing

## Before changing code

1. Read the relevant release brief and database schema.
2. Keep Release 1 behavior stable while developing gated Release 2 and later features.
3. Never grant payment entitlements from a client success callback.
4. Add focused tests for money, authentication, permissions, and data writes.

## Validation

Run the mobile typecheck and logic checks, plus the admin typecheck/build, before submitting changes.

## Pull requests

- Describe the user problem and release scope.
- Include validation commands and results.
- Call out migrations, environment variables, provider credentials, or manual operational steps.
- Do not include secrets or personal data.
