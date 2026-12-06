import { NextRequest, NextResponse } from "next/server";
import { runDeterministicSimulation } from "@/lib/simulationEngine";
import { DEFAULT_WHAT_IF } from "@/lib/presets";
import { DecisionInput, WhatIfModifiers } from "@/types/blindspot";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      input?: DecisionInput;
      whatIf?: WhatIfModifiers;
    };

    if (!body?.input || !body.input.title?.trim() || !Array.isArray(body.input.options) || body.input.options.length < 2) {
      return NextResponse.json(
        { error: "Decision title and at least 2 valid options are required." },
        { status: 400 }
      );
    }

    const whatIf = body.whatIf ?? DEFAULT_WHAT_IF;
    const baseResult = runDeterministicSimulation(body.input, whatIf);

    // Optional real AI enrichment ONLY if an external API key is configured in environment
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const prompt = [
          "You are a concise decision-intelligence analyst. Given this decision and options, return ONLY valid JSON with key `extraBlindspots` (array of up to 2 objects with keys: question, explanation, mitigationIdea, severity one of critical|moderate|watch, category one of hidden_cost|unconsidered_risk|dependency|uncertain_assumption|alternative_solution|long_term_consequence).",
          `Decision: ${body.input.title}`,
          `Context: ${body.input.description}`,
          `Options: ${body.input.options.map((o) => `${o.title}: ${o.summary}`).join(" | ")}`,
        ].join("\n");

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (res.ok) {
          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed.extraBlindspots) && parsed.extraBlindspots.length > 0) {
              const extra = parsed.extraBlindspots.slice(0, 2).map((b: Record<string, string>, idx: number) => ({
                id: `ai-bs-${Date.now()}-${idx}`,
                category: b.category || "uncertain_assumption",
                question: b.question || "Additional AI-probed blindspot",
                explanation: b.explanation || "",
                affectedOptionIds: body.input!.options.map((o) => o.id),
                severity: (b.severity as "critical" | "moderate" | "watch") || "moderate",
                mitigationIdea: b.mitigationIdea || "Validate assumption before committing full resources.",
              }));
              return NextResponse.json({
                ...baseResult,
                blindspots: [...extra, ...baseResult.blindspots],
                engineMode: "ai-augmented",
              });
            }
          }
        }
      } catch {
        // Silently fall back to deterministic engine if API call fails
      }
    }

    return NextResponse.json(baseResult);
  } catch {
    return NextResponse.json({ error: "Invalid simulation request payload." }, { status: 400 });
  }
}
