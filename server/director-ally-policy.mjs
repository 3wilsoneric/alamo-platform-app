import { getExecutiveDirectorAccess } from '../shared/executive-director-access.mjs';
import { reportSubject } from '@alamo/agent-runtime/shared/executive-report-contracts.mjs';

// Source-owned, aggregate-only access. Neither an email domain nor Platform
// administrator access can enroll a director. Provision from verified app roles.
export const DIRECTOR_ALLY_CAPABILITIES = Object.freeze([
  'analytics-sql', 'data-catalog', 'platform-data', 'measures',
  'incident-summary', 'resident-flow', 'pipeline-summary', 'licensing-search'
]);
export const DIRECTOR_ALLY_SLICES = Object.freeze([
  'community_operating_summary', 'census_daily_by_community',
  'census_monthly_by_community', 'census_weekly_by_community',
  'resident_flow_monthly_by_community', 'resident_flow_weekly_by_community',
  'incident_monthly_by_community_category', 'current_resident_county_by_community',
  'mar_daily_by_community_90d', 'mar_monthly_by_community_medication',
  'resident_episode_history', 'incident_detail_history'
]);

export function directorAllyGrants({subjectId, roles, workloads, expiresAt}) {
  reportSubject(subjectId);
  const access = getExecutiveDirectorAccess(roles);
  // This rollout is one community per director. Ambiguous assignments need review.
  if (access.facilityIds.length !== 1) throw Error('Assign exactly one director community.');
  if (!Number.isFinite(Date.parse(expiresAt))) throw Error('Set the grant expiry.');
  if (!Array.isArray(workloads) || workloads.length !== 2) throw Error('Verify the API and worker identities.');
  const clients = new Set();
  return workloads.map(({clientId, principalId, kind}) => {
    reportSubject(clientId); reportSubject(principalId);
    if (!['api','worker'].includes(kind) || clients.has(kind)) throw Error('Verify each workload once.');
    clients.add(kind);
    return {id:`director-${subjectId}-${kind}`, clientId, principalId, subjectId,
      communityIds:access.facilityIds, capabilities:[...DIRECTOR_ALLY_CAPABILITIES],
      slices:[...DIRECTOR_ALLY_SLICES], detail:false, expiresAt, revoked:false};
  });
}
