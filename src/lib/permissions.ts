import { Server, UserProfile, Member } from "@/store/app-store";

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  roleName?: string;
}

/**
 * Checks if the current user has permission to sync external integrations
 * (GitHub issues, Notion database sync) to the server's Kanban board.
 */
export function canUserSyncIntegrations(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  // Personal workspace boards have no role restrictions
  if (!server) return { allowed: true };
  if (!user) return { allowed: false, reason: "You must be signed in to sync external services." };

  // 1. Server Owner or Creator always has full rights
  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id ||
    (server as any).creatorId === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  // 2. Must be a member of the server
  const member = server.members?.find((m) => m.id === user.id);
  if (!member) {
    return { allowed: false, reason: "You are not a member of this server." };
  }

  // 3. Server-level Admin, Owner, or Moderator role
  if (member.role === "Admin" || member.role === "Owner" || member.role === "Moderator") {
    if (member.role === "Moderator") {
      const moderatorCount = server.members?.filter(m => m.role === "Moderator").length || 0;
      if (moderatorCount > 10) {
        return { allowed: false, roleName: member.role, reason: "Too many moderators. Maximum 10 users can have sync access to avoid clumping." };
      }
    }
    return { allowed: true, roleName: member.role };
  }

  // 4. Role-based granular permissions
  const role = server.roles?.find((r) => r.id === member.roleId);
  if (role) {
    const perms = role.permissions || {};
    if (perms.ADMINISTRATOR || perms.MANAGE_SERVER || perms.SYNC_INTEGRATIONS) {
      return { allowed: true, roleName: role.name };
    }
    return {
      allowed: false,
      roleName: role.name,
      reason: `Anti-Spam Guard: Your role (@${role.name}) does not have permission to sync integrations on this server. Contact a server admin.`
    };
  }

  // If member has no specific role assigned:
  // If the server has defined roles, unassigned members cannot trigger batch syncs to prevent spam
  const hasConfiguredRoles = server.roles && server.roles.length > 0;
  if (hasConfiguredRoles) {
    return {
      allowed: false,
      roleName: "Unassigned Member",
      reason: "Anti-Spam Guard: Only members with assigned sync roles can sync external integrations."
    };
  }

  // Fallback for default servers with no roles created yet: Admins/Owners only
  return {
    allowed: false,
    roleName: "Member",
    reason: "Anti-Spam Guard: Only server administrators can sync external services until sync roles are assigned."
  };
}

/**
 * Checks if the current user can connect/disconnect external integrations
 */
export function canUserManageIntegrations(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  if (!server) return { allowed: true };
  if (!user) return { allowed: false, reason: "You must be signed in." };

  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id ||
    (server as any).creatorId === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  const member = server.members?.find((m) => m.id === user.id);
  if (!member) return { allowed: false, reason: "You are not a member of this server." };
  if (member.role === "Admin" || member.role === "Owner") return { allowed: true, roleName: member.role };

  const role = server.roles?.find((r) => r.id === member.roleId);
  if (role) {
    const perms = role.permissions || {};
    if (perms.ADMINISTRATOR || perms.MANAGE_SERVER || perms.MANAGE_INTEGRATIONS) {
      return { allowed: true, roleName: role.name };
    }
  }

  return {
    allowed: false,
    reason: "Anti-Spam Guard: Only server administrators can connect or disconnect integrations."
  };
}

/**
 * Checks if the user can push commits or create PRs to shared server GitHub repos
 */
export function canUserPushRepos(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  if (!server) return { allowed: true };
  if (!user) return { allowed: false, reason: "You must be signed in." };

  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  const member = server.members?.find((m) => m.id === user.id);
  if (!member) return { allowed: false, reason: "You are not a member of this server." };
  if (member.role === "Admin" || member.role === "Owner") return { allowed: true, roleName: member.role };

  const role = server.roles?.find((r) => r.id === member.roleId);
  if (role) {
    const perms = role.permissions || {};
    if (perms.ADMINISTRATOR || perms.MANAGE_SERVER || perms.PUSH_REPOSITORIES || perms.SYNC_INTEGRATIONS) {
      return { allowed: true, roleName: role.name };
    }
  }

  return {
    allowed: false,
    reason: "Anti-Spam Guard: Your role does not have permission to push code to shared server repositories."
  };
}

