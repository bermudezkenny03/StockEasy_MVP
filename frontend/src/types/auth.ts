export type AuthResponse = {
  token: string;
  user: UserProfile;
};

export type UserProfile = {
  id: number;
  email: string;
  name?: string | null;
};
