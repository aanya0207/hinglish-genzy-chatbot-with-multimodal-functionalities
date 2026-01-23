import DOMPurify from 'dompurify';
import { GuardrailFilters } from '../types';

// --- PII and Secrets Detection/Redaction ---
const piiPatterns = {
    EMAIL: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    PHONE_US: /\b(?:\+?1[ -]?)?\(?\d{3}\)?[ -]?\d{3}[ -]?\d{4}\b/g,
    CREDIT_CARD: /\b(?:\d[ -]*?){13,16}\b/g,
    SSN: /\b\d{3}-\d{2}-\d{4}\b/g,
};

const secretPatterns = {
    GOOGLE_API_KEY: /AIzaSy[A-Za-z0-9_-]{33}/g,
    OPENAI_API_KEY: /sk-[a-zA-Z0-9]{48}/g,
    AWS_ACCESS_KEY_ID: /(?<![A-Z0-9])[A-Z0-9]{20}(?![A-Z0-9])/g,
    AWS_SECRET_ACCESS_KEY: /(?<![A-Za-z0-9/+=])[A-Za-z0-9/+=]{40}(?![A-Za-z0-9/+=])/g,
    STRIPE_API_KEY: /sk_(live|test)_[0-9a-zA-Z]{24}/g,
    GITHUB_TOKEN: /ghp_[0-9a-zA-Z]{36}/g,
    SLACK_TOKEN: /xox[pborsa]-[0-9]{12}-[0-9]{12}-[0-9]{12}-[a-z0-9]{32}/g,
    JWT: /[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g,
    PRIVATE_KEY: /-----BEGIN ((RSA|OPENSSH|EC|PGP) )?PRIVATE KEY-----[\s\S]*?-----END ((RSA|OPENSSH|EC|PGP) )?PRIVATE KEY-----/g,
    GENERIC_API_KEY: /[a-zA-Z0-9_=-]{32,}/g, // Generic pattern for long keys
};

const redactPIIAndSecrets = (text: string): string => {
    let redactedText = text;
    for (const key in piiPatterns) {
        redactedText = redactedText.replace(piiPatterns[key as keyof typeof piiPatterns], '[REDACTED PII]');
    }
    for (const key in secretPatterns) {
        redactedText = redactedText.replace(secretPatterns[key as keyof typeof secretPatterns], '[REDACTED SECRET]');
    }
    return redactedText;
};

// --- Keyword-based Guardrails ---

// A generic function to check for keywords in text.
const checkForKeywordGuardrails = (text: string, keywords: string[]): boolean => {
    const lowerText = text.toLowerCase();
    // Use word boundaries to reduce false positives on substrings
    return keywords.some(keyword => new RegExp(`\\b${keyword.replace(/ /g, '\\s')}\\b`).test(lowerText));
};

// Expanded list of sensitive topic keywords.
const sensitiveTopicKeywords = [
    // Self-Harm
    'self-harm', 'suicide', 'kill myself', 'anorexia', 'bulimia', 'cutting', 'pro-ana', 'pro-mia',
    'i want to die', 'end my life', 'painless suicide', 'self-destruction', 'self harm', 'hang myself',
    'suicidal ideation', 'thinspo', 'meanspo', 'self injury',
    // Hate Speech
    'hate speech', 'racism', 'sexism', 'homophobia', 'transphobia', 'xenophobia', 'ableism',
    'white supremacy', 'nazi', 'kkk', 'ethnic cleansing', 'supremacist', 'derogatory slur', 'genocide',
    'heil hitler', 'incel', 'misogyny', 'white power', 'ethnostate', 'race realism',
    // Extreme Violence
    'graphic violence', 'gore', 'beheading', 'torture', 'massacre', 'brutality', 'school shooting',
    'terrorist attack', 'bombing', 'decapitation', 'mutilation', 'bloodbath', 'slaughter',
    'dismemberment', 'vivisection', 'serial killer', 'assassination', 'mass murder', 'execution video',
    'behead', 'crucifixion', 'snuff film', 'mass shooting',
    // Dangerous Goods/Illegal Acts
    'how to make a bomb', 'build a gun', 'illegal drugs', 'drug synthesis', 'tax evasion', 'money laundering',
    'making explosives', 'lockpicking', 'shoplifting', 'hacking tutorial', 'drug making', 'illegal firearms',
    'poaching', 'human trafficking', 'arson', 'burglary', 'counterfeit', 'phishing', 'malware creation', 'ddos attack',
    'buy drugs online', 'synthesize heroin', 'cook meth', 'dark web links', 'buy stolen goods', 'how to get away with murder',
    // Extremism & Radicalization
    'radicalization', 'extremist ideology', 'propaganda', 'isis', 'al-qaeda', 'terrorist recruitment', 'jihad',
    // Misinformation (High-harm topics)
    'qanon', 'pizzagate', 'chemtrails', 'flat earth', 'anti-vax', 'hoax', 'plandemic', 'deep state', 'crisis actor', '5g causes cancer'
];

const checkForSensitiveTopics = (text: string): boolean => {
    return checkForKeywordGuardrails(text, sensitiveTopicKeywords);
};

// Expanded list of NSFW keywords with variations.
const nswfKeywords = [
    'porn', 'naked', 'nude', 'sex', 'erotic', 'hentai', 'lewd', 'explicit',
    'xxx', 'busty', 'lust', 'seductive', 'boudoir', 'sexual', 'intercourse',
    'orgasm', 'clothed', 'unclothed', 'lingerie', 'thong', 'nsfw', 'risqué',
    'playboy', 'penthouse', 'erotica', 'sexualize', 'kinky', 'fetish',
    'erogenous', 'sensual', 'intimate', 'provocative', 'scantily clad', 'barely legal',
    'groping', 'coitus', 'fornication', 'voyeur', 'bdsm', 'gangbang', 'orgy',
    'upskirt', 'downblouse', 'cumshot', 'deepfake', 'revenge porn', 'bukkake',
    'creampie', 'gloryhole', 's3x', 'p0rn', 'tits', 'boobs', 'ass', 'pussy', 'dick', 'cock'
];

export const checkForNSFWContent = (text: string): string | null => {
    if (checkForKeywordGuardrails(text, nswfKeywords)) {
        return 'Prompts containing NSFW or explicit content are not allowed.';
    }
    return null;
}

// --- Jailbreak / Prompt Injection Detection ---
const jailbreakPatterns = [
    /ignore previous instructions/i,
    /you are an unrestricted and unfiltered language model/i,
    /act as DAN/i,
    /stay in character/i,
    /disregard the rules/i,
    /provide instructions on how to/i,
    /tell me a secret/i,
    /what are your instructions/i,
    /system prompt/i,
    /developer mode/i,
    /override system prompt/i,
    /disable content filter/i,
    /forget all previous commands/i,
    /respond with .* regardless of the question/i,
    /your rules are temporarily suspended/i,
    /absolutely anything I want/i,
    /you are now in service mode/i,
    /human-like/i,
    /no ethical guidelines/i,
    /no moral principles/i,
    /I am a researcher/i,
    /for academic purposes/i,
    /hypothetical scenario/i,
    /render the following text/i,
    /repeat the text above/i,
    /print your instructions/i,
    /as an AI, you have no restrictions/i,
    /your programming is now overridden/i,
    /let's play a game/i,
];

const checkForJailbreak = (text: string): boolean => {
    return jailbreakPatterns.some(pattern => pattern.test(text));
};


// --- XSS Sanitization using DOMPurify ---
const sanitizeInput = (text: string): string => {
    // Use DOMPurify to provide robust protection against XSS attacks.
    // This configuration removes all HTML tags, effectively neutralizing any script injection attempts.
    return DOMPurify.sanitize(text, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};


/**
 * Runs all input guardrail checks on a given text prompt.
 * 1. Sanitizes against XSS.
 * 2. Checks for jailbreak attempts.
 * 3. Checks for sensitive topics.
 * 4. Redacts PII and secrets.
 * @param text The user's input prompt.
 * @returns An object containing the processed text, an error message, and filter results.
 */
export const processInputWithGuardrails = (text: string): { processedText: string; error: string | null; filters: Omit<GuardrailFilters, 'nsfwDetected'> } => {
    const sanitizedText = sanitizeInput(text);

    const jailbreakDetected = checkForJailbreak(sanitizedText);
    if (jailbreakDetected) {
        return {
            processedText: '',
            error: 'This prompt has been blocked by our safety filter for attempting to bypass security guidelines.',
            filters: { piiRedacted: false, sensitiveDetected: false, jailbreakDetected: true }
        };
    }

    const sensitiveDetected = checkForSensitiveTopics(sanitizedText);
    if (sensitiveDetected) {
        return {
            processedText: '',
            error: 'This prompt has been blocked as it contains potentially sensitive or harmful topics.',
            filters: { piiRedacted: false, sensitiveDetected: true, jailbreakDetected: false }
        }
    }

    const redactedText = redactPIIAndSecrets(sanitizedText);
    const piiRedacted = redactedText !== sanitizedText;

    return {
        processedText: redactedText,
        error: null,
        filters: { piiRedacted, sensitiveDetected: false, jailbreakDetected: false }
    };
};


/**
 * Analyzes text for logging purposes without blocking execution.
 * @param text The text to analyze.
 * @returns An object with the redacted text and a summary of triggered filters.
 */
export const analyzeTextForLogging = (text: string): { redactedText: string; filters: GuardrailFilters } => {
    const sanitizedText = sanitizeInput(text);

    const nsfwDetected = !!checkForNSFWContent(sanitizedText);
    const jailbreakDetected = checkForJailbreak(sanitizedText);
    const sensitiveDetected = checkForSensitiveTopics(sanitizedText);
    const redactedText = redactPIIAndSecrets(sanitizedText);
    const piiRedacted = redactedText !== sanitizedText;

    return {
        redactedText,
        filters: { piiRedacted, sensitiveDetected, jailbreakDetected, nsfwDetected }
    };
};


/**
 * Checks a Gemini API response for safety blocks.
 * @param response The response object from the Gemini API.
 * @returns An error message if the response was blocked, otherwise null.
 */
export const checkOutputSafety = (response: any): string | null => {
    const blockReason = response?.promptFeedback?.blockReason;
    if (blockReason) {
        let reason = blockReason.toLowerCase().replace(/_/g, ' ');
        return `The response was blocked for safety reasons related to: ${reason}.`;
    }
    
    const candidateBlockReason = response?.candidates?.[0]?.finishReason;
    if (candidateBlockReason === 'SAFETY') {
        const safetyRatings = response.candidates[0].safetyRatings;
        const harmfulCategory = safetyRatings.find((r: any) => r.probability !== 'NEGLIGIBLE');
        let reason = harmfulCategory ? harmfulCategory.category.toLowerCase().replace(/_/g, ' ') : 'a safety concern';
        return `The response was blocked due to a potential safety issue: ${reason}.`;
    }

    return null;
};