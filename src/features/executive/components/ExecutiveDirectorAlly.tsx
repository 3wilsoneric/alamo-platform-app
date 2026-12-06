import { useMsal } from '@azure/msal-react';
import { isE2EAuthBypassEnabled } from '../../../app/auth/authConfig';
import { getAccountExecutiveDirectorAccess } from '../../../shared/auth/executiveDirectorAccess';
import { usePlatformOwnerAccess } from '../../../shared/auth/platformOwnerAccess';
import ExecutiveAlly from '../../agent/reports/ExecutiveAlly';
import '../executiveDirectorAlly.css';

/** Presentation scope only: the independent service and source grants authorize every read. */
export default function ExecutiveDirectorAlly() {
  const {accounts, instance} = useMsal();
  const account = instance.getActiveAccount() ?? accounts[0];
  const access = getAccountExecutiveDirectorAccess(account, isE2EAuthBypassEnabled);
  const owner = usePlatformOwnerAccess();
  const facilityId = access.primaryFacilityId ?? (owner ? '337' : null);
  if (!facilityId) return null;
  return <ExecutiveAlly key={`${account?.homeAccountId ?? 'preview'}:${facilityId}`} directorCommunityId={facilityId}/>;
}
