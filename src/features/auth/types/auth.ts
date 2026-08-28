export type AuthSession = {
  accessToken: string;
  email: string;
  expiresAt: string;
};

export type AuthCredentials = {
  email: string;
  password: string;
};
