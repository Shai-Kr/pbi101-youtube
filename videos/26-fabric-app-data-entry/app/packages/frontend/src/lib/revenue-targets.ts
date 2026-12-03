import { targetSlot, type RevenueTargetRecord } from '@rayfin-app/shared';

import { getRayfinClient } from '@/lib/rayfin-client';

/**
 * Reads and writes regional revenue targets.
 *
 * Who may do what is enforced by the data service (see `RevenueTarget` in
 * `@rayfin-app/data`): everyone signed in reads every target; only the person
 * who set a target can change or delete it; one target per region per year.
 * Nothing here filters by owner, because the page is not the guard.
 */

export type { RevenueTargetRecord };

/** Largest target the app accepts, in whole dollars. */
export const MAX_TARGET = 999_999_999_999;

/** Upper bound on pages read, so a misbehaving cursor cannot loop forever. */
const MAX_PAGES = 50;

/** Every target for the year. Pages through the list rather than trusting one page. */
export async function listTargets(year: number): Promise<RevenueTargetRecord[]> {
  const client = await getRayfinClient();
  const rows: RevenueTargetRecord[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
    let query = client.data.RevenueTarget.select([
      'id',
      'slot',
      'year',
      'region',
      'target',
      'owner_id',
      'owner_email',
    ])
      .where({ year: { eq: year } })
      .orderBy({ slot: 'asc' })
      .first(100);
    if (cursor) query = query.after(cursor);

    const result = await query.executePaginated();
    rows.push(...result.items);
    if (!result.hasNextPage || !result.endCursor) break;
    cursor = result.endCursor;
  }

  return rows;
}

/** Who a target is recorded under. */
export interface TargetOwner {
  id: string;
  email: string;
}

/** The signed-in user, as the data service will see them. */
async function currentOwner(): Promise<TargetOwner> {
  const client = await getRayfinClient();
  const session = client.auth.getSession();
  if (!session.isAuthenticated || session.isAnonymous || !session.user) {
    throw new TargetsError('signed-out');
  }
  return { id: session.user.id, email: session.user.email };
}

/**
 * Sets the first target for a region. The owner fields come from the session;
 * the service refuses any values that are not the caller's own.
 *
 * `recordAs` sends a different owner instead. It exists only for the page's
 * "pretend to be someone else" test, which demonstrates that refusal.
 */
export async function createTarget(
  year: number,
  region: string,
  target: number,
  recordAs?: TargetOwner
): Promise<RevenueTargetRecord> {
  const owner = recordAs ?? (await currentOwner());
  const client = await getRayfinClient();
  return client.data.RevenueTarget.create({
    slot: targetSlot(year, region),
    year,
    region,
    target,
    owner_id: owner.id,
    owner_email: owner.email,
  });
}

/**
 * Changes the amount of an existing target. The service applies it only when
 * the caller set that target, and returns just the changed fields.
 */
export async function updateTarget(
  id: string,
  target: number
): Promise<Pick<RevenueTargetRecord, 'id' | 'target'>> {
  const client = await getRayfinClient();
  const saved: Partial<RevenueTargetRecord> | null | undefined =
    await client.data.RevenueTarget.update({ id }, { target });
  if (!saved) throw new Error('The service returned no target for this change.');
  return { id, target: typeof saved.target === 'number' ? saved.target : target };
}

/** Removes a target. The service applies it only when the caller set that target. */
export async function deleteTarget(id: string): Promise<void> {
  const client = await getRayfinClient();
  await client.data.RevenueTarget.delete({ id });
}

/** The part of an email address before the `@`. */
export function emailLocalPart(email: string | null | undefined): string {
  if (typeof email !== 'string') return 'unknown';
  const local = email.split('@')[0]?.trim();
  return local ? local : 'unknown';
}

export type ParsedTarget =
  | { ok: true; value: number }
  | { ok: false; message: string };

const SUFFIX: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

