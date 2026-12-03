/**
 * Browser-safe contracts shared by the data registration package and frontend.
 *
 * Keep each record shape aligned with its decorated runtime entity in
 * `@rayfin-app/data`. This package must stay isomorphic, so do not import the
 * decorated classes here.
 */

/** A revenue target for one region in one year. Mirrors `RevenueTarget` in `@rayfin-app/data`. */
export interface RevenueTargetRecord {
  id: string;
  /** `"<year>|<region>"`, unique: one target per region per year. Build it with {@link targetSlot}. */
  slot: string;
  year: number;
  region: string;
  /** Whole US dollars. */
  target: number;
  owner_id: string;
  owner_email: string;
}

export type UniversalAppSchema = {
  RevenueTarget: RevenueTargetRecord;
};

/** The unique key of a region's target for a year. */
export function targetSlot(year: number, region: string): string {
  return `${year}|${region}`;
}
