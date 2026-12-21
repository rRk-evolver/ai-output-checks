export interface CheckResult {
  check: string;
  passed: boolean;
  reason: string;
}

// Grounding: every number and capitalised term in the answer must appear in the supplied facts.
export function groundingCheck(answer: string, facts: string[]): CheckResult {
  const corpus = facts.join(' ').toLowerCase();
  const numbers = answer.match(/\b\d+(?:\.\d+)?\b/g) ?? [];
  const terms = answer.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/g) ?? [];
  const unsupported = [...numbers, ...terms].filter(
    (t) => !corpus.includes(t.toLowerCase())
  );
  return {
    check: 'grounding',
    passed: unsupported.length === 0,
    reason: unsupported.length === 0
      ? 'All numbers and named terms appear in the facts'
      : `Not found in facts: ${[...new Set(unsupported)].join(', ')}`,
  };
}

// Format: answer must be valid JSON with the required keys and types.
export function formatCheck(answer: string, requiredKeys: Record<string, string>): CheckResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(answer);
  } catch {
    return { check: 'format', passed: false, reason: 'Answer is not valid JSON' };
  }
  const obj = parsed as Record<string, unknown>;
  const problems: string[] = [];
  for (const [key, type] of Object.entries(requiredKeys)) {
    if (!(key in obj)) problems.push(`missing "${key}"`);
    else if (typeof obj[key] !== type) problems.push(`"${key}" should be ${type}`);
  }
  return {
    check: 'format',
    passed: problems.length === 0,
    reason: problems.length === 0 ? 'Valid JSON with required keys' : problems.join('; '),
  };
}

// Refusal-free answers: flags answers that claim certainty about unknown facts.
export function overconfidenceCheck(answer: string): CheckResult {
  const flagged = /\b(definitely|guaranteed|100% sure|without a doubt)\b/i.test(answer);
  return {
    check: 'overconfidence',
    passed: !flagged,
    reason: flagged ? 'Answer uses absolute-certainty language' : 'No absolute-certainty language found',
  };
}
