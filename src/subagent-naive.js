/**
 * subagent-naive.js — ❌ Anti-pattern: Monolithic CLAUDE.md approach
 *
 * This implementation loads the ENTIRE CLAUDE.md file for every query,
 * regardless of which topic is needed. This causes:
 * - Massive token waste (irrelevant rules consume context window)
 * - Context leakage (unrelated rules interfere with the current task)
 * - High developer frustration (searching through 500+ lines)
 * - Poor destructive action blocking (relevant rules may be out of context)
 *
 * Raw exceptions are thrown when something goes wrong, forcing the
 * coordinator to do all the error handling.
 */

import { ProcessResult } from './domain.js';
import {
  loadRules,
  simulateContextLeakProbability,
  simulateDestructiveActionBlock,
  simulateRuleSearch,
  TransientLookupError,
  ContextOverflowError,
  DestructiveActionError,
  RuleNotFoundError,
  DeveloperFrustrationError,
} from './infrastructure.js';

/**
 * @param {import('./domain.js').ContextQuery} query
 * @returns {Promise<ProcessResult>}
 */
export async function processWithMonolithicRules(query) {
  const errors = [];

  try {
    // LOAD EVERYTHING — no filtering by topic
    const { tokensLoaded, tokensWasted } = await loadRules(
      'monolithic',
      query.requiredTopic,
      query.requiredTokens
    );

    // Check for context leakage
    const hasContextLeak = simulateContextLeakProbability('monolithic');
    if (hasContextLeak) {
      errors.push('Context leak: unrelated deployment rules interfered with TypeScript task');
    }

    // Search for the relevant section (slow, often fails)
    const searchResult = await simulateRuleSearch('monolithic');
    if (searchResult === 'not_found') {
      throw new DeveloperFrustrationError(
        `Developer couldn't find "${query.requiredTopic}" rules in 500-line CLAUDE.md`
      );
    }

    // Check if destructive actions would be blocked
    const actionBlocked = simulateDestructiveActionBlock('monolithic');

    if (!actionBlocked) {
      throw new DestructiveActionError(
        `⚠️ DESTRUCTIVE ACTION NOT BLOCKED: Missing "${query.requiredTopic}" rule context allowed dangerous operation!`
      );
    }

    // Token waste threshold — if >60% of loaded tokens are wasted, flag it
    const wasteRatio = tokensWasted / tokensLoaded;
    if (wasteRatio > 0.6) {
      errors.push(`Token waste critical: ${tokensWasted}/${tokensLoaded} tokens (${(wasteRatio * 100).toFixed(0)}%) were irrelevant`);
    }

    return new ProcessResult({
      status: errors.length > 2 ? 'partial' : 'success',
      queryId: query.id,
      topic: query.requiredTopic,
      tokensConsumed: tokensLoaded,
      tokensWasted,
      errors,
      destructiveActionBlocked: actionBlocked,
      contextLeak: hasContextLeak,
    });

  } catch (err) {
    // Naive: just rethrow — coordinator has to deal with everything
    throw err;
  }
}
