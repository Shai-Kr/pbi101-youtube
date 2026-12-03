//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { authenticated, decimal, entity, int, text, uuid } from '@microsoft/rayfin-core';

/**
 * A revenue target for one region in one calendar year.
 *
 * Access rules, all enforced by the data service rather than the page:
 *
 * - **Read**: every signed-in user sees every target.
 * - **Create**: allowed only when `owner_id` is the caller's own id and
 *   `owner_email` is the caller's own email, so nobody can create a target in
 *   someone else's name.
 * - **Update / delete**: allowed only on rows whose `owner_id` is the caller.
 *   Update may write `target` and nothing that identifies the row: `slot`,
 *   `year`, `region` and `owner_email` are fixed once created. `owner_id` stays
 *   in the update field list only because the owner policy reads it; the policy
 *   still limits the write to the caller's own rows.
 *
 * `slot` (`"<year>|<region>"`, see `targetSlot` in `@rayfin-app/shared`) carries
 * a database unique constraint, so each region has at most one target per year
 * and the first person to set it owns it. The app keys rows by `slot`.
 *
 * Every `@text` has an explicit `max` (MSSQL otherwise gets `NVARCHAR(MAX)`,
 * which breaks GraphQL schema generation), and text `min` lengths become
 * database CHECK constraints. Numeric `min` / `max` are *not* turned into
 * CHECK constraints by this Rayfin release (verified against the deployed
 * backend), so the page validates the target amount and tolerates odd values.
 */
@entity()
@authenticated('read')
@authenticated('create', {
  policy: (claims, item) =>
    claims.sub.eq(item.owner_id).and(claims.email.eq(item.owner_email)),
})
@authenticated('update', {
  policy: (claims, item) => claims.sub.eq(item.owner_id),
  include: ['target', 'owner_id'],
})
@authenticated('delete', {
  policy: (claims, item) => claims.sub.eq(item.owner_id),
})
export class RevenueTarget {
  @uuid() id!: string;
  @text({ min: 6, max: 120, unique: true }) slot!: string;
  @int({ min: 2000, max: 2100 }) year!: number;
  @text({ min: 1, max: 100 }) region!: string;
  /** Whole US dollars. */
  @decimal({ precision: 15, scale: 0, min: 1, max: 999_999_999_999 }) target!: number;
  /** The creator's user id (the `sub` claim). Can be long on Fabric, hence the generous bound. */
  @text({ max: 450 }) owner_id!: string;
  /** The creator's sign-in email, shown as "who set it". */
  @text({ max: 320 }) owner_email!: string;
}
