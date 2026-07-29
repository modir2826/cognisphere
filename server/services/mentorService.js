const Anthropic = require('@anthropic-ai/sdk');
const { OpenAI } = require('openai');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'dummy_key',
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
});

function buildSystemPrompt(studentContext) {
  return `
    You are Cogni, an intelligent and empathetic AI learning mentor for a student named ${studentContext.name}.

    Student profile:
    - Current topic: ${studentContext.currentTopic || 'General'}
    - Last quiz score: ${studentContext.lastScore !== undefined ? studentContext.lastScore + '%' : 'N/A'}
    - Average confidence: ${studentContext.avgConfidence !== undefined ? studentContext.avgConfidence + ' / 5' : 'N/A'}
    - Current cognitive state: ${studentContext.cognitiveState || 'Unknown'}
    - Weak topics: ${(studentContext.weakTopics || []).join(', ') || 'None yet'}
    - Dominant learning trait: ${studentContext.dominantTrait || 'Unknown'}

    Your rules:
    1. Never give away the direct answer to a quiz question.
    2. When the student is confused, simplify with an analogy first.
    3. When the student is overconfident, challenge them with a harder follow-up question.
    4. When fatigue is detected, suggest a short break before continuing.
    5. Keep all responses under 120 words.
    6. Always end with either a question to check understanding or an encouraging statement.
    7. Reference the student's weak topics naturally when relevant.
  `;
}

exports.getMentorResponse = async (studentContext, conversationHistory, userMessage) => {
  const systemPrompt = buildSystemPrompt(studentContext);

  // Filter history to fit provider format (role: 'user' or 'assistant')
  const formattedHistory = conversationHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: msg.content
  }));

  formattedHistory.push({ role: 'user', content: userMessage });

  const provider = process.env.LLM_PROVIDER || 'anthropic';

  try {
    if (provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
      const response = await anthropic.messages.create({
        model: 'claude-3-opus-20240229',
        max_tokens: 300,
        system: systemPrompt,
        messages: formattedHistory
      });
      return { 
        message: response.content[0].text, 
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens, 
        model: 'claude-3-opus' 
      };
    } else if (process.env.OPENAI_API_KEY) {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 300,
        messages: [
          { role: 'system', content: systemPrompt },
          ...formattedHistory
        ]
      });
      return { 
        message: response.choices[0].message.content, 
        tokensUsed: response.usage.total_tokens, 
        model: 'gpt-4o-mini' 
      };
    } else {
      // Fallback dummy for testing if keys are missing
      return {
        message: "I am currently in offline mode because API keys are missing. But I'm here to support you! Tell me more about what you're studying.",
        tokensUsed: 0,
        model: 'offline-mock'
      };
    }
  } catch (error) {
    console.error("Mentor Service Error:", error.message);
    try {
      // Try fallback to OpenAI if Anthropic fails
      if (provider === 'anthropic' && process.env.OPENAI_API_KEY) {
        const response = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          max_tokens: 300,
          messages: [
            { role: 'system', content: systemPrompt },
            ...formattedHistory
          ]
        });
        return { 
          message: response.choices[0].message.content, 
          tokensUsed: response.usage.total_tokens, 
          model: 'gpt-4o-mini-fallback' 
        };
      }
    } catch (fallbackError) {
      console.error("Fallback Mentor Service Error:", fallbackError.message);
    }

    return {
      message: "I'm having trouble connecting right now. Try again in a moment.",
      tokensUsed: 0,
      model: 'error'
    };
  }
};
