import axios from "axios";
import { getStoredToken2, setStoredAccessToken } from "./authToken";
import { refreshAccessToken } from "@/api/auth";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_PRODUCTION_APII_URL}/api`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

/** Attach Token on Refresh
 * The interceptor will fire to make sure CRUD can't happen if the
 * token expires after a certain time limit
 */
api.interceptors.request.use((config) => {
  const token = getStoredToken2();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Refresh token after it expires
 * Notice how this function has 2 return statements
 * theres the response, and then theres handling a 401 and refreshing the token
 */
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    console.log(error.response?.status); // we caught the error.
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      //console.log("Request: ", originalRequest.headers);
      originalRequest._retry = true;
      try {
        const { accessToken: newToken } = await refreshAccessToken();
        setStoredAccessToken(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        console.error("Refresh token failed", err);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
