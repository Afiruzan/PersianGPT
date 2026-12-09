# PersianGPT — Proposed Architecture

**Status:** Proposal; not yet implemented or provider-validated.

## 1. Design principles

- Keep the browser thin: it renders the interface and calls our own server endpoint.
- Keep provider credentials on the server only.
- Separate static web hosting from model inference.
- Make the model provider replaceable through a small adapter.
- Avoid persistent chat storage in the MVP unless a later requirement justifies it.
- Fail safely when the provider is unavailable or its free quota is exhausted.

## 2. Logical architecture

```text
Visitor's browser
      |
      | HTTPS
      v
PersianGPT web interface
      |
      | POST /api/chat (bounded request)
      v
Server-side chat handler
      |
      | provider adapter + secret binding
      v
Selected AI inference provider
      |
      v
Assistant response / stream
      |
      v
Browser transcript
```

## 3. Candidate technology

| Layer | Candidate | Decision |
|---|---|---|
| Source control | GitHub | Selected |
| Web UI | Next.js / React | Candidate |
| Styling | CSS with RTL support | Candidate |
| Hosting | Cloudflare Pages or another eligible free static/web tier | Not selected |
| Server endpoint | Cloudflare Worker or host-native server function | Not selected |
| Inference | Provider with a verified free tier, or a separately hosted open model | Not selected |

These are candidates, not claims that a deployment or free inference capacity is already available.

## 4. Provider selection gates

Before committing to an inference provider, verify from current official documentation and a real test:

1. Signup and API access are available to the project owner from their actual location.
2. The free tier explicitly permits the intended public-facing use.
3. The current quota, rate limits, context limits, and model list are sufficient for a small MVP.
4. The provider's terms permit the proposed use and disclose how prompts/responses are handled.
5. The endpoint supports the required language quality and streaming behavior.
6. The chosen hosting environment can reach the provider endpoint.
7. No payment method or paid upgrade is required for the initial test, unless the owner explicitly approves it.

If no provider passes these gates, keep the UI as a clearly labelled prototype and do not claim that public AI chat is operational.

## 5. API contract (proposed)

`POST /api/chat`

Request:
```json
{
  "messages": [
    { "role": "user", "content": "سلام" }
  ]
}
```

Response: provider-independent assistant text or a documented stream. The server must validate roles, message count, and content length; it must not accept arbitrary provider URLs or model identifiers from the browser.

## 6. Operational safeguards

- Store credentials only in deployment secret bindings/environment variables.
- Never commit `.env` files or API keys.
- Set request and output limits.
- Add basic rate limiting and abuse protection before public launch.
- Return generic client-facing errors; keep sensitive provider diagnostics out of public responses.
- Add health checks that do not expose secrets or internal configuration.
- Track quota consumption without logging full prompt content.

## 7. Deployment stages

1. Browser-based source review and implementation.
2. Preview deployment with no public model access.
3. Provider integration using a test secret.
4. End-to-end tests from the deployed preview.
5. Privacy/security review.
6. Public deployment only after acceptance criteria pass.

## 8. Current state

Only the repository and initial specifications exist at this stage. No frontend, backend, model integration, automated test run, or public deployment has been completed.