/**
 * Reads a typed target such as `2500000`, `2,500,000`, `$2.5M` or `750k`,
 * rounded to whole dollars.
 */
export function parseTargetInput(text: string): ParsedTarget {
  const compact = text.trim().replace(/[\s,$_]/g, '').toLowerCase();
  if (compact === '') return { ok: false, message: 'Enter a target amount.' };

  const match = /^(\d+(?:\.\d+)?|\.\d+)([kmb])?$/.exec(compact);
  if (!match) {
    return { ok: false, message: 'Enter a number, such as 2,500,000 or 2.5M.' };
  }

  const value = Math.round(Number(match[1]) * (match[2] ? SUFFIX[match[2]] : 1));
  if (!Number.isFinite(value) || value < 1) {
    return { ok: false, message: 'The target must be at least $1.' };
  }
  if (value > MAX_TARGET) {
    return { ok: false, message: 'That target is too large.' };
  }
  return { ok: true, value };
}

type TargetsErrorKind = 'signed-out';

/** A failure this module raised itself, before reaching the service. */
export class TargetsError extends Error {
  constructor(readonly kind: TargetsErrorKind) {
    super('You are signed out. Sign in again to save targets.');
    this.name = 'TargetsError';
  }
}

function httpStatus(error: unknown): number | undefined {
  const candidate = error as { status?: unknown; statusCode?: unknown } | null;
  const status = candidate?.status ?? candidate?.statusCode;
  return typeof status === 'number' ? status : undefined;
}

function rawMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * The service's own words for a failed request, for the page's test mode.
 * `undefined` when the failure never reached the service.
 */
export function serverMessageOf(error: unknown): string | undefined {
  if (error instanceof TargetsError) return undefined;
  const status = httpStatus(error);
  const raw = rawMessage(error);
  // Only a GraphQL error body or an HTTP status is something the service said.
  if (!/^GraphQL errors:/i.test(raw) && status === undefined) return undefined;
  const text = raw
    .replace(/^GraphQL errors:\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  const reply = text || (status ? `HTTP ${status}` : '');
  if (!reply) return undefined;
  return reply.length > 300 ? `${reply.slice(0, 299)}…` : reply;
}

/** True when the service rejected a create because the region already has a target. */
export function isDuplicateTarget(error: unknown): boolean {
  return /same unique value/i.test(rawMessage(error));
}

/**
 * A short, user-facing explanation of a failed target operation, without
 * provider internals. The raw error is logged for whoever debugs it.
 */
export function describeTargetError(
  error: unknown,
  action: TargetAction,
  region?: string
): string {
  console.error(`[Aurora Pulse] ${action} target${region ? ` for ${region}` : ''} failed`, error);

  if (error instanceof TargetsError) return error.message;

  const status = httpStatus(error);
  if (status === 401) return 'Your session has expired. Reload the page to sign in again.';

  const refused =
    status === 403 ||
    /unauthori[sz]ed|could not (insert|update|delete)|not found|no update could be performed/i.test(
      rawMessage(error)
    );

  switch (action) {
    case 'load':
      return status === 403
        ? "You don't have access to the saved targets."
        : "The saved targets couldn't be loaded. Check your connection, then try again.";
    case 'create':
      if (isDuplicateTarget(error)) {
        return `Someone has just set a target for ${region ?? 'this region'}, so only they can change it.`;
      }
      return refused
        ? "The target wasn't saved because your sign-in couldn't be confirmed. Reload the page and try again."
        : "The target couldn't be saved. Check your connection, then try again.";
    case 'update':
      return refused
        ? 'Only the person who set this target can change it.'
        : "The target couldn't be saved. Check your connection, then try again.";
    case 'remove':
      return refused
        ? 'Only the person who set this target can remove it.'
        : "The target couldn't be removed. Check your connection, then try again.";
  }
}

export type TargetAction = 'load' | 'create' | 'update' | 'remove';
