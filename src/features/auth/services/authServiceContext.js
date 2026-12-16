import { createContext, useContext } from "react";

// Holds the auth service implementation injected in App.jsx (mock today, real API later)
export const AuthServiceContext = createContext(null);

export function useAuthService() {
  const service = useContext(AuthServiceContext);
  if (!service) {
    throw new Error("useAuthService must be used inside <AuthServiceContext>.");
  }
  return service;
}
