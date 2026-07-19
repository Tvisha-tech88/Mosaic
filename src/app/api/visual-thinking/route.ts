import { NextResponse } from "next/server";

import { isThinkingMosaic } from "@/lib/visual-thinking";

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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: unknown; followUp?: unknown; tiles?: unknown; relationships?: unknown };

    const question =
      typeof body.question === "string"
        ? body.question.trim()
        : "";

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

    const followUp = body.followUp === true;
    const existingTiles = Array.isArray(body.tiles) ? body.tiles : [];
    const relationships = Array.isArray(body.relationships) ? body.relationships : [];
    const followUpContext = followUp ? `
This is a follow-up, not a replacement. Return ONLY 2-5 NEW tiles and NEW relationships needed for the follow-up. Never repeat or modify existing tile ids.
Existing tiles: ${JSON.stringify(existingTiles)}
Existing relationships: ${JSON.stringify(relationships)}
` : "";
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.6",
        instructions: visualThinkingInstructions,
        input: `
Return ONLY valid JSON.

The user's thinking prompt is:

"${question}"

${followUpContext}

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

const mosaic = JSON.parse(outputText);

if (!isThinkingMosaic(mosaic)) {
  throw new Error("Invalid model output");
}

return NextResponse.json(mosaic);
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