/**
 * Checks if the current user has permission to access or view flub settings.
 * Basic users without proper promotion (Owner, Admin, or role with ADMINISTRATOR/MANAGE_SERVER) cannot access flub settings.
 */
export function canUserAccessServerSettings(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  if (!server) return { allowed: false, reason: "No active flub selected." };
  if (!user || !user.id || user.id === "pending") {
    return { allowed: false, reason: "You must be signed in to access flub settings." };
  }

  // 1. Server Owner or Creator always has full rights
  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id ||
    (server as any).creatorId === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  // 2. Member record check
  const member = server.members?.find((m) => m.id === user.id);
  if (member?.role === "Owner") return { allowed: true, roleName: "Owner" };
  if (member?.role === "Admin") return { allowed: true, roleName: "Admin" };

  // 3. Role-based granular permissions check
  if (member?.roleId && server.roles) {
    const role = server.roles.find((r) => r.id === member.roleId);
    if (role) {
      const perms = role.permissions || {};
      if (perms.ADMINISTRATOR || perms.MANAGE_SERVER) {
        return { allowed: true, roleName: role.name };
      }
      return {
        allowed: false,
        roleName: role.name,
        reason: `Promotion required: Your role (@${role.name}) does not have permission to access or edit flub settings.`
      };
    }
  }

  // Basic members without proper promotion cannot edit or access flub settings
  return {
    allowed: false,
    roleName: member?.role || "Member",
    reason: "Promotion required: Basic members cannot access or edit flub settings. Contact a flub admin for promotion."
  };
}

/**
 * Checks if the current user can modify server overview details (name, banner, icon, description, safety).
 */
export function canUserEditServer(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  return canUserAccessServerSettings(server, user);
}

/**
 * Checks if the current user can create, edit, or delete server roles.
 */
export function canUserManageRoles(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  if (!server || !user || !user.id || user.id === "pending") {
    return { allowed: false, reason: "You must be signed in." };
  }

  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id ||
    (server as any).creatorId === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  const member = server.members?.find((m) => m.id === user.id);
  if (member?.role === "Owner") return { allowed: true, roleName: "Owner" };
  if (member?.role === "Admin") return { allowed: true, roleName: "Admin" };

  if (member?.roleId && server.roles) {
    const role = server.roles.find((r) => r.id === member.roleId);
    if (role) {
      const perms = role.permissions || {};
      if (perms.ADMINISTRATOR || perms.MANAGE_ROLES) {
        return { allowed: true, roleName: role.name };
      }
    }
  }

  return {
    allowed: false,
    reason: "Promotion required: Only server owners or administrators can manage roles."
  };
}

/**
 * Checks if the user can permanently delete the server.
 * Only the server owner is permitted to delete a flub.
 */
export function canUserDeleteServer(
  server: Server | null | undefined,
  user: UserProfile | Member | null | undefined
): PermissionResult {
  if (!server || !user || !user.id || user.id === "pending") {
    return { allowed: false, reason: "You must be signed in." };
  }

  const isOwner =
    (server as any).owner_id === user.id ||
    (server as any).ownerId === user.id ||
    (server as any).creator_id === user.id ||
    (server as any).creatorId === user.id;
  if (isOwner) return { allowed: true, roleName: "Owner" };

  const member = server.members?.find((m) => m.id === user.id);
  if (member?.role === "Owner") return { allowed: true, roleName: "Owner" };

  return {
    allowed: false,
    reason: "Only the flub owner can delete this flub."
  };
}

