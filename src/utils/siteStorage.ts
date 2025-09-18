/**
 * Utility functions for managing site selection persistence across pages
 */

/**
 * Save the selected site to localStorage
 * @param siteName The name of the selected site
 * @param siteId The ID of the selected site
 */
export const saveSelectedSite = (siteName: string, siteId: number): void => {
  localStorage.setItem('selectedSiteName', siteName);
  localStorage.setItem('selectedSiteId', String(siteId));
};

/**
 * Get the selected site name from localStorage
 * @returns The selected site name or empty string if not found
 */
export const getSelectedSiteName = (): string => {
  return localStorage.getItem('selectedSiteName') || '';
};

/**
 * Get the selected site ID from localStorage
 * @returns The selected site ID as a number or null if not found
 */
export const getSelectedSiteId = (): number | null => {
  const siteId = localStorage.getItem('selectedSiteId');
  return siteId ? Number(siteId) : null;
};

/**
 * Clear the selected site from localStorage
 */
export const clearSelectedSite = (): void => {
  localStorage.removeItem('selectedSiteName');
  localStorage.removeItem('selectedSiteId');
};