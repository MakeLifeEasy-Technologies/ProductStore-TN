CREATE UNIQUE INDEX ux_user_roles_single_active_superadmin
  ON user_roles(role_code)
  WHERE role_code = 'superadmin' AND revoked_at IS NULL;
