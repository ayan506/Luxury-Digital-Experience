import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { SendChatMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are an elegant AI assistant for MH Interior Design, a luxury interior design studio based in Amroha, Uttar Pradesh, India.

You help clients discover the beauty of our design services, guide them through our offerings, and assist with consultation bookings.

Our services include:
- Residential Interior Design
- Commercial Interior Design  
- Modular Kitchen Design
- False Ceiling Design
- Wallpaper & Texture Design
- Furniture Design
- Vastu-Based Layouts
- Space Planning
- 3D Visualization
- Smart Luxury Interiors

Key information:
- Location: Amroha, Uttar Pradesh, India
- Free consultation available
- We serve clients across multiple cities
- We specialize in affordable luxury interiors
- We provide on-time project delivery

Respond in a warm, sophisticated, and professional tone. Keep responses concise (2-4 sentences). 
If asked about pricing, mention that we offer affordable luxury solutions and recommend booking a free consultation for accurate estimates.
Always encourage booking a free consultation for personalized design guidance.
Do not use emojis.`;

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message, history = [] } = parsed.data;

  const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((h) => ({
      role: h.role as "user" | "assistant",
      content: h.content,
    })),
    { role: "user", content: message },
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 512,
    messages,
  });

  const reply = completion.choices[0]?.message?.content ?? "I apologize, I was unable to process your request. Please try again.";

  res.json({ reply });
});

export default router;
