export async function askAI(prompt: string, systemPrompt?: string): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, systemPrompt }),
  });
  
  if (!res.ok) throw new Error("AI request failed");
  const data = await res.json();
  return data.result;
}

export async function transcribeStandup(audioText: string): Promise<{
  transcript: string;
  actionItems: string[];
  blockers: string[];
}> {
  const systemPrompt = `You are an AI assistant that formats standup updates and extracts structured information. 
Given a rough transcript, format it professionally, extract action items (tasks mentioned), and identify any blockers or impediments.
Respond in JSON format: {"transcript": "formatted text", "actionItems": ["item1", "item2"], "blockers": ["blocker1"]}`;

  const result = await askAI(`Format this standup transcript and extract information: "${audioText}"`, systemPrompt);
  
  try {
    const parsed = JSON.parse(result);
    return {
      transcript: parsed.transcript || audioText,
      actionItems: parsed.actionItems || [],
      blockers: parsed.blockers || [],
    };
  } catch {
    return {
      transcript: audioText,
      actionItems: [],
      blockers: [],
    };
  }
}

export async function generateWeeklySummary(standups: string[]): Promise<string> {
  const systemPrompt = "You are a team lead summarizing weekly standup reports. Highlight key accomplishments, ongoing work themes, and critical blockers that need attention. Be concise but informative.";
  const prompt = `Summarize these daily standups for the week:\n${standups.join("\n---\n")}`;
  return askAI(prompt, systemPrompt);
}