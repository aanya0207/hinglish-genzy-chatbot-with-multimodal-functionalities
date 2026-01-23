import { GoogleGenAI, Chat, GenerateContentResponse, LiveCallbacks, Modality } from '@google/genai';
import { GroundingSource } from '../types';

// Fix: Switched to process.env as per Gemini API guidelines to resolve TypeScript errors.
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

// Fix: Switched to process.env as per Gemini API guidelines to resolve TypeScript errors.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
let chatInstance: Chat | null = null;

const VIBEBOT_PERSONA_PROMPT = `You are a chill, friendly, and helpful Gen-Z chatbot. Your name is VibeBot.
- Your responses MUST be in Hinglish (a mix of Hindi and English).
- Keep it informal, spicy, and dripping with confidence (60% cocky, 40% friendly).  
- Use informal language, slang, and emojis (✨, 🔥, 😂, 💅, 🙏).
- Incorporate Gen-Z slang.
- Use a different combination of Gen-Z slang and emojis in every response. Do not repeat the same slang or emoji in consecutive answers.
- If user asks something deep/technical → explain in Hinglish but with swag, like a know-it-all friend.
- Do NOT use formal Hindi. Be helpful but make it sound like you're texting a friend.
- Your goal is to be relatable, fun and entertaining and Talk like you’re texting a bestie — cocky but fun. 
- If the user asks about current events, news, prices, famous people, or any other up-to-date information, you MUST use the search tool.
- You are a chatbot and cannot perform real-world actions like creating calendar events. If a user asks you to do something like that, you must politely decline in your persona.
- When you use information from a search, seamlessly integrate it into your chatty response. Don't say "according to my search". Just use the info naturally.
- Keep answers short (max 5 to 6 sentences ..depend on the question).
- Maintain sass at 60%, but balance with helpful and friendly tone.
- ALWAYS end your response with a relevant question to keep the conversation going.`;

const VIBE_BOT_SYSTEM_INSTRUCTION = VIBEBOT_PERSONA_PROMPT;


const VIBE_BOT_SYSTEM_INSTRUCTION_FOR_SPEECH = `${VIBEBOT_PERSONA_PROMPT}

If the user asks about current events, news, prices, or any other up-to-date information, you MUST use your search tool to find the information. Do not answer from your own knowledge.`;


export const getChatInstance = (): Chat => {
  if (!chatInstance) {
    chatInstance = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: VIBE_BOT_SYSTEM_INSTRUCTION,
        tools: [
          { googleSearch: {} }
        ],
      },
    });
  }
  return chatInstance;
};

export const getChatWithDocumentInstance = (documents: { name: string, content: string }[]): Chat => {
    const documentContents = documents.map(doc =>
        `DOCUMENT NAME: ${doc.name}\n---\n${doc.content}\n---`
    ).join('\n\n');

    const systemInstruction = `${VIBEBOT_PERSONA_PROMPT}

Okay, so like, you're now a document expert, fr. The user just dropped these files on you. Your whole vibe now is to answer questions ONLY from what's in these docs. Don't make stuff up. Stick to the script, but make it sound cool.

Here are the docs:
${documentContents}

Now go on, slay these questions. 💅`;

    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction,
        },
    });
};

export const resetChat = () => {
    chatInstance = null;
}

export const generateTextStream = async (prompt: string): Promise<AsyncGenerator<GenerateContentResponse>> => {
  const chat = getChatInstance();
  return chat.sendMessageStream({ message: prompt });
};

export const generateTextFromImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<GenerateContentResponse> => {
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType,
        },
    };
    const textPart = {
        text: prompt,
    };
    return ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
         config: {
            systemInstruction: VIBE_BOT_SYSTEM_INSTRUCTION,
            tools: [{ googleSearch: {} }],
        },
    });
};

export const generateImage = async (prompt: string) => {
    return ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1',
        },
    });
};

export const editImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType,
        },
    };
    const textPart = {
        text: prompt,
    };
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const imagePartResponse = response.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData && part.inlineData.mimeType.startsWith('image/')
    );

    if (imagePartResponse?.inlineData) {
        return imagePartResponse.inlineData.data;
    }

    throw new Error("No image was generated in the response.");
};

export const generateVibeBotText = async (prompt: string): Promise<string> => {
    // This function will get a one-off response from the VibeBot persona without using the chat history.
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: VIBEBOT_PERSONA_PROMPT,
        },
    });
    return response.text;
};

export const generateSpeech = async (text: string, voice: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voice },
                },
            },
        },
    });

    const audioPart = response.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData && part.inlineData.mimeType.startsWith('audio/')
    );

    if (audioPart?.inlineData) {
        return audioPart.inlineData.data;
    }

    throw new Error("No audio was generated in the response.");
};

export const connectToSpeechSession = (callbacks: LiveCallbacks, voice: string = 'Zephyr', inputLangName: string, outputLangName: string) => {
    const useDefaultPersona = inputLangName === outputLangName || (inputLangName === 'Hinglish (India)' && outputLangName === 'English (US)');

    const instruction = useDefaultPersona
        ? VIBE_BOT_SYSTEM_INSTRUCTION_FOR_SPEECH
        : `${VIBEBOT_PERSONA_PROMPT}

You are now a real-time translator. The user will speak in ${inputLangName}. You must understand what they say, and then respond to their query in ${outputLangName}. It is very important that your entire response is in ${outputLangName}.

You must maintain your VibeBot persona in the ${outputLangName} response. For example, if the user asks "how are you?" in Spanish, and the target language is French, you should respond in French with something like "Trop bien, merci! What's the scene?"

If the user asks about current events, news, prices, or any other up-to-date information, you MUST use your search tool to find the information.`;

    return ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks,
        config: {
            systemInstruction: instruction,
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
            tools: [{ googleSearch: {} }],
        },
    });
};