/* eslint-disable @typescript-eslint/no-unnecessary-condition */
type AccessPermissions = {
  view: boolean;
  create: boolean;
  edit: boolean;
};

export function getAccessPermissions(
  session: Session,
  activityName: string,
): AccessPermissions {
  const matchedItem = session.poMapDetails.userMapDetails?.find(
    (item: UserRoleMapDetail) => item.activityName === activityName,
  );

  return {
    view: !!matchedItem?.view,
    create: !!matchedItem?.create,
    edit: !!matchedItem?.edit,
  };
}
