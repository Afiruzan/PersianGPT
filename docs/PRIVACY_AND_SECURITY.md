# PersianGPT — Privacy and Security Requirements

**Status:** Requirements for implementation; not a legal privacy policy.

## 1. Data minimization

- Do not require an account for the MVP.
- Do not store chat history on the server by default.
- Keep conversation state in the browser session unless the user is explicitly offered a history feature with clear controls.
- Do not collect names, email addresses, phone numbers, or precise location unless a future feature genuinely requires them.
- Do not log full prompts or assistant responses for routine diagnostics.

## 2. Model-provider disclosure

Before sending a message to an external model provider, the interface must clearly explain that the message is transmitted to that provider for processing. The final privacy notice must identify the actual provider and link to its current privacy/retention terms.

Do not state that conversations are private, never retained, or never used for training unless the selected provider's current terms and configuration substantiate that claim.

## 3. Secrets

- Provider API keys must exist only in server-side secret storage.
- Never place keys in frontend JavaScript, HTML, public environment variables, Git commits, screenshots, or client-visible error messages.
- If a key is accidentally committed, revoke/rotate it immediately; deleting the visible file alone is insufficient.

## 4. API protection

- Validate request schema and allowed roles.
- Bound message count, input length, and generated output.
- Apply rate limits and abuse protection before opening public access.
- Do not let clients select arbitrary upstream URLs.
- Use HTTPS only.
- Avoid exposing stack traces, internal hostnames, tokens, or provider diagnostics.

## 5. Browser security

- Use a restrictive Content Security Policy where compatible.
- Avoid unsafe HTML rendering; sanitize any HTML-capable Markdown output.
- Use secure response headers.
- Keep dependencies minimal and update them regularly.
- Do not add analytics or advertising trackers without an explicit product decision and disclosure.

## 6. Retention and deletion

The MVP should not persist conversations on the server. If persistence is introduced later, document:
- what is stored,
- why it is stored,
- where it is stored,
- retention duration,
- who can access it,
- how users can delete it.

## 7. Launch checklist

- [ ] Provider and its data terms identified.
- [ ] User-facing disclosure accurately describes data flow.
- [ ] No secrets in repository or client bundle.
- [ ] Input and output limits configured.
- [ ] Rate limiting enabled.
- [ ] Error responses do not leak internal details.
- [ ] Markdown/HTML rendering reviewed for injection risks.
- [ ] HTTPS and security headers verified.
- [ ] Actual retention behavior tested and documented.

This document is an engineering checklist, not a substitute for jurisdiction-specific legal advice.
