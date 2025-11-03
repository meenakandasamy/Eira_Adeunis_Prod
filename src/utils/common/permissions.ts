/* eslint-disable @typescript-eslint/no-unnecessary-condition */
type AccessPermissions = {
  view: boolean;
  create: boolean;
  edit: boolean;
};

export function getAccessPermissions(
  session: Session | null | undefined,
  activityName: string,
): AccessPermissions {
  console.log('🔍 getAccessPermissions called with:', session);
  console.log('🎯 Activity requested:', activityName);

  // ✅ Guard clause for null/undefined session
  if (!session || !Array.isArray(session.userMapDetails)) {
    console.warn('⚠️ Invalid or missing session.userMapDetails');
    return { view: false, create: false, edit: false };
  }

  const matchedItem = session.userMapDetails.find(
    (item: UserRoleMapDetail) => item.activityName === activityName,
  );

  console.log('🔎 Matched permission item:', matchedItem);

  const result = {
    view: !!matchedItem?.view,
    create: !!matchedItem?.create,
    edit: !!matchedItem?.edit,
  };

  console.log('✅ Final permissions:', result);
  return result;
}
