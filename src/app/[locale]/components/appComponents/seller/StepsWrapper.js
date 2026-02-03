"use client";

import { useEffect } from "react";
import { useSelector } from "react-redux";
import { usePathname, useRouter } from "@/i18n/routing";
import { COUNT_STATUS, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { useLocale } from "next-intl";

export default function stepsWrapper(Component) {
  return function PublicRoute(props) {
    const router = useRouter();
    const currentLang = useLocale();
    let pathName = usePathname();
    const pathname = `/${currentLang}${pathName}`;
    const userResponse = useSelector((state) => state?.auth?.userInfo);
    const isAuthenticated = userResponse.user_detail?.authtoken;
    const userType = userResponse?.user_detail?.user_type;
    const userData = userResponse?.user_detail;

    const sellerRoutes = [
      `/${currentLang}${ROUTES.SELLER_MY_PRODUCTS}`,
      `/${currentLang}${ROUTES.SELLER_MY_ORDER}`,
      `/${currentLang}${ROUTES.SELLER_ACCOUNT}`,
      `/${currentLang}${ROUTES.SELLER_NEW_ORDER}`,
      `/${currentLang}${ROUTES.SELLER_EMAIL_VERIFY}`,
      `/${currentLang}${ROUTES.SELLER_NUMBER_VERIFY}`,
      `/${currentLang}${ROUTES.SELLER_ADD_PRODUCT}`,
      `/${currentLang}${ROUTES.SELLER_EDIT_PRODUCT}`,
      `/${currentLang}${ROUTES.SELLER_ADD_BUSINESS}`,
      `/${currentLang}${ROUTES.RECENT_DELETE}`,
      `/${currentLang}${ROUTES.SELLER_WALLET}`,
      `/${currentLang}${ROUTES.SELLER_REJECTED_ORDER}`,
      `/${currentLang}${ROUTES.SELLER_PRODUCT_OFFER}`,
      `/${currentLang}${ROUTES.NEW_ORDER_DETAILS}`,
      `/${currentLang}${ROUTES.MY_ORDER_DETAILS}`,
      `/${currentLang}${ROUTES.OFFER_DETAILS}`,
      `/${currentLang}${ROUTES.PRODUCT_DETAILS}`,
      `/${currentLang}${ROUTES.EDIT_WAREHOUSE_ADDRESS}`,
    ];

    function isSellerVerificationComplete(userData, userResponse) {
      return (
        parseInt(userData?.is_email_verified) == COUNT_STATUS.ONE &&
        parseInt(userData?.is_phone_verified) == COUNT_STATUS.ONE &&
        userResponse?.business_info &&
        Object.keys(userResponse.business_info).length > 0
      );
    }

    function getSellerVerificationStep(userData, userResponse) {
      const hasBusinessInfo =
        userResponse?.business_info &&
        Object.keys(userResponse.business_info).length > 0;

      if (
        parseInt(userData?.switch_profile) == 1 &&
        parseInt(userData?.is_email_verified) == COUNT_STATUS.ZERO &&
        parseInt(userData?.is_phone_verified) == COUNT_STATUS.ZERO &&
        !hasBusinessInfo
      ) {
        if (pathname == `/${currentLang}${ROUTES.SELLER_EMAIL_VERIFY}`) {
          return ROUTES.SELLER_EMAIL_VERIFY;
        } else {
          return ROUTES.SELLER_SWITCH_PROFILE;
        }
      }

      if (parseInt(userData?.is_email_verified) == COUNT_STATUS.ZERO) {
        return ROUTES.SELLER_EMAIL_VERIFY;
      }

      if (
        parseInt(userData?.is_email_verified) == COUNT_STATUS.ONE &&
        parseInt(userData?.is_phone_verified) == COUNT_STATUS.ZERO
      ) {
        return ROUTES.SELLER_NUMBER_VERIFY;
      }

      if (
        parseInt(userData?.is_email_verified) == COUNT_STATUS.ONE &&
        parseInt(userData?.is_phone_verified) == COUNT_STATUS.ONE &&
        !hasBusinessInfo
      ) {
        return ROUTES.SELLER_ADD_BUSINESS;
      }

      return null;
    }

    useEffect(() => {
      // Handle seller verification flow
      if (isAuthenticated && userType === USER_TYPE.SELLER) {
        // If verification is complete, allow access to seller routes
        if (isSellerVerificationComplete(userData, userResponse)) {
          if (pathname != `/${currentLang}${ROUTES.SELLER_NEW_ORDER}`) {
            router.push(`${ROUTES.SELLER_NEW_ORDER}`);
          }
        } else {
          // Get the current verification step needed
          const verificationStep = getSellerVerificationStep(
            userData,
            userResponse
          );

          // If on a seller route but not the correct verification step, redirect
          if (
            verificationStep &&
            sellerRoutes.includes(pathname) &&
            !pathname.endsWith(verificationStep)
          ) {
            router.push(`${verificationStep}`);
          }
        }
      }
    }, [
      isAuthenticated,
      userResponse,
      router,
      userType,
      userData,
      currentLang,
      sellerRoutes,
    ]);

    return <Component {...props} />;
  };
}
