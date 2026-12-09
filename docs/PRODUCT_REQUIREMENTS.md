# PersianGPT — Product Requirements

**Version:** 1.1  
**Status:** MVP source implementation in progress; deployment pending.

## 1. Product vision

Build a public, Persian-first AI chat website with a familiar conversational interface. Persian is the primary language; English must also be supported. The first release should be deliberately small, reliable, and honest about its limits.

## 2. Target experience

- Clean ChatGPT-style conversation layout.
- Correct Persian right-to-left rendering and readable mixed Persian/English text.
- Responsive layout on mobile, tablet, and desktop.
- New conversation control.
- Message composition with Enter-to-send and Shift+Enter for a newline.
- Distinct user and assistant messages.
- Streaming AI responses.
- Copy response control (planned).
- Loading, streaming, empty, error, and rate-limit states.
- Accessible labels, keyboard navigation, and visible focus.

## 3. MVP scope

### Must have
1. Public landing/chat page.
2. Persian RTL default with English support.
3. Chat input and conversation transcript.
4. Genuine model responses through a server-side integration.
5. Server-side secret management; no provider key in client bundles.
6. Request validation, bounded message size, and basic abuse/rate controls.
7. Clear provider-unavailable and quota-exceeded messages.
8. Privacy notice explaining that messages are sent to the model provider.

### Should have
- Response streaming.
- Start-new-chat control.
- Basic Markdown and code rendering.
- A small set of configurable system instructions.

### Explicitly out of scope for the first release
- User accounts and passwords.
- Paid subscriptions or billing.
- Uploading files, images, or audio.
- Voice conversations.
- Long-term server-side storage of chat histories.
- Training or fine-tuning a model.
- Claims that PersianGPT is equivalent to ChatGPT or has unlimited access.

## 4. Product constraints

- Total initial budget: 0 toman.
- The owner should not need to install software, use a terminal, configure a server, or debug code.
- Use GitHub and browser-based workflows wherever possible.
- A free website host does not imply free or unlimited model inference.
- Provider quotas, model access, and service terms may change.
- Do not launch publicly until the actual model endpoint has been tested from the deployment environment.

## 5. Current implementation

- React/Vite user interface with Persian RTL layout.
- Streaming chat client calling same-origin `/api/chat`.
- Cloudflare Worker API with request validation.
- Workers AI model configured as `@cf/zai-org/glm-4.7-flash`.
- Approximate rate limit configured as 10 requests per 60 seconds per IP.
- Browser-only conversation state; no server database configured.

These are source-code facts, not proof of a deployed service. Live inference remains unverified until Cloudflare deployment and end-to-end testing.

## 6. Acceptance criteria

The MVP is accepted only when all of the following are demonstrated:

- The public URL loads over HTTPS.
- The layout works on a narrow mobile viewport and desktop.
- Persian text is RTL and mixed-direction text remains readable.
- A user can send a message and receive a genuine response from the configured model.
- The API key is absent from browser source, client network payloads, and repository history.
- Invalid input, provider errors, and quota exhaustion produce understandable messages.
- Automated build checks pass.
- The privacy notice matches the actual implementation and provider terms.
- Deployment and inference costs/quotas are documented honestly.

A static mockup or a chat interface with canned replies does **not** satisfy the real-AI acceptance criterion.

## 7. Success measures

- Successful end-to-end chat requests.
- Error and rate-limit frequency.
- Response latency.
- Actual inference usage against the provider's free quota.
- Persian response quality judged with a small human-evaluated test set.
- Mobile usability and accessibility checks.
