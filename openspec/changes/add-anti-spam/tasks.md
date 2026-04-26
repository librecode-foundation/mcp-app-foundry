# Tasks

## 1. Verify endpoint
- [ ] 1.1 `lib/turnstile.ts::verifyTurnstile(token)` calls siteverify
- [ ] 1.2 Treat network errors as fail (with logging)
- [ ] 1.3 Honor `TURNSTILE_BYPASS=true` in dev

## 2. Form integration
- [ ] 2.1 Inject Turnstile script with `next/script`
- [ ] 2.2 Hidden response field rendered by the widget
- [ ] 2.3 Server Action calls `verifyTurnstile` first, returns field error on failure

## 3. Tests
- [ ] 3.1 Unit test `verifyTurnstile` with mocked `fetch`
- [ ] 3.2 BDD scenario: failing token → form rejection
