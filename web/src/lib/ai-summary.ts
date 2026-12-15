import type { LiveCareerMatch } from "@/lib/types";

function buildDeterministicSummary(match: LiveCareerMatch): string {
  const metSkills = match.requirements
    .filter((r) => r.gap_status === "Requirement Met")
    .sort((a, b) => b.weight - a.weight)
    .map((r) => r.skill_name);

  const gapSkills = match.requirements
    .filter((r) => r.gap_status === "Gap Detected")
    .sort((a, b) => b.skill_gap - a.skill_gap);

  const strengthText =
    metSkills.length > 0
      ? `Strong readiness in ${metSkills.slice(0, 2).join(" & ")}`
      : `Developing foundational alignment for ${match.career_name}`;

  if (gapSkills.length === 0) {
    return `${strengthText}; all required skill benchmarks met (${match.computed_match_pct.toFixed(1)}% match) for ${match.career_name}.`.slice(
      0,
      480
    );
  }

  const topGap = gapSkills[0];
  const gapNames = gapSkills
    .slice(0, 2)
    .map((g) => `${g.skill_name} (-${g.skill_gap.toFixed(1)})`)
    .join(", ");

  return `${strengthText}; close priority gap in ${gapNames} (target ${topGap.required_score.toFixed(1)}/10) to maximize ${match.career_name} readiness.`.slice(
    0,
    480
  );
}

export async function generateCareerSummary(
  studentName: string,
  cgpa: number,
  match: LiveCareerMatch
): Promise<string> {
  const fallback = buildDeterministicSummary(match);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return fallback;

  const skillLines = match.requirements
    .map(
      (r) =>
        `- ${r.skill_name}: current ${r.current_score.toFixed(1)}/10 vs required ${r.required_score.toFixed(1)}/10 (weight ${r.weight})`
    )
    .join("\n");

  const prompt = `Write a concise, constructive 1-2 sentence career prediction summary (under 420 characters, no markdown) for ${studentName} (CGPA ${cgpa.toFixed(2)}) targeting "${match.career_name}" (${match.computed_match_pct.toFixed(2)}% match).\nSkill breakdown:\n${skillLines}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 160, temperature: 0.4 },
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
      ?.replace(/\s+/g, " ")
      .trim();
    if (!text) return fallback;
    return text.slice(0, 480);
  } catch {
    return fallback;
  }
}
