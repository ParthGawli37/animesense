export function clamp(val, min, max) {
  if (val < min) return min;
  if (val > max) return max;
  return val;
}
export function cosineSimilarity(v1, v2) {
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;
  for (const key in v1) {
    const val1 = v1[key] || 0;
    mag1 += val1 * val1;
    if (key in v2) {
      dotProduct += val1 * (v2[key] || 0);
    }
  }
  for (const key in v2) {
    const val2 = v2[key] || 0;
    mag2 += val2 * val2;
  }
  if (mag1 === 0 || mag2 === 0) return 0;
  const similarity = dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
  return clamp(similarity, 0, 1);
}
export function jaccardSimilarity(setA, setB) {
  const sA = Array.isArray(setA) ? new Set(setA.map(x => x.toLowerCase())) : setA;
  const sB = Array.isArray(setB) ? new Set(setB.map(x => x.toLowerCase())) : setB;
  if (sA.size === 0 && sB.size === 0) return 0;
  let intersectionCount = 0;
  for (const item of sA) {
    if (sB.has(item)) {
      intersectionCount++;
    }
  }
  const unionSize = sA.size + sB.size - intersectionCount;
  if (unionSize === 0) return 0;
  return intersectionCount / unionSize;
}
export function normalizeWeights(rawWeights, maxBound = 1.0) {
  const result = {};
  const keys = Object.keys(rawWeights);
  if (keys.length === 0) return result;
  let maxVal = 0;
  for (const k of keys) {
    const absVal = Math.abs(rawWeights[k]);
    if (absVal > maxVal) maxVal = absVal;
  }
  if (maxVal === 0) {
    for (const k of keys) result[k] = 0;
    return result;
  }
  for (const k of keys) {
    result[k] = Number((rawWeights[k] / maxVal * maxBound).toFixed(4));
  }
  return result;
}