import { config } from './config';

export class PollApiUnavailableError extends Error {}

/** Service-to-service REST call: asks poll-api whether a poll exists. */
export async function pollExists(pollId: number): Promise<boolean> {
  let res: Response;
  try {
    res = await fetch(`${config.pollApiUrl}/api/polls/${pollId}`, {
      signal: AbortSignal.timeout(3000),
    });
  } catch (err) {
    throw new PollApiUnavailableError(`poll-api unreachable: ${String(err)}`);
  }
  if (res.status === 404) return false;
  if (!res.ok)
    throw new PollApiUnavailableError(`poll-api responded ${res.status}`);
  return true;
}
