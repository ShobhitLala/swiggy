import type {
  DietaryType,
  GroupSummary,
  ScoreBreakdown,
  ShortlistOption,
  Squad,
} from '../types/domain.js';
import type { RestaurantDetailsResult } from '../gateway/DineoutGateway.js';
import type { LlmService } from './LlmService.js';

export function buildGroupSummary(squad: Squad): GroupSummary {
  const members = squad.members;
  const respondedCount = members.length;
  const nonRespondersCount = Math.max(0, squad.partySize - respondedCount);

  let budgetCeiling: number | null = null;
  let budgetSetterName: string | null = null;

  for (const m of members) {
    if (budgetCeiling === null || m.maxBudget < budgetCeiling) {
      budgetCeiling = m.maxBudget;
      budgetSetterName = m.name;
    }
  }

  const dietMap = new Map<DietaryType, string[]>();
  const cuisineMap = new Map<string, number>();
  const availMap = new Map<string, number>();

  for (const m of members) {
    const existing = dietMap.get(m.dietary) ?? [];
    existing.push(m.name);
    dietMap.set(m.dietary, existing);

    for (const c of m.cuisines) {
      cuisineMap.set(c, (cuisineMap.get(c) ?? 0) + 1);
    }
    for (const slot of m.availability) {
      availMap.set(slot, (availMap.get(slot) ?? 0) + 1);
    }
  }

  const dietaryBreakdown = Array.from(dietMap.entries()).map(
    ([dietary, names]) => ({
      dietary,
      members: names,
    })
  );

  const topCuisines = Array.from(cuisineMap.entries())
    .map(([cuisine, count]) => ({ cuisine, count }))
    .sort((a, b) => b.count - a.count || a.cuisine.localeCompare(b.cuisine));

  const sharedAvailability = Array.from(availMap.entries())
    .map(([slot, count]) => ({ slot, count }))
    .sort((a, b) => b.count - a.count || a.slot.localeCompare(b.slot));

  const dietaryWarning =
    nonRespondersCount > 0
      ? `${nonRespondersCount} ${nonRespondersCount === 1 ? 'member hasn\'t' : 'members haven\'t'} shared dietary needs`
      : null;

  return {
    respondedCount,
    intendedPartySize: squad.partySize,
    nonRespondersCount,
    nonRespondersLabel:
      nonRespondersCount > 0
        ? `${nonRespondersCount} non-responder${nonRespondersCount === 1 ? '' : 's'} assumed flexible`
        : 'All invited members responded',
    dietaryWarning,
    budgetCeiling,
    budgetSetterName,
    dietaryBreakdown,
    topCuisines,
    sharedAvailability,
  };
}

