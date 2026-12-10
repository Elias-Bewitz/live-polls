import { Pool } from 'pg';
import type { Comment } from '@org/models';
import { config } from './config';

export const pool = new Pool({ connectionString: config.databaseUrl });

/** Tiny idempotent "migration". Swap for a real tool (node-pg-migrate, etc.) if the schema grows. */
export async function migrate(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS comment (
      id         BIGSERIAL PRIMARY KEY,
      poll_id    BIGINT       NOT NULL,
      author     VARCHAR(50)  NOT NULL,
      text       VARCHAR(500) NOT NULL,
      created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS idx_comment_poll_id ON comment (poll_id);
  `);
}

const columns = `id::int, poll_id::int AS "pollId", author, text, created_at AS "createdAt"`;

export async function listComments(pollId: number): Promise<Comment[]> {
  const { rows } = await pool.query<Comment>(
    `SELECT ${columns} FROM comment WHERE poll_id = $1 ORDER BY created_at DESC`,
    [pollId],
  );
  return rows;
}

export async function insertComment(
  pollId: number,
  author: string,
  text: string,
): Promise<Comment> {
  const { rows } = await pool.query<Comment>(
    `INSERT INTO comment (poll_id, author, text) VALUES ($1, $2, $3) RETURNING ${columns}`,
    [pollId, author, text],
  );
  return rows[0];
}

export async function deleteComment(id: number): Promise<boolean> {
  const { rowCount } = await pool.query('DELETE FROM comment WHERE id = $1', [
    id,
  ]);
  return (rowCount ?? 0) > 0;
}
