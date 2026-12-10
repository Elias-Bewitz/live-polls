/** Shapes returned by poll-api (Spring). Keep in sync with PollDtos.java. */
export interface PollOption {
  id: number;
  text: string;
  votes: number;
}

export interface Poll {
  id: number;
  question: string;
  createdAt: string;
  totalVotes: number;
  options: PollOption[];
}

export interface CreatePollRequest {
  question: string;
  options: string[];
}
