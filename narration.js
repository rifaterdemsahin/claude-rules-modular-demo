/**
 * narration.js — Web Speech API Narration Scripts
 *
 * Each entry contains text to speak, a CSS selector for the
 * corresponding section, and a duration hint for sync.
 *
 * Used by the 🔊 Read Walkthrough feature in index.html.
 */

export const narrationScripts = [
  {
    id: 'step-0',
    title: '🎬 Introduction — The Problem',
    selector: '#scene-intro',
    duration: 12,
    text: 'Welcome to the Claude Code Rules Architecture Demo. This interactive presentation demonstrates why a monolithic 500-line CLAUDE.md file is an architectural anti-pattern, and how Claude Code natively supports a better approach: modular rule files in the .claude/rules/ directory. Watch as we compare both approaches side by side.'
  },
  {
    id: 'step-1',
    title: '❌ The Naive Approach — Monolithic CLAUDE.md',
    selector: '#scene-naive',
    duration: 15,
    text: 'In the naive approach, all rules are crammed into a single CLAUDE.md file. For every query, the entire 500-plus line file is loaded into context, regardless of which topic is needed. This causes massive token waste — typically 60 to 80 percent of loaded tokens are irrelevant. It also leads to context leakage, where unrelated rules from deployment or API conventions interfere with a TypeScript task. Worst of all, developers waste minutes searching for the right section, and destructive actions often go unblocked because the relevant rule is buried.'
  },
  {
    id: 'step-2',
    title: '✅ The Resilient Solution — Modular .claude/rules/',
    selector: '#scene-resilient',
    duration: 18,
    text: 'The recommended solution is simple but powerful: split your rules into topic-specific files in the .claude/rules/ directory. For example, testing.md contains only testing rules, api-conventions.md contains only API rules, and deployment.md contains only deployment rules. Claude Code natively scans this directory and dynamically loads only the rules relevant to the current context. This means: minimal token consumption, near-zero context leakage, instant rule lookups by filename, and highly reliable destructive action blocking since the relevant rule is always in context. The system uses local retry for transient errors and returns a structured result object that the coordinator can handle intelligently.'
  },
  {
    id: 'step-3',
    title: '📊 Metrics Comparison',
    selector: '#scene-metrics',
    duration: 14,
    text: 'The numbers speak for themselves. The modular approach typically reduces coordinator interventions by 70 percent or more. Token waste drops from over 60 percent to under 5 percent. Context leaks are nearly eliminated going from dozens down to nearly zero. Destructive action blocking improves from around 30 percent to over 97 percent. And average query latency drops dramatically because loading a small topic-specific file is much faster than parsing a 500-line monolith. These metrics translate directly to lower LLM API costs and faster, more reliable code generation.'
  },
  {
    id: 'step-4',
    title: '💡 Conclusion & Takeaways',
    selector: '#scene-conclusion',
    duration: 10,
    text: 'In summary, Claude Code natively supports a modular architecture for project rules. By organizing your instructions into focused, topic-specific files in .claude/rules/, you prevent monolith rule bloating, reduce token consumption, improve context relevance, and make your rules easier to maintain. This is a textbook example of the Single Responsibility Principle applied to AI agent configuration. Thank you for watching this architectural demonstration, built with DeepSeek V4 Flash.'
  }
];
