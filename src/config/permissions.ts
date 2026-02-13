export const PERMISSIONS = {
  superadmin: { all: true },

  manager: {
    manageTeams: true,
    manageAllUsers: true,
    manageContent: true,
    viewAnalytics: true,
  },

  admin: {
    manageTeamUsers: true,
    manageContent: true,
    viewAnalytics: true,
  },

  editor: {
    manageContent: true,
    viewAnalytics: true,
  },

  user: {
    useApp: true,
  },

  viewer: {
    viewOnly: true,
  },
};

type RoleKey = keyof typeof PERMISSIONS;

export function hasPermission(role: string, permission: string): boolean {
  const rolePerms = PERMISSIONS[role as RoleKey];

  if (!rolePerms) return false;

  // Superadmin shortcut
  if ("all" in rolePerms && rolePerms.all === true) {
    return true;
  }

  return Boolean(
    rolePerms[permission as keyof typeof rolePerms]
  );
}
