let accessToken: string | null = null;

export const setStoredAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getStoredToken = () => accessToken;

export function getStoredToken2() {
  return accessToken;
}
