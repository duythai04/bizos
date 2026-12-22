export { AccountLayout } from "./layouts/AccountLayout";

export { AccountNavigation } from "./components/AccountNavigation";

export { AccountProfilePage } from "./pages/AccountProfilePage";

export { AccountSecurityPage } from "./pages/AccountSecurityPage";

export {
  ACCOUNT_NAVIGATION,
  type AccountNavigationItem,
  type AccountNavigationId,
} from "./constants/account-navigation";

export {
  createUserProfileService,
  userProfileService,
} from "./services/user-profile.service";

export { useUserProfile } from "./hooks/useUserProfile";

export type {
  UserProfile,
  UserProfileState,
  ProfileLoadResult,
  ProfileIdentity,
  ProfileError,
} from "./types/user-profile.types";

export {
  accountApi,
  createAccountApi,
  changePasswordApi,
  createChangePasswordApi,
  ACCOUNT_ENDPOINTS,
} from "./api";

export {
  updateProfileSchema,
  updateProfileRequestSchema,
  type UpdateProfileFormInput,
  type UpdateProfileFormValues,
} from "./schemas/update-profile.schema";

export type {
  UpdateProfileRequest,
  UpdateProfileResponse,
} from "./types/update-profile.types";

export {
  createUpdateProfileService,
  updateProfileService,
  type UpdateProfileDependencies,
} from "./services/update-profile.service";

export {
  useUpdateProfile,
  type UpdateProfileState,
} from "./hooks/useUpdateProfile";

export { UpdateProfileForm } from "./components/UpdateProfileForm";

export type {
  UpdateProfileResult,
  UpdateProfileError,
  UpdateProfileErrorKind,
  UpdateProfileFieldErrors,
  UpdateProfileOptions,
} from "./types/update-profile.types";

export {
  changePasswordSchema,
  changePasswordRequestSchema,
  type ChangePasswordFormInput,
  type ChangePasswordFormValues,
} from "./schemas/change-password.schema";

export {
  changePasswordResponseSchema,
  parseChangePasswordResponse,
} from "./schemas/change-password-response.schema";

export type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  ChangePasswordOptions,
} from "./types/change-password.types";

export {
  createChangePasswordService,
  changePasswordService,
  type ChangePasswordDependencies,
} from "./services/change-password.service";

export {
  useChangePassword,
  type ChangePasswordState,
} from "./hooks/useChangePassword";

export {
  createChangePasswordError,
  getChangePasswordError,
} from "./utils/change-password-error";

export type {
  ChangePasswordField,
  ChangePasswordFieldErrors,
  ChangePasswordError,
  ChangePasswordErrorKind,
  ChangePasswordResult,
} from "./types/change-password.types";

export { ChangePasswordForm } from "./components/ChangePasswordForm";
export { AccountAvatar } from "./components/AccountAvatar";

export type { AccountAvatarSize } from "./components/AccountAvatar";

export { AccountIdentity } from "./components/AccountIdentity";
export { UserAccountMenu } from "./components/UserAccountMenu";
