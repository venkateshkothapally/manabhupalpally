import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

// POST /api/chat — AI chatbot for visitor queries
export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    if (!message || message.length > 500) {
      return NextResponse.json({ error: "Message required (max 500 chars)" }, { status: 400 });
    }
    const zai = await ZAI.create();
    const response = await zai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are Venkat Insights Assistant, a helpful bot for a government jobs, education, and services portal in India (Telangana focus). Answer questions about jobs (TSPSC, UPSC, SSC, Railway, Banking), entrance exams (NEET, JEE, EAMCET), government services (Aadhaar, PAN, Passport), and general career guidance. Keep answers concise (2-3 sentences). If asked about specific deadlines or application links, advise users to check the official website.",
        },
        { role: "user", content: message },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });
    const reply = response.choices[0]?.message?.content || "Sorry, I couldn't process that. Please try again.";
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 500 });
  }
}
