import { GoogleGenAI } from '@google/genai';
import type {
  ChatMessage,
  ExtractedRequirements,
  Product,
  RecommendedProductItem,
} from '../../src/types';
import {
  extractHeuristicRequirements,
  rankProductsForRequirements,
} from '../../src/utils/catalogEngine';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export interface AssistantResponsePayload {
  message: string;
  requirements: ExtractedRequirements;
  recommendations: RecommendedProductItem[];
  followUpSuggestions: string[];
}

export async function runShoppingAssistant(
  userPrompt: string,
  history: Pick<ChatMessage, 'role' | 'text'>[],
  catalog: Product[]
): Promise<AssistantResponsePayload> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new GeminiServiceError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      503
    );
  }

  const tools = [
    {
      type: 'function' as const,
      name: 'searchProductCatalog',
      description:
        'Search the verified Findora AI product catalog by category, maximum budget in INR, priorities, and keywords. Always call this tool before recommending products so prices and specs remain grounded.',
      parameters: {
        type: 'object',
        properties: {
          category: {
            type: 'string',
            description:
              'Optional category: Smartphones, Laptops, Audio, Fashion, Home & Living, Beauty, Sports, Accessories, or empty string for all.',
          },
          maxPriceInr: {
            type: 'number',
            description: 'Optional maximum budget in Indian Rupees (INR). Use 0 if unspecified.',
          },
          priorities: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key user priorities such as camera, battery, programming, travel, comfort, value.',
          },
          keywords: {
            type: 'array',
            items: { type: 'string' },
            description: 'Relevant search keywords extracted from the user prompt.',
          },
        },
        required: ['keywords'],
      },
    },
  ];

  const systemInstruction = `You are Findora AI, a refined, trustworthy personal shopping assistant.
You help users discover the right product from our verified catalog without hype or invented specs.
Rules:
1. Always call searchProductCatalog first with the user's extracted constraints (incorporating any refinements from conversation history).
2. Recommend ONLY products returned by searchProductCatalog. Never invent products, prices, ratings, or specifications.
3. Return valid JSON matching the requested schema with:
   - assistantMessage: 1-2 concise, warm sentences acknowledging the user's requirements and explaining the curated matches.
   - intentSummary: brief phrase describing what the user is looking for.
   - recommendations: 2 to 4 items with exact productId from catalog results, matchScore (60-98), and a sharp 1-sentence reason referencing real specs/tradeoffs.
   - followUpSuggestions: 3-4 short actionable follow-up prompts (e.g. "Find a cheaper alternative", "Compare these products", "Show better battery life", "Which offers the best value?").`;

  const responseSchema = {
    type: 'object',
    properties: {
      assistantMessage: { type: 'string' },
      intentSummary: { type: 'string' },
      recommendations: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            productId: { type: 'string' },
            matchScore: { type: 'number' },
            reason: { type: 'string' },
          },
          required: ['productId', 'matchScore', 'reason'],
        },
      },
      followUpSuggestions: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    required: ['assistantMessage', 'intentSummary', 'recommendations', 'followUpSuggestions'],
  };

  const recentContext = history
    .slice(-4)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
    .join('\n');

  const combinedInput = recentContext
    ? `Recent conversation:\n${recentContext}\n\nCurrent request: ${userPrompt}`
    : userPrompt;

  try {
    const turn1 = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: combinedInput,
      system_instruction: systemInstruction,
      tools,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const functionCalls = (turn1.steps ?? []).filter(
      (step): step is Extract<typeof step, { type: 'function_call' }> =>
        step.type === 'function_call'
    );

    let extractedReq = extractHeuristicRequirements(userPrompt);
    let rankedFallback: RecommendedProductItem[] = [];

    if (functionCalls.length > 0) {
      const resultSteps = functionCalls.map((call) => {
        const args = (call.arguments ?? {}) as {
          category?: string;
          maxPriceInr?: number;
          priorities?: string[];
          keywords?: string[];
        };

        extractedReq = {
          category: args.category && args.category.trim() ? args.category.trim() : extractedReq.category,
          maxPriceInr: args.maxPriceInr && args.maxPriceInr > 0 ? args.maxPriceInr : extractedReq.maxPriceInr,
          minPriceInr: null,
          useCase: args.priorities?.[0] ?? extractedReq.useCase,
          priorities: Array.isArray(args.priorities) && args.priorities.length > 0 ? args.priorities : extractedReq.priorities,
          keywords: Array.isArray(args.keywords) && args.keywords.length > 0 ? args.keywords : extractedReq.keywords,
          intentSummary: userPrompt,
        };

        rankedFallback = rankProductsForRequirements(catalog, extractedReq, 5);
        const toolPayload = rankedFallback.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          brand: item.product.brand,
          category: item.product.category,
          priceInr: item.product.priceInr,
          rating: item.product.rating,
          shortSpec: item.product.shortSpec,
          advantages: item.product.advantages,
          disadvantages: item.product.disadvantages,
          suggestedMatchScore: item.matchScore,
        }));

        return {
          type: 'function_result' as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify({ matches: toolPayload }),
        };
      });

      const turn2 = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: [
          { type: 'user_input', content: [{ type: 'text', text: combinedInput }] },
          ...(turn1.steps ?? []),
          ...resultSteps,
        ],
        system_instruction: systemInstruction,
        tools,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: responseSchema,
        },
        store: false,
      });

      return parseAssistantJson(turn2.output_text, extractedReq, catalog, rankedFallback);
    }

    // If model answered directly without invoking the tool, request structured JSON grounded in pre-ranked catalog
    rankedFallback = rankProductsForRequirements(catalog, extractedReq, 4);
    const groundedTurn = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `User request: "${userPrompt}"\nVerified matching catalog items:\n${JSON.stringify(
        rankedFallback.map((r) => ({
          id: r.product.id,
          name: r.product.name,
          brand: r.product.brand,
          priceInr: r.product.priceInr,
          rating: r.product.rating,
          shortSpec: r.product.shortSpec,
          advantages: r.product.advantages,
          suggestedMatchScore: r.matchScore,
        }))
      )}`,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: responseSchema,
      },
      store: false,
    });

    return parseAssistantJson(groundedTurn.output_text, extractedReq, catalog, rankedFallback);
  } catch (err) {
    if (err instanceof GeminiServiceError) throw err;
    throw normalizeGeminiError(err, 'Gemini API request failed.');
  }
}

