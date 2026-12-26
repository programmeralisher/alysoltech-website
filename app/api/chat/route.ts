import Anthropic from "@anthropic-ai/sdk";
import { localAnswer, systemPrompt } from "@/lib/assistant";
import { limited } from "@/lib/limit";
import { site } from "@/lib/site";

export const maxDuration = 60;

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 45_000, maxRetries: 1 }) : null;
const plain = (body: BodyInit, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

function parse(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || !list.length || list.length > 41) return null;
  const out: Anthropic.Beta.BetaMessageParam[] = [];
  for (const [i, m] of list.entries()) {
    const role = i % 2 ? "assistant" : "user";
    if (m?.role !== role || typeof m.content !== "string" || !m.content.trim() || m.content.length > (role === "user" ? 1000 : 6000)) return null;
    out.push({ role, content: m.content });
  }
  return out.length % 2 ? out : null;
}

export async function POST(req: Request) {
  if (limited(req, "chat", 20, 10 * 60_000)) return plain(`That's a lot of questions at once. Please wait a few minutes, or email ${site.email}.`, 429);
  const messages = parse(await req.json().catch(() => null));
  if (!messages) return plain("Please send a shorter message, or start a new chat.", 400);
  const question = messages[messages.length - 1].content as string;
  if (!client) return plain(localAnswer(question));

  const stream = client.beta.messages.stream(
    {
      model: process.env.CHAT_MODEL || "claude-opus-5-6",
      max_tokens: 4000,
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: systemPrompt,
      messages,
    },
    { signal: req.signal },
  );

  const enc = new TextEncoder();
  return plain(
    new ReadableStream({
      async start(ctrl) {
        let sent = false;
        try {
          for await (const e of stream)
            if (e.type === "content_block_delta" && e.delta.type === "text_delta") {
              sent = true;
              ctrl.enqueue(enc.encode(e.delta.text));
            }
          const final = await stream.finalMessage();
          if (!sent) ctrl.enqueue(enc.encode(final.stop_reason === "refusal" ? `I can't help with that one. For anything about our work, email ${site.email}.` : localAnswer(question)));
        } catch (err) {
          if (!req.signal.aborted) {
            if (err instanceof Anthropic.AuthenticationError) console.error("chat: ANTHROPIC_API_KEY was rejected");
            else if (err instanceof Anthropic.RateLimitError) console.error("chat: rate limited");
            else if (err instanceof Anthropic.APIError) console.error("chat: API error", err.status, err.message);
            else console.error("chat:", err);
            ctrl.enqueue(enc.encode(sent ? `\n\nSorry, the connection dropped. Please ask again, or email ${site.email}.` : localAnswer(question)));
          }
        }
        try { ctrl.close(); } catch { /* visitor left */ }
      },
      cancel() { stream.abort(); },
    }),
  );
}
