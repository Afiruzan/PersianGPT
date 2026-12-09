# PersianGPT — Product Requirements

**Version:** 1.0  
**Status:** Initial specification

## 1. Product vision

Build a public, Persian-first AI chat website with a familiar conversational interface. Persian is the primary language; English must also be supported. The first release should be deliberately small, reliable, and honest about its limits.

## 2. Target experience

- Clean ChatGPT-style conversation layout.
- Correct Persian right-to-left rendering and readable mixed Persian/English text.
- Responsive layout on mobile, tablet, and desktop.
- New conversation and clear conversation state.
- Message composition with Enter-to-send and Shift+Enter for a newline.
- Distinct user and assistant messages.
- Markdown rendering for paragraphs, lists, links, and code blocks.
- Copy response control.
- Loading, streaming, empty, error, and rate-limit states.
- Accessible labels, keyboard navigation, and visible focus.

## 3. MVP scope

### Must have
1. Public landing/chat page.
2. Persian RTL default with a usable English mode.
3. Chat input and conversation transcript.
4. Real model responses through a server-side integration.
5. Server-side secret management; no provider key in client bundles.
6. Request validation, bounded message size, and basic abuse/rate controls.
7. Clear provider-unavailable and quota-exceeded messages.
8. Privacy notice explaining what is sent to the model provider.

### Should have
- Response streaming if supported by the chosen provider.
- Start-new-chat control.
- Copy message.
- Basic Markdown and syntax-highlighted code.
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
- A provider may impose daily quotas, rate limits, geographic restrictions, account verification, or changing terms.
- Do not launch publicly until the actual model endpoint has been tested from the deployment environment.

## 5. Acceptance criteria

The MVP is accepted only when all of the following are demonstrated:

- The public URL loads over HTTPS.
- The layout works on a narrow mobile viewport and desktop.
- Persian text is RTL and mixed-direction text remains readable.
- A user can send a message and receive a genuine response from the configured model.
- The API key is absent from browser source, client network payloads, and repository history.
- Invalid input, provider errors, and quota exhaustion produce understandable messages.
- Basic automated checks pass.
- The privacy notice matches the actual implementation and provider terms.
- The deployment and inference costs/quotas are documented honestly.

A static mockup or a chat interface with canned replies does **not** satisfy the real-AI acceptance criterion.

## 6. Success measures

- Successful end-to-end chat requests.
- Error and rate-limit frequency.
- Response latency.
- Actual inference usage against the provider's free quota.
- Mobile usability and accessibility checks.