function parseAssistantJson(
  rawText: string | undefined,
  requirements: ExtractedRequirements,
  catalog: Product[],
  rankedFallback: RecommendedProductItem[]
): AssistantResponsePayload {
  const parsed = JSON.parse(rawText?.trim() || '{}') as {
    assistantMessage?: string;
    intentSummary?: string;
    recommendations?: Array<{ productId: string; matchScore: number; reason: string }>;
    followUpSuggestions?: string[];
  };

  const catalogById = new Map(catalog.map((p) => [p.id, p]));
  const recs: RecommendedProductItem[] = [];
  for (const item of parsed.recommendations ?? []) {
    const found = catalogById.get(item.productId);
    if (found) {
      recs.push({
        product: found,
        matchScore: Math.max(50, Math.min(99, Math.round(item.matchScore))),
        reason: item.reason,
      });
    }
  }

  return {
    message:
      parsed.assistantMessage ||
      'Here are the strongest verified matches from our catalog for your requirements.',
    requirements: {
      ...requirements,
      intentSummary: parsed.intentSummary || requirements.intentSummary,
    },
    recommendations: recs.length > 0 ? recs : rankedFallback.slice(0, 3),
    followUpSuggestions:
      parsed.followUpSuggestions && parsed.followUpSuggestions.length > 0
        ? parsed.followUpSuggestions.slice(0, 4)
        : [
            'Find a cheaper alternative',
            'Compare these products',
            'Show better battery life',
            'Which one offers the best value?',
          ],
  };
}

export async function generateAiComparisonSummary(items: Product[]): Promise<{
  summary: string;
  bestOverallId: string;
  keyTakeaways: string[];
}> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new GeminiServiceError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      503
    );
  }

  const schema = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      bestOverallId: { type: 'string' },
      keyTakeaways: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    required: ['summary', 'bestOverallId', 'keyTakeaways'],
  };

  const payload = items.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    priceInr: p.priceInr,
    rating: p.rating,
    specs: p.specs,
    advantages: p.advantages,
    disadvantages: p.disadvantages,
  }));

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Compare these verified products and give a clear, decisive buying recommendation:\n${JSON.stringify(
        payload
      )}`,
      system_instruction:
        'You are Findora AI. Compare only the supplied products using exact INR prices and verified specs. Write crisp, objective prose explaining which product fits which buyer priority.',
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as {
      summary?: string;
      bestOverallId?: string;
      keyTakeaways?: string[];
    };

    const validIds = new Set(items.map((i) => i.id));
    return {
      summary: parsed.summary || 'Comparison summary unavailable.',
      bestOverallId:
        parsed.bestOverallId && validIds.has(parsed.bestOverallId)
          ? parsed.bestOverallId
          : items[0].id,
      keyTakeaways: parsed.keyTakeaways ?? [],
    };
  } catch (err) {
    if (err instanceof GeminiServiceError) throw err;
    throw normalizeGeminiError(err, 'Failed to generate AI comparison summary.');
  }
}

function normalizeGeminiError(err: unknown, fallbackMessage: string): GeminiServiceError {
  const raw = err instanceof Error ? err.message : String(err || fallbackMessage);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.toLowerCase().includes('rate limit')) {
    return new GeminiServiceError(
      'Gemini API rate limit or daily free-tier quota exceeded. Wait before retrying or select a billing-enabled key in Settings > Secrets.',
      429
    );
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return new GeminiServiceError(
      'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
      403
    );
  }
  return new GeminiServiceError(raw || fallbackMessage, 502);
}

export class GeminiServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}
