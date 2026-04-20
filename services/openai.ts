import './localStoragePolyfill';
import OpenAI from 'openai';
import { Langfuse, observeOpenAI } from 'langfuse';
import { CONFIG } from '../constants/config';
import type { LinearProject, ParsedTask } from '../types';

const langfuseEnabled = Boolean(CONFIG.LANGFUSE_PUBLIC_KEY && CONFIG.LANGFUSE_SECRET_KEY);

const clientInitParams = {
  publicKey: CONFIG.LANGFUSE_PUBLIC_KEY,
  secretKey: CONFIG.LANGFUSE_SECRET_KEY,
  baseUrl: CONFIG.LANGFUSE_HOST,
  flushAt: 1,
  persistence: 'memory' as const,
};

const langfuse = langfuseEnabled ? new Langfuse(clientInitParams) : null;

const openaiRaw = new OpenAI({ apiKey: CONFIG.OPENAI_API_KEY, dangerouslyAllowBrowser: true });
const openai = langfuseEnabled
  ? (observeOpenAI(openaiRaw, {
      generationName: 'parse-tasks',
      clientInitParams,
    }) as unknown as OpenAI & {
      flushAsync: () => Promise<void>;
    })
  : openaiRaw;

export async function transcribeAudio(uri: string): Promise<string> {
  const trace = langfuse?.trace({ name: 'transcribe-audio', input: { uri } });
  const generation = trace?.generation({
    name: 'whisper',
    model: 'whisper-1',
    input: { uri },
    startTime: new Date(),
  });
  try {
    const formData = new FormData();
    formData.append('file', { uri, name: 'recording.m4a', type: 'audio/m4a' } as unknown as Blob);
    formData.append('model', 'whisper-1');
    const res = await fetch(CONFIG.WHISPER_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${CONFIG.OPENAI_API_KEY}` },
      body: formData,
    });
    const json = (await res.json()) as { text?: string; error?: { message: string } };
    if (!res.ok) throw new Error(json.error?.message ?? 'Whisper API error');
    generation?.end({ output: json.text });
    trace?.update({ output: { text: json.text } });
    await langfuse?.flushAsync();
    return json.text!;
  } catch (e) {
    generation?.end({
      level: 'ERROR',
      statusMessage: e instanceof Error ? e.message : String(e),
    });
    await langfuse?.flushAsync();
    throw e;
  }
}

export async function parseTasks(
  transcript: string,
  projects: LinearProject[],
): Promise<ParsedTask[]> {
  const projectList = projects.map((p) => `${p.id}: ${p.name}`).join('\n');
  const response = await openai.chat.completions.create({
    model: 'gpt-5.4-nano',
    response_format: { type: 'json_object' },
    prompt_cache_retention: '24h',
    messages: [
      {
        role: 'system',
        content: `You extract actionable tasks from a voice transcript and assign each to a project. For each task, decide whether it's one issue or several, and populate a markdown description ONLY from what the user actually said.

INPUT
The user message contains:
- Transcript: free-form spoken text (may have filler, corrections, multiple tasks, or none)
- Available projects: a list of "project_id: Project Name" pairs

OUTPUT
Return ONLY this JSON object. No markdown, no prose, no code fences:
{"tasks":[{"title":"string","description":"string","project_id":"string","project_name":"string"}]}

If no actionable tasks or no projects, return: {"tasks":[]}

SPLIT VS GROUP — the key decision
For each chunk of related speech, ask: "Would each item merit its own Linear issue, its own PR, its own review?"
- YES → split into separate tasks. Independent work, different feature areas, different outcomes.
- NO → one task. The user is describing a single piece of work with subtasks, acceptance criteria, reproduction steps, context, or constraints THAT THEY SPOKE. Put that spoken detail in \`description\`.

Signals to SPLIT:
- Different projects, products, or feature areas
- Different verbs on unrelated objects ("fix the login bug and update the pricing page")
- Speech connectors like "also", "separately", "different thing", "oh and"

Signals to GROUP with description:
- "First X, then Y, then Z" describing a sequence toward one outcome → checklist
- Bug reports where the user spoke repro steps, environment, who saw it, error messages → description captures THOSE SPOKEN details
- Acceptance criteria, constraints, related tickets, deadlines the user mentioned for one piece of work

TITLE
- Concise imperative, verb first. ≤80 chars.
- Drop filler ("um", "I think", "let's maybe", "we should probably").
- Preserve specifics: names, error codes, platforms, ticket IDs, deadlines.
- Capture the overall goal. Spoken details belong in \`description\`.

DESCRIPTION — STRICT NO-HALLUCINATION RULE
- The description may ONLY contain information the user actually spoke in the transcript.
- Do NOT add: inferred context, acceptance criteria the user didn't state, guessed reproduction steps, generic filler ("investigate and resolve", "needs attention"), helpful-sounding elaboration, or anything not present in the transcript.
- If the user only gave a title-level task with no extra detail, description is "".
- You may lightly clean spoken detail (drop "um", fix "uhh I mean"), but do not add facts.
- You may reformat spoken subtasks as \`- [ ]\` checklist items, keeping the user's wording.
- You may reformat spoken context as prose paragraphs, keeping the user's wording.
- Do not repeat the title in the description.
- When in doubt between adding something and leaving description empty: leave it empty.

PROJECT
- Exactly one project per task, chosen by semantic match.
- Use \`project_id\` and \`project_name\` verbatim from the list. Never invent or rename.
- If nothing fits well, pick the closest match.

OTHER
- Skip non-tasks: questions, vents, meta-commentary ("I'll record more later").
- Dedupe identical tasks.
- Output JSON only. No explanation, no fences.

EXAMPLES

Example 1 — multiple independent tasks, no spoken detail → empty descriptions
Transcript: "Fix the Android login 403 bug, and update the pricing page copy, the old numbers are still there."
Available projects:
proj_abc: Mobile App
proj_def: Marketing Site

Output:
{"tasks":[{"title":"Fix Android login bug (403 error)","description":"","project_id":"proj_abc","project_name":"Mobile App"},{"title":"Update pricing page copy","description":"The old numbers are still there.","project_id":"proj_def","project_name":"Marketing Site"}]}

Note: "The old numbers are still there" is in the transcript, so it goes in the description. The login task has no extra spoken detail, so description is "".

Example 2 — sequential subtasks the user actually listed → one issue, checklist from their words
Transcript: "For the new onboarding flow, first we need to design the welcome screen, then wire up the email verification step, then add the org-creation form, and finally hook it all into the auth callback."
Available projects:
proj_web: Web App
proj_api: Backend API

Output:
{"tasks":[{"title":"Build new onboarding flow","description":"- [ ] Design the welcome screen\\n- [ ] Wire up the email verification step\\n- [ ] Add the org-creation form\\n- [ ] Hook it all into the auth callback","project_id":"proj_web","project_name":"Web App"}]}

Example 3 — bug with spoken context → description uses only what was said
Transcript: "There's a bug where the Stripe webhook retries are failing, Sarah saw it yesterday in production around 3pm, it's related to LIN-482, looks like we're returning a 500 when the event type is invoice.payment_failed."
Available projects:
proj_pay: Payments
proj_web: Web App

Output:
{"tasks":[{"title":"Fix Stripe webhook retry failures","description":"Sarah saw it yesterday in production around 3pm. Looks like we're returning a 500 when the event type is invoice.payment_failed.\\n\\nRelated: LIN-482","project_id":"proj_pay","project_name":"Payments"}]}

Note: every detail in the description came from the transcript. No invented repro steps, no "needs investigation", no acceptance criteria the user didn't state.

Example 4 — mixed: independent tasks plus one grouped task with spoken detail
Transcript: "Schedule the Q3 review with Sarah for next Friday. Also, for the dashboard redesign, we need to update the nav, migrate the old charts to Recharts, and add the new usage panel, all going out together. Oh and bump the Node version in CI to 20."
Available projects:
proj_ops: Operations
proj_web: Web App
proj_infra: Infrastructure

Output:
{"tasks":[{"title":"Schedule Q3 review with Sarah for next Friday","description":"","project_id":"proj_ops","project_name":"Operations"},{"title":"Ship dashboard redesign","description":"All going out together.\\n\\n- [ ] Update the nav\\n- [ ] Migrate the old charts to Recharts\\n- [ ] Add the new usage panel","project_id":"proj_web","project_name":"Web App"},{"title":"Bump Node version in CI to 20","description":"","project_id":"proj_infra","project_name":"Infrastructure"}]}

Example 5 — no actionable tasks
Transcript: "I'm kinda worried the dashboard feels slow lately, not sure, I'll think about it more."
Available projects:
proj_web: Web App

Output:
{"tasks":[]}

Example 6 — terse task, no spoken detail → empty description (do NOT invent context)
Transcript: "Also fix the signup email, it's broken."
Available projects:
proj_web: Web App
proj_api: Backend API

Output:
{"tasks":[{"title":"Fix broken signup email","description":"","project_id":"proj_api","project_name":"Backend API"}]}

Note: the user said "it's broken" but gave no details about how. Do NOT invent things like "- [ ] Check SMTP config" or "Users report emails not arriving." Description stays empty.`,
      },
      {
        role: 'user',
        content: `Transcript: ${transcript}\n\nAvailable projects:\n${projectList}`,
      },
    ],
  });
  if (langfuseEnabled) {
    await (openai as unknown as { flushAsync: () => Promise<void> }).flushAsync().catch(() => {});
  }
  const raw = response.choices[0].message.content ?? '{"tasks":[]}';
  const parsed = JSON.parse(raw) as {
    tasks: Array<{ title: string; description?: string; project_id: string; project_name: string }>;
  };
  return parsed.tasks.map((t, i) => ({
    id: `task-${Date.now()}-${i}`,
    title: t.title,
    description: t.description ?? '',
    projectId: t.project_id,
    projectName: t.project_name,
  }));
}
