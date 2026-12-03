import { Lock, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';

import { EmptyNote, QueryErrorPanel, Skeleton } from '@/components/query-states';
import { useAuth } from '@/hooks/auth.context';
import type { RegionRevenueState } from '@/hooks/use-region-revenue';
import {
  useRevenueTargets,
  type RowActivity,
  type TargetOwner,
} from '@/hooks/use-revenue-targets';
import { formatCount, formatCurrency, formatPercent } from '@/lib/format';
import {
  emailLocalPart,
  parseTargetInput,
  type RevenueTargetRecord,
} from '@/lib/revenue-targets';
import { cn } from '@/lib/utils';
import { PULSE_YEAR } from '@/queries';

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/**
 * The made-up person test mode creates targets for. Not a real account, so the
 * service has no way to accept a target in this name from anyone.
 */
const PRETEND_ID = '00000000-0000-4000-8000-000000000e5e';
const PRETEND_NAME = 'someone.else';

/** Share of the target reached, as text over a thin meter. Full meters turn into the aurora ribbon. */
function Attainment({ ratio }: { ratio: number | null }) {
  if (ratio === null) return <span className="text-muted-foreground">—</span>;
  const reached = ratio >= 1;
  return (
    <div className="flex flex-col gap-100">
      <span className="font-medium tabular-nums text-foreground">{formatPercent(ratio)}</span>
      <div aria-hidden="true" className="relative h-100 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'absolute inset-y-0 left-0 rounded-full',
            reached ? 'aurora-ribbon' : 'bg-brand'
          )}
          style={{ width: `${Math.max(0, Math.min(ratio, 1)) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** What the service said about the row's last write, in test mode or when a rule failed to hold. */
function Outcome({
  activity,
  testMode,
  id,
}: {
  activity: RowActivity;
  testMode: boolean;
  id: string;
}) {
  if (activity.test?.outcome === 'accepted') {
    return (
      <div
        id={id}
        role="alert"
        className="flex items-start gap-200 rounded-xl border border-destructive/40 bg-destructive/5 px-300 py-200 text-200 leading-200 text-foreground"
      >
        <ShieldAlert aria-hidden="true" className="icon-size-200 shrink-0 text-destructive" />
        <span>
          <strong className="font-semibold">The server accepted this.</strong> The rule that only
          the person who set a target can change it did not hold.
        </span>
      </div>
    );
  }

  if (!activity.error) return null;

  if (!testMode) {
    return (
      <p id={id} role="alert" className="text-200 leading-200 text-destructive">
        {activity.error}
      </p>
    );
  }

  const refused = activity.test?.outcome === 'refused';
  return (
    <div
      id={id}
      role="alert"
      className={cn(
        'flex flex-col gap-100 rounded-xl border px-300 py-200 text-[length:var(--text-200)] leading-200',
        refused ? 'border-brand/40 bg-accent text-accent-foreground' : 'border-destructive/40 bg-destructive/5 text-foreground'
      )}
    >
      {refused && (
        <p className="flex items-center gap-100 font-semibold">
          <ShieldCheck aria-hidden="true" className="icon-size-200 shrink-0 text-brand-foreground" />
          Refused by the server
        </p>
      )}
      <p>{activity.error}</p>
      <p className="text-muted-foreground">
        Server's reply:{' '}
        {activity.serverMessage ? (
          <q className="font-monospace text-foreground">{activity.serverMessage}</q>
        ) : (
          <span>none (the request did not get a reply)</span>
        )}
      </p>
    </div>
  );
}

interface TargetEditorProps {
  region: string;
  record: RevenueTargetRecord | undefined;
  isMine: boolean;
  /** Who owns this target, when it is someone else's and the page is not in test mode. */
  lockedBy: string | null;
  /** Owner's name for the removal prompt. */
  ownerName: string | null;
  canRemove: boolean;
  testMode: boolean;
  /** A short note on what a save would send in test mode. */
  testHint: string | null;
  /** True until the saved targets are known. */
  unavailable: boolean;
  activity: RowActivity;
  onSave(amount: number): Promise<boolean>;
  onRemove(): Promise<boolean>;
  onDismiss(): void;
}

/** The box to type a target and save it, plus removal for the person who set it. */
function TargetEditor({
  region,
  record,
  isMine,
  lockedBy,
  ownerName,
  canRemove,
  testMode,
  testHint,
  unavailable,
  activity,
  onSave,
  onRemove,
  onDismiss,
}: TargetEditorProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const inputId = useId();
  const lockId = `${inputId}-lock`;
  const hintId = `${inputId}-hint`;
  const messageId = `${inputId}-message`;

  const locked = lockedBy !== null;
  const pending = activity.pending;
  const current = record ? formatCount(record.target) : '';
  const value = locked ? current : (draft ?? current);
  const parsed = parseTargetInput(value);
  const unchanged = record !== undefined && parsed.ok && parsed.value === record.target;
  const canSubmit =
    !unavailable && !locked && !pending && draft !== null && value.trim() !== '' && !unchanged;
  const hasOutcome = Boolean(activity.error || activity.test);
  const describedBy = [
    locked ? lockId : null,
    testHint ? hintId : null,
    invalid ? messageId : null,
    !invalid && hasOutcome ? messageId : null,
  ]
    .filter(Boolean)
    .join(' ');
  const removingOthers = !isMine;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    const result = parseTargetInput(value);
    if (!result.ok) {
      setInvalid(result.message);
      return;
    }
    setInvalid(null);
    if (await onSave(result.value)) setDraft(null);
  }

  async function confirmRemove() {
    setConfirming(false);
    if (await onRemove()) setDraft(null);
  }

  return (
    <div className="flex flex-col gap-200">
      <form onSubmit={submit} className="flex items-center gap-200">
        <label htmlFor={inputId} className="sr-only">
          Target for {region}, in US dollars
        </label>
        <div className="relative min-w-0 flex-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-300 flex items-center text-muted-foreground"
          >
            $
          </span>
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            placeholder={locked ? undefined : 'e.g. 2.5M'}
            disabled={unavailable || locked || pending !== undefined}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy || undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(null);
              onDismiss();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setDraft(null);
                setInvalid(null);
              }
            }}
            className={cn(
              'w-full min-w-0 rounded-xl border border-input bg-background py-200 pr-300 pl-600 text-[length:var(--text-300)] leading-300 tabular-nums text-foreground placeholder:text-muted-foreground',
              'disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive',
              FOCUS_RING
            )}
          />
        </div>
        <button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-400 py-200 text-[length:var(--text-300)] leading-300 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50',
            FOCUS_RING
          )}
        >
          {pending === 'saving' ? 'Saving…' : 'Save'}
        </button>
        {canRemove && (
          <button
            type="button"
            aria-label={`Remove the ${region} target`}
            title="Remove target"
            disabled={unavailable || pending !== undefined || confirming}
            onClick={() => setConfirming(true)}
            className={cn(
              'inline-flex shrink-0 items-center justify-center rounded-full border bg-card p-200 text-muted-foreground transition-colors hover:bg-accent hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50',
              FOCUS_RING
            )}
          >
            <Trash2 aria-hidden="true" className="icon-size-200" />
          </button>
        )}
      </form>

      {confirming && (
        <div
          role="group"
          aria-label={`Confirm removing the ${region} target`}
          className="flex flex-wrap items-center gap-200 rounded-xl border border-destructive/40 bg-destructive/5 px-300 py-200 text-200 leading-200 text-foreground"
        >
          <span className="flex-1">
            {removingOthers ? (
              <>
                Try to remove {ownerName ?? 'their'}'s <strong>{region}</strong> target? The server
                should refuse.
              </>
            ) : (
              <>
                Remove the <strong>{region}</strong> target? This can't be undone.
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className={cn('rounded-full border bg-card px-300 py-100 font-medium hover:bg-accent', FOCUS_RING)}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void confirmRemove()}
            className={cn(
              'rounded-full bg-destructive px-300 py-100 font-medium text-destructive-foreground hover:bg-destructive/90',
              FOCUS_RING
            )}
          >
            {removingOthers ? 'Try to remove' : 'Remove'}
          </button>
        </div>
      )}

      {locked && (
        <p id={lockId} className="flex items-center gap-100 text-200 leading-200 text-muted-foreground">
          <Lock aria-hidden="true" className="icon-size-100 shrink-0" />
          Only {lockedBy} can change this target
        </p>
      )}
      {testHint && (
        <p id={hintId} className="text-200 leading-200 text-muted-foreground">
          {testHint}
        </p>
      )}
      {invalid ? (
        <p id={messageId} role="alert" className="text-200 leading-200 text-destructive">
          {invalid}
        </p>
      ) : (
        <Outcome activity={activity} testMode={testMode} id={messageId} />
      )}
    </div>
  );
}

/** The "pretend to be someone else" switch that sits under the table. */
function TestModeSwitch({ on, onChange }: { on: boolean; onChange(next: boolean): void }) {
  const switchId = useId();
  const descriptionId = `${switchId}-description`;
  return (
    <div
      className={cn(
        'flex flex-col gap-200 rounded-2xl border border-dashed px-400 py-300',
        on && 'border-primary bg-accent'
      )}
    >
      <div className="flex items-center gap-300">
        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={on}
          aria-describedby={descriptionId}
          onClick={() => onChange(!on)}
          className={cn(
            'relative inline-flex h-600 w-1200 shrink-0 items-center rounded-full border transition-colors',
            on ? 'border-primary bg-primary' : 'bg-muted',
            FOCUS_RING
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'inline-block size-500 rounded-full border bg-card transition-transform motion-reduce:transition-none',
              on ? 'translate-x-600' : 'translate-x-100-nudge'
            )}
          />
        </button>
        <label htmlFor={switchId} className="cursor-pointer text-300 leading-300 font-medium text-foreground">
          Test: pretend to be someone else
        </label>
      </div>
      <p id={descriptionId} className="text-200 leading-200 text-muted-foreground">
        {on ? (
          <>
            On. New targets are sent under the name {PRETEND_NAME} (a made-up person), and the box
            and buttons are unlocked on other people's targets. The server still knows it is you,
            so it should refuse all of these; its reply appears under the row. Your own targets
            save as usual.
          </>
        ) : (
          <>
            Turn on to try writes the rule should block, and see the server refuse them.
          </>
        )}
      </p>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-300">
      {[0, 1, 2, 3].map((row) => (
        <Skeleton key={row} className="h-1000 w-full" />
      ))}
    </div>
  );
}

const HEADER_CELL = 'py-300 pr-400 font-semibold';

/**
 * Regional revenue targets for the Pulse year: actual revenue from the model,
 * the saved target, progress, who set it, and a box to set or change it.
 *
 * Everyone signed in sees every target. Only the person who set a target can
 * change or remove it, and the data service enforces that; this card mirrors
 * it so nobody is offered an action the service would refuse — except in test
 * mode, which deliberately offers those actions to show the service refusing.
 */
export function TargetsByRegionCard({ regionRevenue }: { regionRevenue: RegionRevenueState }) {
  const { session } = useAuth();
  const userId = session?.user?.id;
  const userEmail = session?.user?.email;
  const me = useMemo<TargetOwner | null>(
    () => (userId && userEmail ? { id: userId, email: userEmail } : null),
    [userId, userEmail]
  );
  const pretend = useMemo<TargetOwner | null>(() => {
    if (!userEmail) return null;
    const domain = userEmail.split('@')[1] || 'example.com';
    return { id: PRETEND_ID, email: `${PRETEND_NAME}@${domain}` };
  }, [userEmail]);

  const [testMode, setTestMode] = useState(false);
  const targets = useRevenueTargets(PULSE_YEAR, me);
  const { table, regions, failure, refetch } = regionRevenue;
  const targetsReady = targets.load.status === 'ready';
  const withTarget = regions.filter(({ region }) => targets.targetFor(region)).length;

  let body: ReactNode;
  if (failure) {
    body = (
      <QueryErrorPanel
        error={{ title: "Regions couldn't be loaded, so targets can't be shown", hint: failure.hint }}
        onRetry={refetch}
      />
    );
  } else if (!table) {
    body = (
      <>
        <TableSkeleton />
        <span className="sr-only">Loading targets by region…</span>
      </>
    );
  } else if (regions.length === 0) {
    body = <EmptyNote>No regions have {PULSE_YEAR} revenue in the sales model yet.</EmptyNote>;
  } else {
    body = (
      <div className="flex flex-col gap-400">
        {targets.load.status === 'error' && (
          <QueryErrorPanel
            error={{ title: "Couldn't load the saved targets", hint: targets.load.message }}
            onRetry={() => void targets.reload()}
          />
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-3xl border-collapse text-left text-300 leading-300">
            <caption className="sr-only">
              Revenue targets by region for {PULSE_YEAR}, with actual revenue and progress
            </caption>
            <thead>
              <tr className="border-b text-200 leading-200 uppercase tracking-eyebrow text-muted-foreground">
                <th scope="col" className={HEADER_CELL}>Region</th>
                <th scope="col" className={cn(HEADER_CELL, 'text-right')}>Actual</th>
                <th scope="col" className={cn(HEADER_CELL, 'text-right')}>Target</th>
                <th scope="col" className={cn(HEADER_CELL, 'w-1/6')}>% of target</th>
                <th scope="col" className={HEADER_CELL}>Set by</th>
                <th scope="col" className="w-2/5 py-300 font-semibold">Set a target</th>
              </tr>
            </thead>
            <tbody>
              {regions.map(({ region, revenue }) => {
                const record = targets.targetFor(region);
                const isMine = record !== undefined && me !== null && record.owner_id === me.id;
                const isTheirs = record !== undefined && !isMine;
                const owner = record ? emailLocalPart(record.owner_email) : null;
                const ratio = record && record.target > 0 ? revenue / record.target : null;
                const testHint = !testMode
                  ? null
                  : isTheirs
                    ? `Test: you are not ${owner}, so the server should refuse a change or removal.`
                    : !record
                      ? `Test: a new target here is sent as ${PRETEND_NAME}.`
                      : null;
                return (
                  <tr key={region} className="border-b last:border-b-0">
                    <th scope="row" className="py-400 pr-400 font-semibold text-foreground">
                      {region}
                    </th>
                    <td className="py-400 pr-400 text-right tabular-nums">{formatCurrency(revenue)}</td>
                    <td className="py-400 pr-400 text-right tabular-nums">
                      {!targetsReady ? (
                        <Skeleton className="ml-auto h-400 w-1200" />
                      ) : record ? (
                        formatCurrency(record.target)
                      ) : (
                        <span className="text-muted-foreground">Not set</span>
                      )}
                    </td>
                    <td className="py-400 pr-400">
                      <Attainment ratio={ratio} />
                    </td>
                    <td className="py-400 pr-400">
                      {owner ? (
                        <>
                          <span className="font-medium text-foreground">{owner}</span>
                          {isMine && <span className="text-muted-foreground"> (you)</span>}
                        </>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-300">
                      <TargetEditor
                        region={region}
                        record={record}
                        isMine={isMine}
                        lockedBy={isTheirs && !testMode ? owner : null}
                        ownerName={owner}
                        canRemove={isMine || (testMode && isTheirs)}
                        testMode={testMode}
                        testHint={testHint}
                        unavailable={!targetsReady || me === null}
                        activity={targets.activityFor(region)}
                        onSave={(amount) =>
                          targets.save(
                            region,
                            amount,
                            testMode && !record && pretend ? pretend : undefined
                          )
                        }
                        onRemove={() => targets.remove(region)}
                        onDismiss={() => targets.dismiss(region)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <TestModeSwitch on={testMode} onChange={setTestMode} />
      </div>
    );
  }

  const busy = !failure && (!table || targets.load.status === 'loading');

  return (
    <section
      aria-labelledby="targets-by-region-title"
      aria-busy={busy}
      className="flex flex-col rounded-3xl border bg-card text-card-foreground"
    >
      <div className="flex flex-wrap items-end justify-between gap-300 px-600 pt-600 pb-400">
        <div className="flex flex-col gap-100">
          <div className="flex flex-wrap items-center gap-200">
            <h2 id="targets-by-region-title" className="font-heading text-600 leading-600 font-semibold">
              Targets by region
            </h2>
            {testMode && (
              <span className="rounded-full border border-dashed border-primary px-300 py-100 text-200 leading-200 font-medium text-foreground">
                Test mode
              </span>
            )}
          </div>
          <p className="text-300 leading-300 text-muted-foreground">
            {PULSE_YEAR} revenue against targets set here · only the person who set a target can
            change or remove it
          </p>
        </div>
        {table && regions.length > 0 && targetsReady && (
          <p
            aria-live="polite"
            className="rounded-full border bg-secondary px-400 py-200 text-300 leading-300 text-secondary-foreground tabular-nums"
          >
            {withTarget} of {regions.length} regions have a target
          </p>
        )}
      </div>
      <div className="px-600 pb-600">{body}</div>
    </section>
  );
}
