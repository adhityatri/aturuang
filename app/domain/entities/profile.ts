export interface UserProfile {
  id: string;
  full_name?: string | null;
  avatar?: string | null;
  [key: string]: unknown;
}

export interface UpdateProfileInput {
  fullName: string;
  avatar?: string | null;
}
