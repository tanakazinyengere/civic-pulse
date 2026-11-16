import { syncOrganisationCategoriesFromServer, syncOrganisationsFromServer } from './organisations';
import { syncApplicationsFromServer } from './programmeApplications';

/**
 * Pull the Turso copies of the cached adapters (organisations, verification
 * history, programme applications) after a real sign-in or session restore.
 * Preview mode never calls this, so device-only data is left untouched.
 */
export const syncRemoteCaches = async () => {
  await Promise.allSettled([
    syncOrganisationsFromServer(),
    syncOrganisationCategoriesFromServer(),
    syncApplicationsFromServer(),
  ]);
};
