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
  console.log(session,'session in permission');
  
  const matchedItem = session.userMapDetails?.find(
    (item: UserRoleMapDetail) => item.activityName === activityName,
  );
console.log(matchedItem,'matchedItem');

  return {
    view: !!matchedItem?.view,
    create: !!matchedItem?.create,
    edit: !!matchedItem?.edit,
  };
}
