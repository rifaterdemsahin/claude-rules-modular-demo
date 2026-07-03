/**
 * coordinator.js — Orchestrator that executes against a duck-typed interface
 *
 * The coordinator doesn't care if it's running naive or resilient code.
 * Both implementations expose the same `process(query)` async function.
 * This is the Dependency Inversion Principle in action.
 *
 * The coordinator tracks:
 * - How many times it had to intervene (catch exceptions or handle failures)
 * - Total tokens consumed
 * - Total tokens wasted
 * - Number of context leaks
 * - Number of destructive actions blocked
 * - Overall success rate
 */

import { ProcessResult } from './domain.js';

export class CoordinatorStats {
  constructor() {
    this.totalQueries = 0;
    this.coordinatorInterventions = 0;
    this.totalTokensConsumed = 0;
    this.totalTokensWasted = 0;
    this.contextLeaks = 0;
    this.destructiveActionsBlocked = 0;
    this.destructiveActionsAllowed = 0;
    this.successCount = 0;
    this.partialCount = 0;
    this.failureCount = 0;
    this.errors = [];
    this.totalLatency = 0;
  }

  get successRate() {
    return this.totalQueries > 0
      ? (this.successCount / this.totalQueries) * 100
      : 0;
  }

  get avgTokensConsumed() {
    return this.totalQueries > 0
      ? Math.round(this.totalTokensConsumed / this.totalQueries)
      : 0;
  }

  get avgTokensWasted() {
    return this.totalQueries > 0
      ? Math.round(this.totalTokensWasted / this.totalQueries)
      : 0;
  }

  get wasteRatio() {
    return this.totalTokensConsumed > 0
      ? ((this.totalTokensWasted / this.totalTokensConsumed) * 100).toFixed(1)
      : '0.0';
  }

  get avgLatency() {
    return this.totalQueries > 0
      ? Math.round(this.totalLatency / this.totalQueries)
      : 0;
  }
}

/**
 * Run a workload through either implementation
 *
 * @param {import('./domain.js').ContextQuery[]} queries
 * @param {(q: import('./domain.js').ContextQuery) => Promise<ProcessResult>} processFn
 * @param {string} label
 * @returns {Promise<CoordinatorStats>}
 */
export async function runWorkload(queries, processFn, label) {
  const stats = new CoordinatorStats();

  console.log(`\n  🏃 Running ${label}...`);

  for (const query of queries) {
    stats.totalQueries++;
    const startTime = Date.now();

    try {
      const result = await processFn(query);

      stats.totalTokensConsumed += result.tokensConsumed;
      stats.totalTokensWasted += result.tokensWasted;
      stats.totalLatency += Date.now() - startTime;

      if (result.contextLeak) stats.contextLeaks++;
      if (result.destructiveActionBlocked) stats.destructiveActionsBlocked++;
      if (!result.destructiveActionBlocked) stats.destructiveActionsAllowed++;

      // The coordinator must intervene for partial or failure results
      if (result.status === 'failure') {
        stats.failureCount++;
        stats.coordinatorInterventions++;
        stats.errors.push(...result.errors);
      } else if (result.status === 'partial') {
        stats.partialCount++;
        // Coordinator doesn't need to intervene for partial — still useful work done
        stats.successCount++;
      } else {
        stats.successCount++;
      }

    } catch (err) {
      // ⚠️ NAIVE PATH: Raw exceptions force the coordinator to intervene!
      stats.failureCount++;
      stats.coordinatorInterventions++;
      stats.totalLatency += Date.now() - startTime;
      stats.errors.push(err.message);
    }
  }

  return stats;
}