export async function scoreAndRankRestaurants(
  squad: Squad,
  summary: GroupSummary,
  candidates: RestaurantDetailsResult[],
  llmService: LlmService
): Promise<ShortlistOption[]> {
  const requiredDietary = new Set<DietaryType>();
  for (const m of squad.members) {
    if (m.dietary === 'veg' || m.dietary === 'jain' || m.dietary === 'halal') {
      requiredDietary.add(m.dietary);
    }
  }

  const requestedCuisines = summary.topCuisines.map((c) => c.cuisine);

  const scored = await Promise.all(
    candidates.map(async (r) => {
      const perPersonEstimate = Math.round(r.costForTwo / 2);
      const fitsPartySize = r.maxPartySize >= squad.partySize;
      const fitsBudget =
        summary.budgetCeiling === null
          ? true
          : perPersonEstimate <= summary.budgetCeiling;

      // Dietary verification: if MCP doesn't confirm a needed dietary tag, mark "unverified"
      const missingConfirmed = Array.from(requiredDietary).filter(
        (need) => !r.confirmedDietary.includes(need)
      );

      let dietaryStatus: 'confirmed' | 'unverified' = 'confirmed';
      let dietaryNote = 'Confirmed for squad dietary needs';
      if (requiredDietary.size === 0) {
        dietaryNote = 'No special dietary restrictions entered';
      } else if (missingConfirmed.length > 0) {
        dietaryStatus = 'unverified';
        dietaryNote = `${missingConfirmed.map((d) => d.toUpperCase()).join(', ')} support unverified in venue data`;
      } else {
        dietaryNote = `${Array.from(requiredDietary).map((d) => d.toUpperCase()).join(', ')} confirmed`;
      }

      // Soft score (0-100): cuisine overlap (40) + budget headroom (30) + rating (30)
      const matchedCuisines = r.cuisines.filter((c) =>
        requestedCuisines.some(
          (req) => req.toLowerCase() === c.toLowerCase()
        )
      );

      let cuisineOverlapScore = 20;
      if (requestedCuisines.length > 0) {
        const totalCuisineVotes = summary.topCuisines.reduce(
          (acc, c) => acc + c.count,
          0
        );
        const matchedVotes = summary.topCuisines
          .filter((c) =>
            r.cuisines.some((rc) => rc.toLowerCase() === c.cuisine.toLowerCase())
          )
          .reduce((acc, c) => acc + c.count, 0);
        cuisineOverlapScore = Math.min(
          40,
          Math.round((matchedVotes / Math.max(totalCuisineVotes, 1)) * 40) +
            (matchedCuisines.length > 0 ? 12 : 0)
        );
        cuisineOverlapScore = Math.min(40, cuisineOverlapScore);
      }

      let budgetHeadroomScore = 22;
      let budgetHeadroomInr: number | null = null;
      if (summary.budgetCeiling !== null) {
        budgetHeadroomInr = summary.budgetCeiling - perPersonEstimate;
        if (budgetHeadroomInr >= 0) {
          budgetHeadroomScore = Math.min(
            30,
            18 + Math.round((budgetHeadroomInr / Math.max(summary.budgetCeiling, 1)) * 24)
          );
        } else {
          budgetHeadroomScore = Math.max(
            0,
            10 - Math.round(Math.abs(budgetHeadroomInr) / 50)
          );
        }
      }

      const ratingScore = Math.max(
        0,
        Math.min(30, Math.round(((r.rating - 3.5) / 1.5) * 30))
      );

      const totalScore = Math.min(
        100,
        cuisineOverlapScore + budgetHeadroomScore + ratingScore
      );

      const breakdown: ScoreBreakdown = {
        cuisineOverlapScore,
        budgetHeadroomScore,
        ratingScore,
        totalScore,
        matchedCuisines,
        budgetHeadroomInr,
        fitsBudget,
        fitsPartySize,
        dietaryStatus,
        dietaryNote,
      };

      const why = await llmService.generateWhyThisFits(
        summary,
        r,
        perPersonEstimate,
        breakdown
      );

      return {
        restaurantId: r.restaurantId,
        name: r.name,
        area: r.area,
        address: r.address,
        cuisines: r.cuisines,
        rating: r.rating,
        ratingCount: r.ratingCount,
        costForTwo: r.costForTwo,
        perPersonEstimate,
        maxPartySize: r.maxPartySize,
        confirmedDietary: r.confirmedDietary,
        amenities: r.amenities,
        isSimulated: r.isSimulated,
        breakdown,
        whyThisFits: why.text,
        explanationSource: why.source,
      } satisfies ShortlistOption;
    })
  );

  scored.sort((a, b) => {
    if (a.breakdown.fitsPartySize !== b.breakdown.fitsPartySize) {
      return a.breakdown.fitsPartySize ? -1 : 1;
    }
    if (a.breakdown.fitsBudget !== b.breakdown.fitsBudget) {
      return a.breakdown.fitsBudget ? -1 : 1;
    }
    if (a.breakdown.dietaryStatus !== b.breakdown.dietaryStatus) {
      return a.breakdown.dietaryStatus === 'confirmed' ? -1 : 1;
    }
    return b.breakdown.totalScore - a.breakdown.totalScore;
  });

  // Return 3-5 options
  return scored.slice(0, 5);
}
