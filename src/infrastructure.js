/**
 * infrastructure.js — Simulated I/O, errors, and external services
 *
 * Provides typed error classes and simulated operations that both
 * naive and resilient implementations interact with.
 */

/* ───────────────────────────────────────────
   Typed Error Classes (Architectural Seams)
   ─────────────────────────────────────────── */

/**
 * Base class for all rule-processing errors.
 * The `recoverable` flag is the key architectural seam.
 */
export class RuleProcessError extends Error {
  /**
   * @param {string} message
   * @param {boolean} recoverable
   * @param {string} code
   */
  constructor(message, recoverable = false, code = 'UNKNOWN') {
    super(message);
    this.name = this.constructor.name;
    this.recoverable = recoverable;
    this.code = code;
  }
}

/** A transient lookup failure — can be retried locally */
export class TransientLookupError extends RuleProcessError {
  constructor(message = 'Temporary rule lookup failure') {
    super(message, true, 'TRANSIENT_LOOKUP');
  }
}

/** Context overload — too many irrelevant tokens loaded */
export class ContextOverflowError extends RuleProcessError {
  constructor(message = 'Context window overflow from irrelevant rules') {
    super(message, true, 'CONTEXT_OVERFLOW');
  }
}

/** Destructive action detected — should never have been allowed */
export class DestructiveActionError extends RuleProcessError {
  constructor(message = 'Destructive tool call was NOT blocked by rules') {
    super(message, false, 'DESTRUCTIVE_ACTION');
  }
}

/** Rule file not found or unparseable */
export class RuleNotFoundError extends RuleProcessError {
  constructor(message = 'Required rule section not found in monolithic file') {
    super(message, false, 'RULE_NOT_FOUND');
  }
}

/** Developer frustration — the human gives up looking for the right rule */
export class DeveloperFrustrationError extends RuleProcessError {
  constructor(message = 'Developer could not find the relevant rule section') {
    super(message, false, 'DEVELOPER_FRUSTRATION');
  }
}

/* ───────────────────────────────────────────
   Simulated Operations
   ─────────────────────────────────────────── */

/**
 * Simulate loading rule content. With monolithic approach, ALL rules
 * are loaded every time. With modular, only the relevant topic is loaded.
 *
 * @param {'monolithic'|'modular'} strategy
 * @param {import('./domain.js').RuleTopic} topic
 * @param {number} requiredTokens
 * @returns {Promise<{content: string, tokensLoaded: number, tokensWasted: number}>}
 */
export async function loadRules(strategy, topic, requiredTokens) {
  // Simulate I/O latency
  await sleep(5 + Math.random() * 10);

  if (strategy === 'monolithic') {
    // Monolithic: load ALL rules (big payload), find the relevant section
    // but also bring in everything else
    const totalTokens = 1200 + Math.floor(Math.random() * 300);
    const wastedTokens = totalTokens - requiredTokens;
    return {
      content: `[All CLAUDE.md rules loaded — ${totalTokens} tokens total. Searching for "${topic}"...]`,
      tokensLoaded: totalTokens,
      tokensWasted: Math.max(0, wastedTokens),
    };
  }

  // Modular: load ONLY the topic-specific rule file
  const loadedTokens = requiredTokens + Math.floor(Math.random() * 20); // minimal overhead
  return {
    content: `[.claude/rules/${topic}.md loaded — ${loadedTokens} tokens. Exactly the rules needed.]`,
    tokensLoaded: loadedTokens,
    tokensWasted: Math.max(0, loadedTokens - requiredTokens),
  };
}

/**
 * Simulate context leakage in the monolithic approach.
 * Unrelated/debug rules leak into the current context.
 */
export function simulateContextLeakProbability(strategy) {
  if (strategy === 'monolithic') {
    // 70% chance of context leakage in monolithic
    return Math.random() < 0.7;
  }
  // <5% chance with modular (negligible)
  return Math.random() < 0.05;
}

/**
 * Simulate destructive action blocking.
 * Monolithic: 30% chance of missing the relevant rule and allowing destructive actions.
 * Modular: 95%+ chance of catching it since the relevant rule is always in context.
 */
export function simulateDestructiveActionBlock(strategy) {
  if (strategy === 'monolithic') {
    return Math.random() < 0.3; // only 30% chance blocked
  }
  return Math.random() < 0.97; // 97% chance blocked
}

/**
 * Simulate a developer trying to find a rule section in the file.
 * Returns the search time in ms.
 */
export async function simulateRuleSearch(strategy) {
  if (strategy === 'monolithic') {
    await sleep(20 + Math.random() * 30); // 20-50ms
    // 40% chance of giving up before finding the right section
    return Math.random() < 0.4 ? 'not_found' : 'found';
  }
  // Modular: instant lookup by filename
  await sleep(1 + Math.random() * 3);
  return 'found';
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
