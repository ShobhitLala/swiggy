const KNOWN_CUISINES = [
    'North Indian',
    'South Indian',
    'Pan-Asian',
    'Italian',
    'Continental',
    'Mediterranean',
    'Coastal',
    'Thai',
    'Japanese',
    'Cafe',
];
const CUISINE_ALIASES = [
    [/\b(asian|pan-asian|chinese|dimsum|sushi|noodles|ramen)\b/i, 'Pan-Asian'],
    [/\b(thai)\b/i, 'Thai'],
    [/\b(japanese|sushi|ramen)\b/i, 'Japanese'],
    [/\b(italian|pizza|pasta)\b/i, 'Italian'],
    [/\b(north indian|indian|tandoor|biryani|kabab|kebab|curry)\b/i, 'North Indian'],
    [/\b(south indian|dosa|coastal|kerala|mangalorean)\b/i, 'South Indian'],
    [/\b(coastal|seafood)\b/i, 'Coastal'],
    [/\b(continental|european|steak|grill)\b/i, 'Continental'],
    [/\b(mediterranean|mezze|lebanese|greek|hummus)\b/i, 'Mediterranean'],
    [/\b(cafe|coffee|brewpub|bistro)\b/i, 'Cafe'],
];
export class LlmService {
    apiKey;
    model;
    constructor(apiKey, model = 'gpt-4o-mini') {
        this.apiKey = apiKey;
        this.model = model;
    }
    async parseFreeTextConstraints(text) {
        const trimmed = text.trim();
        if (!trimmed) {
            return {
                cuisines: [],
                availability: [],
                vibeNotes: [],
                source: 'rule-based',
            };
        }
        if (this.apiKey) {
            try {
                const llmParsed = await this.tryOpenAiParse(trimmed);
                if (llmParsed)
                    return llmParsed;
            }
            catch {
                // Fall through cleanly to deterministic rule-based parser
            }
        }
        return this.ruleBasedParse(trimmed);
    }
    ruleBasedParse(text) {
        const result = {
            cuisines: [],
            availability: [],
            vibeNotes: [],
            source: 'rule-based',
        };
        // Extract budget like "under 800", "< 700", "max 900", "rs 650", "₹750"
        const budgetMatch = text.match(/(?:under|below|max|around|upto|up to|budget|rs\.?|inr|₹|<|<=)\s*₹?\s*(\d{3,4})/i) ?? text.match(/₹\s*(\d{3,4})/);
        if (budgetMatch?.[1]) {
            const val = Number(budgetMatch[1]);
            if (val >= 200 && val <= 10000) {
                result.maxBudget = val;
            }
        }
        // Extract dietary preference
        if (/\bjain\b/i.test(text)) {
            result.dietary = 'jain';
        }
        else if (/\bhalal\b/i.test(text)) {
            result.dietary = 'halal';
        }
        else if (/\b(pure veg|veg only|vegetarian|veg)\b/i.test(text) && !/\bnon[-\s]?veg\b/i.test(text)) {
            result.dietary = 'veg';
        }
        else if (/\bnon[-\s]?veg\b/i.test(text)) {
            result.dietary = 'non-veg';
        }
        // Extract cuisines
        const cuisineSet = new Set();
        for (const [pattern, label] of CUISINE_ALIASES) {
            if (pattern.test(text)) {
                cuisineSet.add(label);
            }
        }
        result.cuisines = Array.from(cuisineSet);
        // Extract time slots like "7:30", "8pm", "19:30", "after 8"
        if (/\b(6:30|18:30|6\.30)\b/i.test(text))
            result.availability.push('18:30');
        if (/\b(7|7:00|19:00|7pm)\b/i.test(text))
            result.availability.push('19:00');
        if (/\b(7:30|19:30|7\.30)\b/i.test(text))
            result.availability.push('19:30');
        if (/\b(8|8:00|20:00|8pm|after 8)\b/i.test(text))
            result.availability.push('20:00');
        if (/\b(8:30|20:30|8\.30)\b/i.test(text))
            result.availability.push('20:30');
        if (/\b(9|9:00|21:00|9pm)\b/i.test(text))
            result.availability.push('21:00');
        // Vibe / location notes
        if (/\b(chill|quiet|calm|relaxed|casual)\b/i.test(text)) {
            result.vibeNotes.push('Chill vibe');
        }
        if (/\b(rooftop|outdoor|terrace|open air)\b/i.test(text)) {
            result.vibeNotes.push('Outdoor / terrace');
        }
        if (/\b(campus|metro|near|close|walkable)\b/i.test(text)) {
            result.vibeNotes.push('Easy commute / near hub');
        }
        if (/\b(lively|music|drinks|fun)\b/i.test(text)) {
            result.vibeNotes.push('Lively setting');
        }
        return result;
    }
    async tryOpenAiParse(text) {
        if (!this.apiKey)
            return null;
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${this.apiKey}`,
            },
            body: JSON.stringify({
                model: this.model,
                temperature: 0,
                response_format: { type: 'json_object' },
                messages: [
                    {
                        role: 'system',
                        content: 'Extract dinner preference constraints as JSON with keys: maxBudget (number|null), dietary ("veg"|"non-veg"|"jain"|"halal"|"none"|null), cuisines (string[] from ' +
                            KNOWN_CUISINES.join(', ') +
                            '), availability (string[] from "18:30","19:00","19:30","20:00","20:30","21:00"), vibeNotes (string[]). Never invent values not implied by the text.',
                    },
                    { role: 'user', content: text },
                ],
            }),
        });
        if (!response.ok)
            return null;
        const data = (await response.json());
        const raw = data.choices?.[0]?.message?.content;
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        return {
            maxBudget: typeof parsed.maxBudget === 'number' && parsed.maxBudget > 0
                ? Math.round(parsed.maxBudget)
                : undefined,
            dietary: parsed.dietary &&
                ['veg', 'non-veg', 'jain', 'halal', 'none'].includes(parsed.dietary)
                ? parsed.dietary
                : undefined,
            cuisines: Array.isArray(parsed.cuisines)
                ? parsed.cuisines.filter((c) => KNOWN_CUISINES.includes(c))
                : [],
            availability: Array.isArray(parsed.availability)
                ? parsed.availability.filter((a) => typeof a === 'string')
                : [],
            vibeNotes: Array.isArray(parsed.vibeNotes)
                ? parsed.vibeNotes.filter((v) => typeof v === 'string').slice(0, 4)
                : [],
            source: 'llm',
        };
    }
    /**
     * Generates a strictly grounded 1-2 sentence explanation for why a restaurant fits the squad.
     * Only cites fields returned by MCP or entered by squad members.
     */
    async generateWhyThisFits(summary, restaurant, perPersonEstimate, breakdown) {
        const ruleSentence = this.buildGroundedRuleExplanation(summary, restaurant, perPersonEstimate, breakdown);
        if (!this.apiKey) {
            return { text: ruleSentence, source: 'rule-based' };
        }
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify({
                    model: this.model,
                    temperature: 0.2,
                    messages: [
                        {
                            role: 'system',
                            content: 'Write 1-2 concise, friendly sentences explaining why this restaurant fits the group. STRICT RULE: Cite ONLY the provided numbers and fields (name, area, cuisines, rating, perPersonEstimate, maxPartySize, dietaryStatus, budgetCeiling, budgetSetterName, matchedCuisines). Never mention discounts, offers, or unverified availability.',
                        },
                        {
                            role: 'user',
                            content: JSON.stringify({
                                restaurant: {
                                    name: restaurant.name,
                                    area: restaurant.area,
                                    cuisines: restaurant.cuisines,
                                    rating: restaurant.rating,
                                    perPersonEstimate,
                                    maxPartySize: restaurant.maxPartySize,
                                },
                                group: {
                                    partySize: summary.intendedPartySize,
                                    budgetCeiling: summary.budgetCeiling,
                                    budgetSetterName: summary.budgetSetterName,
                                    matchedCuisines: breakdown.matchedCuisines,
                                    dietaryStatus: breakdown.dietaryStatus,
                                    dietaryNote: breakdown.dietaryNote,
                                },
                            }),
                        },
                    ],
                }),
            });
            if (response.ok) {
                const data = (await response.json());
                const content = data.choices?.[0]?.message?.content?.trim();
                if (content) {
                    return { text: content, source: 'llm' };
                }
            }
        }
        catch {
            // Fallback to rule-based grounded sentence
        }
        return { text: ruleSentence, source: 'rule-based' };
    }
    buildGroundedRuleExplanation(summary, restaurant, perPersonEstimate, breakdown) {
        const parts = [];
        if (summary.budgetCeiling !== null && summary.budgetSetterName) {
            if (breakdown.fitsBudget) {
                parts.push(`Estimated at ₹${perPersonEstimate}/person (from ₹${restaurant.costForTwo} for two), staying within ${summary.budgetSetterName}'s ₹${summary.budgetCeiling} ceiling.`);
            }
            else {
                parts.push(`Estimated at ₹${perPersonEstimate}/person, ₹${perPersonEstimate - summary.budgetCeiling} above ${summary.budgetSetterName}'s ₹${summary.budgetCeiling} ceiling.`);
            }
        }
        else {
            parts.push(`Estimated at ₹${perPersonEstimate}/person in ${restaurant.area} with a ${restaurant.rating}★ rating.`);
        }
        const cuisineText = breakdown.matchedCuisines.length > 0
            ? `Matches squad picks (${breakdown.matchedCuisines.join(', ')})`
            : `Serves ${restaurant.cuisines.slice(0, 2).join(' & ')}`;
        const capacityText = breakdown.fitsPartySize
            ? `and seats up to ${restaurant.maxPartySize} guests`
            : `though max party size is ${restaurant.maxPartySize}`;
        const dietText = breakdown.dietaryStatus === 'unverified'
            ? `— ${breakdown.dietaryNote.toLowerCase()}.`
            : `with ${restaurant.rating}★ rating.`;
        parts.push(`${cuisineText} ${capacityText} ${dietText}`);
        return parts.join(' ');
    }
}
