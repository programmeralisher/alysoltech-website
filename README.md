# Alysoltech website

Next.js site with live service demos, a software request builder, an editable projects section, a contact form and a chat assistant.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Everything in `.env.local` is optional except `ADMIN_PASSWORD`, which opens `/admin`.

## Put it online

1. Push this folder to a GitHub repository.
2. On vercel.com choose Add New > Project and import the repository. The default settings are right.
3. In Vercel, open Settings > Environment Variables and add the values below, then redeploy.

| Variable | What it does | Without it |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Password for `/admin`, 12 characters or more | Admin stays locked |
| `GITHUB_TOKEN`, `GITHUB_REPO` | Lets admin save. Fine-grained token for this repository only, Contents read and write. Repo as `owner/name` | Admin can look but not save |
| `ANTHROPIC_API_KEY` | Claude answers the chat. Key from platform.claude.com | Chat gives prepared answers from `lib/assistant.ts` |
| `CHAT_MODEL` | Optional, default `claude-opus-5-6` | |
| `RESEND_API_KEY` | Contact and review forms arrive by email. Sign up at resend.com with the company Gmail | The form opens the visitor's own email app |

Set a monthly spend limit in the Claude Console before adding the key, because the chat is open to the public. The built-in limits (20 messages per visitor per 10 minutes) are kept per server instance, so add a rate limit rule in Vercel's Firewall as well.

## Update projects, reviews and clients

Go to `/admin`, log in, edit, and press Save. Each save becomes a commit, and Vercel rebuilds the site in a minute or two. The same content is in `content/*.json` if you prefer to edit by hand.

- A project with a **headline result** is shown large, as a success story.
- **Draft** items stay hidden.
- Reviews marked **sample** appear only while developing locally. Clients can send real ones from `/review`; paste them into admin and publish.

## Change text and details

- Email, WhatsApp, phone, address, countries, services, products and industries: `lib/site.ts`. Add `phone` there and call links appear.
- What the assistant knows: `lib/assistant.ts` (it also reads `lib/site.ts` and `content/`).
- Colours and layout: `app/globals.css`.
