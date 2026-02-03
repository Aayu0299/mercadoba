"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getCookie } from "cookies-next";
import { ROUTES, USER_TYPE } from "../utils/Constant";

export default function publicWrapper(Component) {
  return function PublicRoute(props) {
    const router = useRouter();
    const isAuthenticated = getCookie("isAuthenticated");
    const userCookies = getCookie("userData");
    const userData = userCookies ? JSON.parse(userCookies) : {};
    // useEffect(() => {
    //   if (isAuthenticated) {
    //     if(userData.user_type==USER_TYPE.BUYER){
    //       router.push(ROUTES.HOME);
    //     }else{
    //       router.push(ROUTES.SELLER_NEW_ORDER);
    //     }
    //   }
    // }, [isAuthenticated, router]);

    return !isAuthenticated ? <Component {...props} /> : null;
  };
}
