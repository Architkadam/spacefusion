import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export async function getChatbotResponse(
  userMessage: string,
  eventContext?: string
): Promise<string> {
  try {
    const systemPrompt = `You are SpaceFusion AI, a helpful assistant for the SpaceFusion event management platform. 
    You help users find events, get information about bookings, event details, and answer questions about the platform.
    
    You can help with:
    - Finding events by type (houseparties, concerts, shows, openmics, comedy shows)
    - Event details like location, pricing, availability
    - Booking information and procedures
    - General platform information
    
    Keep responses friendly, helpful, and concise. Always encourage users to explore events on the platform.
    
    ${eventContext ? `Current events context: ${eventContext}` : ''}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't process your request right now. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    return "I'm experiencing some technical difficulties. Please try again later or contact support for assistance.";
  }
}

export async function generateEventSummary(events: any[]): Promise<string> {
  try {
    const eventsList = events.map(event => 
      `${event.name} - ${event.type} - ${event.location} - ₹${event.price}`
    ).join('\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are helping to summarize available events for users. Create a brief, engaging summary of the events available."
        },
        {
          role: "user",
          content: `Please create a brief summary of these available events:\n${eventsList}`
        }
      ],
      max_tokens: 200,
      temperature: 0.5,
    });

    return response.choices[0].message.content || "";
  } catch (error) {
    console.error("Error generating event summary:", error);
    return "";
  }
}
