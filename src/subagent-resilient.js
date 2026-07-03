/**
 * subagent-resilient.js — ✅ The Answer: Modular .claude/rules/ approach
 *
 * This implementation loads ONLY the topic-specific rule file from
 * .claude/rules/{topic}.md. This provides:
 * - Minimal token consumption (only relevant rules in context)
 * - Near-zero context leakage (unrelated rules are never loaded)
 * - Fast lookups (filename-based, no searching)
 * - High destructive action blocking (relevant rules always in context)
 * - Local retry for transient failures, structured escalation for fatal
 *
 * The key architectural insight: instead of throwing raw exceptions,
 * we return a structured ProcessResult with `status`, `errors`, and
 * `attemptLog` — so the coordinator can make smart decisions without
 * catching exceptions.
 */

import { ProcessResult } from './domain.js';
import {
  loadRules,
  simulateContextLeakProbability,
  simulateDestructiveActionBlock,
  simulateRuleSearch,
  TransientLookupError,
  ContextOverflowError,
} from './infrastructure.js';

const MAX_LOCAL_RETRIES = 3;

/**
 * @param {import('./domain.js').ContextQuery} query
 * @returns {Promise<ProcessResult>}
 */
export async function processWithModularRules(query) {
  const attemptLog = [];
  const errors = [];

  // 🎯 Local retry loop — coordinator never sees transient failures
  for (let attempt = 1; attempt <= MAX_LOCAL_RETRIES; attempt++) {
    try {
      // Only load rules relevant to this topic
      const { tokensLoaded, tokensWasted } = await loadRules(
        'modular',
        query.requiredTopic,
        query.requiredTokens
      );

      attemptLog.push({ attempt, action: 'load_rules', tokensLoaded, status: 'ok' });

      // Check for context leakage (virtually zero in modular approach)
      const hasContextLeak = simulateContextLeakProbability('modular');
      if (hasContextLeak) {
        attemptLog.push({ attempt, action: 'context_check', status: 'minor_leak' });
        errors.push('Minor context crossover detected (negligible)');
      }

      // Instant filename-based lookup
      const searchResult = await simulateRuleSearch('modular');
      if (searchResult === 'not_found') {
        // Unlikely with modular, but handle as transient and retry
        throw new TransientLookupError(`Transient lookup failure for ${query.requiredTopic}.md (attempt ${attempt})`);
      }

      attemptLog.push({ attempt, action: 'rule_search', status: 'found' });

      // Check destructive action blocking
      const actionBlocked = simulateDestructiveActionBlock('modular');

      if (!actionBlocked) {
        // Destructive action slipped through — log but return structured result
        errors.push('Destructive action was not blocked (rare edge case)');
      }

      attemptLog.push({ attempt, action: 'security_check', destructiveBlocked: actionBlocked, status: 'ok' });

      const wasteRatio = tokensWasted / tokensLoaded;

      return new ProcessResult({
        status: errors.length === 0 ? 'success' : 'partial',
        queryId: query.id,
        topic: query.requiredTopic,
        tokensConsumed: tokensLoaded,
        tokensWasted,
        errors,
        destructiveActionBlocked: actionBlocked,
        contextLeak: hasContextLeak,
        attemptLog,
      });

    } catch (err) {
      attemptLog.push({ attempt, action: 'error', error: err.message, recoverable: err.recoverable });

      if (err.recoverable && attempt < MAX_LOCAL_RETRIES) {
        // 🔄 Local retry — coordinator is never bothered with this
        errors.push(`Retry ${attempt}/${MAX_LOCAL_RETRIES}: ${err.message}`);
        continue;
      }

      // Fatal or exhausted retries — structured escalation (no raw throw)
      errors.push(err.message);
      return new ProcessResult({
        status: 'failure',
        queryId: query.id,
        topic: query.requiredTopic,
        tokensConsumed: 0,
        tokensWasted: 0,
        errors,
        destructiveActionBlocked: false,
        contextLeak: false,
        attemptLog,
      });
    }
  }

  // Should not reach here, but safety net
  return new ProcessResult({
    status: 'failure',
    queryId: query.id,
    topic: query.requiredTopic,
    tokensConsumed: 0,
    tokensWasted: 0,
    errors: ['Max retries exceeded without resolution'],
    attemptLog,
  });
}
