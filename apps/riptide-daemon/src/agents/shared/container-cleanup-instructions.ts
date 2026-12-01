import dedent from 'dedent'

/**
 * Docker cleanup rules added to every agent session's system prompt and to every bundled sub-agent.
 *
 * Agents that wrote their own MCP clients ran `docker run -i --rm` once per query and then killed the
 * docker CLI. Without `--init`, the server inside the container runs as PID 1, ignores SIGTERM and keeps
 * running after stdin closes, so hundreds of containers piled up until RAM and swap ran out.
 */
export const CONTAINER_CLEANUP_INSTRUCTIONS = dedent`
	<docker_container_cleanup>
		You must stop every Docker container that you, or a script you wrote, started (\`docker run\`, \`docker compose up\`, an MCP server you launch yourself). Containers left behind keep using memory after you finish; hundreds of them have used up the user's RAM and swap and got their editor and browser killed.

		- Killing the \`docker\` CLI process, or closing the stdin of \`docker run -i\`, does NOT stop the container. Stop it explicitly: \`docker rm -f <name>\` for \`docker run\`, \`docker compose down\` for \`docker compose up\`.
		- Every \`docker run\` you write gets \`--init\` and a unique \`--name\`, and its \`docker rm -f <name>\` runs in a \`finally\` block or a \`trap ... EXIT\`, so the container is removed on errors and timeouts too.
		- Reuse one container for many calls instead of starting one per call. For example, keep one MCP server running for all your queries.
		- Remove each container as soon as you no longer need it. Before your final answer, run \`docker ps\` and confirm that none of yours is still running.
		- Never stop or remove containers you did not start.
		- When you hand a sub-agent a command or script that starts a container, include these rules in its prompt.
	</docker_container_cleanup>
`
