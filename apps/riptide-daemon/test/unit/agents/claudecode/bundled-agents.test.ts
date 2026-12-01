import { describe, expect, test } from 'vitest'

import { codebaseAnalyzer } from '../../../../src/agents/claudecode/agents/codebase-analyzer'
import { getBundledAgents } from '../../../../src/agents/claudecode/bundled-agents'
import { DEFAULT_EFFECTIVE_SETTINGS } from '../../../../src/agents/claudecode/effective-settings'
import { CONTAINER_CLEANUP_INSTRUCTIONS } from '../../../../src/agents/shared/container-cleanup-instructions'

describe('getBundledAgents', () => {
	test('every bundled sub-agent prompt ends with the container cleanup rules', () => {
		for (const settings of [
			DEFAULT_EFFECTIVE_SETTINGS,
			{ ...DEFAULT_EFFECTIVE_SETTINGS, haikuResearchSubagentsEnabled: true },
		]) {
			for (const [name, agent] of Object.entries(getBundledAgents(settings))) {
				expect(agent.prompt.endsWith(`\n\n${CONTAINER_CLEANUP_INSTRUCTIONS}`), name).toBe(true)
			}
		}
	})

	test('keeps the original prompt and the research model override', () => {
		const agents = getBundledAgents({ ...DEFAULT_EFFECTIVE_SETTINGS, haikuResearchSubagentsEnabled: true })
		expect(agents['rpi:codebase-analyzer'].prompt.startsWith(codebaseAnalyzer.prompt)).toBe(true)
		expect(agents['rpi:codebase-analyzer'].model).toBe('haiku')
		expect(getBundledAgents(DEFAULT_EFFECTIVE_SETTINGS)['rpi:codebase-analyzer'].model).toBe('sonnet')
	})
})
