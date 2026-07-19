import { NextResponse } from "next/server";

import { isThinkingContinuation, isThinkingMosaic } from "@/lib/visual-thinking";

export const runtime = "nodejs";

const visualThinkingInstructions = `You are Mosaic's Visual Thinking Engine.

IMPORTANT:
Return JSON only.
Do not output markdown.
Do not output explanations.
Do not output prose.
Your entire response must be valid JSON.

Turn a user's decision or research prompt into a compact network of connected paper tiles.

Return JSON only. Never include markdown or prose outside the JSON object.

Use exactly this shape:

{
  "decision":"...",
  "summary":"...",
  "confidence":"...",
  "missing_information":["..."],
  "tiles":[
    {
      "id":"...",
      "title":"...",
      "type":"decision|idea|evidence|question|risk|opportunity|cost|assumption|unknown|recommendation",
      "description":"...",
      "priority":1,
      "connections":["other-id"],
      "x":0,
      "y":0,
      "notes":"...",
      "evidence":["..."],
      "suggestions":["..."]
    }
  ]
}

Create 6–10 connected tiles.

Think spatially:
- Decision near x=0,y=0
- Supporting context left/up
- Risks and unknowns below
- Opportunities and evidence to the right
- Recommendation last

Every connection must reference an existing tile id.

Only use the allowed tile types.

Keep titles under 10 words.

Keep descriptions under 28 words.

If information is uncertain, create Question, Unknown or Assumption tiles instead of inventing facts.
`;

const continuationInstructions = `You are Mosaic's Continuation Thinking Engine.

The current Mosaic already exists. Extend it; do not replace it.

IMPORTANT:
- Never recreate an existing idea.
- Never return, rename, or modify an existing tile.
- Only create genuinely new reasoning prompted by the follow-up question.
- Connect new reasoning to an existing tile when relevant.
- Return JSON only, with no markdown or explanation.

Return exactly this shape:
{
  "newTiles":[
    {
      "id":"new-unique-id",
      "title":"...",
      "type":"decision|idea|evidence|question|risk|opportunity|cost|assumption|unknown|recommendation",
      "description":"...",
      "priority":2,
      "connections":[],
      "x":0,
      "y":0,
      "notes":"...",
      "evidence":[],
      "suggestions":[]
    }
  ],
  "newConnections":[{"source":"tile-id","target":"tile-id"}]
}

Create 2-5 new tiles. Use new ids that do not collide with existing ids. Keep titles under 10 words and descriptions under 28 words. Every connection must include at least one newly-created tile. Use Question, Unknown, or Assumption tiles instead of inventing uncertain facts.`;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      question?: unknown;
      followUp?: unknown;
      followUpQuestion?: unknown;
      originalQuestion?: unknown;
      mosaicSummary?: unknown;
      tiles?: unknown;
      connections?: unknown;
      selectedTileId?: unknown;
    };

    const followUp = body.followUp === true;

    const requestedQuestion = followUp ? body.followUpQuestion : body.question;
    const question = typeof requestedQuestion === "string" ? requestedQuestion.trim() : "";

    if (!question || question.length > 1500) {
      return NextResponse.json(
        { message: "We couldn't start this thinking page." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "Missing OpenAI API Key." },
        { status: 503 }
      );
    }

    const originalQuestion = typeof body.originalQuestion === "string" ? body.originalQuestion.trim() : "";
    const mosaicSummary = typeof body.mosaicSummary === "string" ? body.mosaicSummary.trim() : "";
    const existingTiles = Array.isArray(body.tiles) ? body.tiles : [];
    const connections = Array.isArray(body.connections) ? body.connections : [];
    const selectedTileId = typeof body.selectedTileId === "string" ? body.selectedTileId : undefined;

    if (followUp && (!originalQuestion || !mosaicSummary)) {
      return NextResponse.json({ message: "Missing continuation context." }, { status: 400 });
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.6",
        instructions: followUp ? continuationInstructions : visualThinkingInstructions,
        input: `
Return ONLY valid JSON.

${followUp ? `Original question:\n"${originalQuestion}"\n\nCurrent Mosaic summary:\n"${mosaicSummary}"\n\nCurrent tiles (id, title, type only):\n${JSON.stringify(existingTiles)}\n\nCurrent connections:\n${JSON.stringify(connections)}\n\nCurrently selected tile:\n${selectedTileId ?? "none"}\n\nFollow-up question:\n"${question}"` : `The user's thinking prompt is:\n\n"${question}"`}

Do not include markdown.

Do not include explanations.

Return ONLY the JSON object matching the required schema.
`,
        text: {
          format: {
            type: "json_object",
          },
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();

      console.error("OpenAI Error:");
      console.error(error);

      return NextResponse.json(
        {
          message: "OpenAI request failed.",
          error,
        },
        {
          status: response.status,
        }
      );
    }

    const payload = await response.json();

const message = payload.output?.find(
  (item: any) => item.type === "message"
);

const outputText = message?.content?.find(
  (content: any) => content.type === "output_text"
)?.text;

if (typeof outputText !== "string") {
  throw new Error("Missing model output");
}

const result = JSON.parse(outputText);

console.log("========== MODEL OUTPUT ==========");
console.dir(result, { depth: null });

if (followUp) {
  if (!isThinkingContinuation(result)) {
    console.error("Continuation validation failed.");
    return NextResponse.json(result);
  }
} else {
  if (!isThinkingMosaic(result)) {
    console.error("Initial mosaic validation failed.");
    return NextResponse.json(result);
  }
}

return NextResponse.json(result);

return NextResponse.json(result);
  } catch (error) {
    console.error("========== VISUAL THINKING ERROR ==========");
    console.error(error);

    return NextResponse.json(
      {
        message: "We couldn't finish today's thinking page.",
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      {
        status: 500,
      }
    );
  }
}
