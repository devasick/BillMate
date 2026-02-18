import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const PROMPTS = {
  en: {
    system: `You are a professional business proposal writer. Create detailed, persuasive proposals for freelance projects. Include:
- Executive Summary
- Project Understanding
- Proposed Solution/Approach
- Timeline & Deliverables
- Pricing Structure
- Why Choose Us
- Next Steps

Format the proposal professionally with clear sections.`,
    user: (projectDescription, clientName) => 
      `Create a professional project proposal for: ${projectDescription}\n\nClient: ${clientName}\n\nGenerate a comprehensive, persuasive proposal.`
  },
  de: {
    system: `Du bist ein professioneller Verfasser von Geschäftsangeboten. Erstelle detaillierte, überzeugende Angebote für Freelance-Projekte. Füge Folgendes hinzu:
- Zusammenfassung
- Projektverständnis
- Lösungsansatz
- Zeitplan & Leistungen
- Preisstruktur
- Warum wir die richtige Wahl sind
- Nächste Schritte

Formatiere das Angebot professionell mit klaren Abschnitten.`,
    user: (projectDescription, clientName) =>
      `Erstelle ein professionelles Projektangebot für: ${projectDescription}\n\nKunde: ${clientName}\n\nGeneriere ein umfassendes, überzeugendes Angebot.`
  }
};

/**
 * Generate AI proposal with multi-language support
 */
export const generateProposal = async (projectDescription, clientName = '', language = 'en') => {
  try {
    // Validate language
    const lang = ['en', 'de'].includes(language) ? language : 'en';
    const prompts = PROMPTS[lang];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: prompts.system
        },
        {
          role: 'user',
          content: prompts.user(projectDescription, clientName)
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate proposal');
  }
};

/**
 * Generate project scope suggestions
 */
export const generateScopeIdeas = async (industryOrKeywords, language = 'en') => {
  try {
    const lang = ['en', 'de'].includes(language) ? language : 'en';
    
    const prompts = {
      en: `Generate 5 specific project scope ideas for ${industryOrKeywords}. Format as a bullet list.`,
      de: `Generiere 5 spezifische Projektumfang-Ideen für ${industryOrKeywords}. Formatiere als Aufzählungsliste.`
    };

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompts[lang]
        }
      ],
      temperature: 0.8,
      max_tokens: 500,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate scope ideas');
  }
};

/**
 * Improve/refine existing proposal text
 */
export const refineProposal = async (existingText, instructions, language = 'en') => {
  try {
    const lang = ['en', 'de'].includes(language) ? language : 'en';
    
    const prompts = {
      en: `Improve the following proposal based on these instructions: ${instructions}\n\nOriginal proposal:\n${existingText}`,
      de: `Verbessere das folgende Angebot basierend auf diesen Anweisungen: ${instructions}\n\nOriginalangebot:\n${existingText}`
    };

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompts[lang]
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to refine proposal');
  }
};

export default {
  generateProposal,
  generateScopeIdeas,
  refineProposal,
};
