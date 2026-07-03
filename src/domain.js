/**
 * domain.js — Domain model, data entities, and simulated test corpus
 *
 * Defines the core types for the CLAUDE.md vs .claude/rules/ architectural demo.
 * Models rule files, rule sections, context queries, and the test workload.
 */

/* ───────────────────────────────────────────
   Rule Types & Data Entities
   ─────────────────────────────────────────── */

/**
 * @typedef {'typescript'|'testing'|'api'|'deployment'|'unknown'} RuleTopic
 */

/**
 * Represents a single rule entry within a ruleset
 */
export class RuleEntry {
  /**
   * @param {string} topic
   * @param {string} content
   * @param {number} tokens
   */
  constructor(topic, content, tokens) {
    this.topic = topic;
    this.content = content;
    this.tokens = tokens;
  }
}

/**
 * Represents a rule file — either the monolithic CLAUDE.md or a modular file in .claude/rules/
 */
export class RuleFile {
  /**
   * @param {string} name    — e.g. "CLAUDE.md" or "testing.md"
   * @param {RuleEntry[]} entries
   */
  constructor(name, entries) {
    this.name = name;
    this.entries = entries;
  }

  /** Total token count across all entries */
  get totalTokens() {
    return this.entries.reduce((sum, e) => sum + e.tokens, 0);
  }

  get topicCount() {
    return this.entries.length;
  }
}

/**
 * A context-loaded query that an agent processes
 */
export class ContextQuery {
  /**
   * @param {string} id
   * @param {string} query
   * @param {RuleTopic} requiredTopic
   * @param {number} requiredTokens — how many tokens of rules are actually needed
   */
  constructor(id, query, requiredTopic, requiredTokens) {
    this.id = id;
    this.query = query;
    this.requiredTopic = requiredTopic;
    this.requiredTokens = requiredTokens;
  }
}

/**
 * Structured result returned by both naive and resilient implementations
 */
export class ProcessResult {
  /**
   * @param {'success'|'partial'|'failure'} status
   * @param {string} queryId
   * @param {RuleTopic} topic
   * @param {number} tokensConsumed
   * @param {number} tokensWasted       — tokens loaded but not needed
   * @param {string[]} errors
   * @param {boolean} destructiveActionBlocked — whether a destructive tool call was blocked
   * @param {boolean} contextLeak       — whether unrelated context leaked in
   */
  constructor({
    status = 'success',
    queryId = '',
    topic = 'unknown',
    tokensConsumed = 0,
    tokensWasted = 0,
    errors = [],
    destructiveActionBlocked = false,
    contextLeak = false,
  } = {}) {
    this.status = status;
    this.queryId = queryId;
    this.topic = topic;
    this.tokensConsumed = tokensConsumed;
    this.tokensWasted = tokensWasted;
    this.errors = errors;
    this.destructiveActionBlocked = destructiveActionBlocked;
    this.contextLeak = contextLeak;
  }
}

/* ───────────────────────────────────────────
   Simulated Test Corpus
   ─────────────────────────────────────────── */

/** Create the monolithic CLAUDE.md (500+ lines, all topics mixed) */
export function createMonolithicRuleFile() {
  return new RuleFile('CLAUDE.md', [
    new RuleEntry('typescript', 'Use TypeScript strict mode. Prefer interfaces over types. Use `type` for unions. Avoid `any`.', 180),
    new RuleEntry('testing', 'Write unit tests with Vitest. Use describe/it blocks. Mock external services with vi.mock().', 220),
    new RuleEntry('api', 'Use RESTful conventions. Version endpoints (/v1/...). Return consistent error shapes.', 160),
    new RuleEntry('deployment', 'Deploy via GitHub Actions. Use Docker multi-stage builds. Run migrations before health checks.', 140),
    new RuleEntry('typescript', 'Naming: PascalCase for components/interfaces, camelCase for functions/variables.', 90),
    new RuleEntry('testing', 'Aim for 80%+ coverage. Test edge cases. Never test implementation details.', 110),
    new RuleEntry('api', 'Rate limit at 100 req/min per user. Return 429 with Retry-After header.', 75),
    new RuleEntry('deployment', 'Use kubectl for production rollouts. Canary deploy 10% → 50% → 100%.', 105),
    new RuleEntry('typescript', 'Use branded types for IDs. Avoid stringly-typed APIs.', 65),
    new RuleEntry('testing', 'Integration tests against a test database. Use testcontainers for Postgres.', 130),
    // Additional entries to bloat the file past 500 lines
    ...Array.from({ length: 15 }, (_, i) => new RuleEntry('unknown', `Misc guideline #${i + 1}: Tabs vs spaces — use 2 spaces.`, 50)),
  ]);
}

/** Create modular rule files (one per topic) in .claude/rules/ */
export function createModularRuleFiles() {
  return [
    new RuleFile('.claude/rules/typescript.md', [
      new RuleEntry('typescript', 'Use TypeScript strict mode. Prefer interfaces over types. Use `type` for unions. Avoid `any`.', 180),
      new RuleEntry('typescript', 'Naming: PascalCase for components/interfaces, camelCase for functions/variables.', 90),
      new RuleEntry('typescript', 'Use branded types for IDs. Avoid stringly-typed APIs.', 65),
    ]),
    new RuleFile('.claude/rules/testing.md', [
      new RuleEntry('testing', 'Write unit tests with Vitest. Use describe/it blocks. Mock external services with vi.mock().', 220),
      new RuleEntry('testing', 'Aim for 80%+ coverage. Test edge cases. Never test implementation details.', 110),
      new RuleEntry('testing', 'Integration tests against a test database. Use testcontainers for Postgres.', 130),
    ]),
    new RuleFile('.claude/rules/api-conventions.md', [
      new RuleEntry('api', 'Use RESTful conventions. Version endpoints (/v1/...). Return consistent error shapes.', 160),
      new RuleEntry('api', 'Rate limit at 100 req/min per user. Return 429 with Retry-After header.', 75),
    ]),
    new RuleFile('.claude/rules/deployment.md', [
      new RuleEntry('deployment', 'Deploy via GitHub Actions. Use Docker multi-stage builds. Run migrations before health checks.', 140),
      new RuleEntry('deployment', 'Use kubectl for production rollouts. Canary deploy 10% → 50% → 100%.', 105),
    ]),
  ];
}

/** Generate a simulated workload of context queries */
export function generateWorkload(count = 20) {
  const topics = ['typescript', 'testing', 'api', 'deployment'];
  const queries = [
    'Write a new React component with TypeScript',
    'Add unit tests for the user service',
    'Create a new REST endpoint for user profiles',
    'Set up the CI/CD pipeline for production',
    'Define interfaces for the payment module',
    'Write integration tests for the auth flow',
    'Add rate limiting to the API gateway',
    'Configure Kubernetes deployment for staging',
    'Fix TypeScript strict mode errors in the store',
    'Add snapshot tests for the UI components',
  ];

  return Array.from({ length: count }, (_, i) => {
    const topic = topics[i % topics.length];
    const query = queries[i % queries.length];
    const requiredTokens = Math.floor(Math.random() * 200) + 50;
    return new ContextQuery(
      `Q-${String(i + 1).padStart(3, '0')}`,
      query,
      topic,
      requiredTokens
    );
  });
}
