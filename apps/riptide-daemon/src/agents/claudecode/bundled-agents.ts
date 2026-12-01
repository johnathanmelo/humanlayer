/**
 * Bundled sub-agents for Claude Code sessions.
 * Agents are passed directly to the SDK's `options.agents` configuration.
 */
import { CONTAINER_CLEANUP_INSTRUCTIONS } from '@/agents/shared/container-cleanup-instructions'

import { codebaseAnalyzer } from './agents/codebase-analyzer'
import { codebaseLocator } from './agents/codebase-locator'
import { codebasePatternFinder } from './agents/codebase-pattern-finder'
import { implementationReviewer } from './agents/implementation-reviewer'
import { implementerAgent } from './agents/implementer-agent'
import { outlineImplementerAgent } from './agents/outline-implementer-agent'
import type { AgentDefinition } from './agents/types'
import { webSearchResearcher } from './agents/web-search-researcher'
import type { EffectiveSettings } from './effective-settings'

export type { AgentDefinition } from './agents/types'

/**
 * Sub-agents do not get the session's system prompt, and every bundled agent has Bash,
 * so each one carries the container cleanup rules in its own prompt.
 */
function withContainerCleanup(agent: AgentDefinition): AgentDefinition {
	return { ...agent, prompt: `${agent.prompt}\n\n${CONTAINER_CLEANUP_INSTRUCTIONS}` }
}

/**
 * Bundled agents keyed by their subagent_type name.
 */
export const bundledAgents = {
	'rpi:codebase-analyzer': withContainerCleanup(codebaseAnalyzer),
	'rpi:codebase-locator': withContainerCleanup(codebaseLocator),
	'rpi:codebase-pattern-finder': withContainerCleanup(codebasePatternFinder),
	'rpi:implementation-reviewer': withContainerCleanup(implementationReviewer),
	'rpi:implementer-agent': withContainerCleanup(implementerAgent),
	'rpi:outline-implementer-agent': withContainerCleanup(outlineImplementerAgent),
	'rpi:web-search-researcher': withContainerCleanup(webSearchResearcher),
}

/**
 * Returns the bundled agents registry with research agent model overridden
 * based on effective user settings. When haikuResearchSubagentsEnabled is true,
 * codebase-analyzer, codebase-locator, and codebase-pattern-finder use 'haiku'
 * instead of 'sonnet'.
 */
export function getBundledAgents(settings: EffectiveSettings) {
	const researchModel = settings.haikuResearchSubagentsEnabled ? 'haiku' : 'sonnet'
	return {
		...bundledAgents,
		'rpi:codebase-analyzer': { ...bundledAgents['rpi:codebase-analyzer'], model: researchModel },
		'rpi:codebase-locator': { ...bundledAgents['rpi:codebase-locator'], model: researchModel },
		'rpi:codebase-pattern-finder': { ...bundledAgents['rpi:codebase-pattern-finder'], model: researchModel },
	}
}
