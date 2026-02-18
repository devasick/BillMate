import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const openaiService = {
  generateProposal: async (projectDescription) => {
    try {
      const prompt = `You are a professional freelance consultant. Generate a comprehensive and persuasive project proposal based on the following project description:

Project Description:
${projectDescription}

Create a detailed proposal that includes:
1. Executive Summary
2. Project Understanding
3. Proposed Solution/Approach
4. Deliverables
5. Timeline Estimation
6. Why Choose Us (value proposition)

Keep the tone professional, confident, and client-focused. Make it compelling and ready to send.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert freelance consultant who writes winning project proposals.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate proposal');
    }
  }
};

export default openaiService;
