"use client";

import { useRouter } from "next/navigation";

export const ROUTES = {
  LOGIN: "/",
  CREATE_ACCOUNT: "/create-account",
  DASHBOARD: "/dashboard",
  ADMIN: "/admin",
};

export function useRoutes() {
  const router = useRouter();

  return {
    goToLogin: () => router.push(ROUTES.LOGIN),
    goToCreateAccount: () => router.push(ROUTES.CREATE_ACCOUNT),
    goToDashboard: () => router.push(ROUTES.DASHBOARD),
    goToAdmin: () => router.push(ROUTES.ADMIN),
  };
}