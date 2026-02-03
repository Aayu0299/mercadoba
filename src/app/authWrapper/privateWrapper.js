"use client";

import { useEffect } from "react";
import { getCookie } from "cookies-next";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "../utils/Constant";

export default function privateWrapper(Component) {
  return function ProtectedRoute(props) {
    const router = useRouter();
    const isAuthenticated = getCookie("isAuthenticated");

    // useEffect(() => {
    //   if (!isAuthenticated) {
    //     router.replace(ROUTES.LOGIN, { locale: "es" });
    //   }
    // }, [isAuthenticated, router]);

    return isAuthenticated ? <Component {...props} /> : null;
  };
}
