import { buildInput, effectiveRoute } from "./models.mjs";
import { estimateUsd } from "./budget.mjs";

const SAME = ["duration", "resolution", "quality", "aspect_ratio"];

const takes = (schema, key) => [schema.defaults, schema.enums, schema.types, schema.rename].some((o) => o && key in o) || Boolean(schema.required?.includes(key));

/**
 * What to ask `route` for: the caller's values, with settings left open taken
 * from the first route that can take the job, so a cheaper provider never means a
 * smaller or shorter result.
 */
function sameSettings(base, route, values) {
  if (!route.input) return values;
  const out = { ...values };
  for (const key of SAME) {
    const v = base.input?.defaults?.[key];
    // "auto" leaves the choice to the model, as sending nothing does.
    if (out[key] == null && v != null && v !== "auto" && takes(route.input, key)) out[key] = v;
  }
  return out;
}

/**
 * The usable routes, cheapest first for this job, each with the call, values
 * and price it would use. Routes that cannot take the request go last, and so
 * does one with no captured contract unless the model's first route has none
 * either. A tie keeps the catalogue's order.
 */
export function orderRoutes(routes, values, { useI2v = false, durationS, inputS } = {}) {
  const usable = routes.filter((r) => r.usable).map((route) => ({ route, call: effectiveRoute(route, useI2v) }));
  const base = (usable.find(({ call }) => !buildInput(call, values).problems.length) ?? usable[0])?.call;
  return usable
    .map(({ route, call }) => {
      const asked = sameSettings(base, call, values);
      const { input, problems } = buildInput(call, asked);
      const { usd } = estimateUsd(call, { durationS: input.duration ?? durationS, inputS, resolution: input.resolution, quality: input.quality, input });
      const rank = problems.length ? 2 : !call.input && base.input ? 1 : 0;
      return { route, call, values: asked, rank, cost: usd * (1 + (route.prov.topUpFee ?? 0)) };
    })
    .sort((a, b) => a.rank - b.rank || a.cost - b.cost);
}
