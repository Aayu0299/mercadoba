import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { COUNT_STATUS, ROUTES, USER_TYPE } from "./app/utils/Constant";

export const config = {
  matcher: ["/", "/(en|es)/:path*"],
};

const intlMiddleware = createMiddleware({
  locales: ["en", "es"],
  defaultLocale: "es",
  localeDetection: false,
});

// Helper functions
function extractLanguageAndPath(url) {
  const regex = /^\/(en|es)(\/[\w-]*)?/;
  const match = url.match(regex);
  return match
    ? { language: match[1], path: match[2] || "" }
    : { language: null, path: null };
}

function getUserData(cookies) {
  try {
    return cookies?.value ? JSON.parse(cookies.value) : null;
  } catch (error) {
    return null;
  }
}

function getUserResponse(cookies) {
  try {
    return cookies?.value ? JSON.parse(cookies.value) : null;
  } catch (error) {
    return null;
  }
}

function getRouteLists(currentLang) {
  return {
    publicRoutes: [
      `/${currentLang}${ROUTES.LOGIN}`,
      `/${currentLang}${ROUTES.BUYER_SIGNUP}`,
      `/${currentLang}${ROUTES.SELLER_SIGNUP}`,
    ],
    buyerRoutes: [
      `/${currentLang}`,
      `/${currentLang}${ROUTES.HOME}`,
      `/${currentLang}${ROUTES.SHOP}`,
      `/${currentLang}${ROUTES.SUPERMARKET}`,
      `/${currentLang}${ROUTES.COMBO}`,
      `/${currentLang}${ROUTES.STORE}`,
      `/${currentLang}${ROUTES.SELL}`,
      `/${currentLang}${ROUTES.MY_ORDER}`,
      `/${currentLang}${ROUTES.OFFER}`,
      `/${currentLang}${ROUTES.MY_WISHLIST}`,
      `/${currentLang}${ROUTES.MY_CARTLIST}`,
      `/${currentLang}${ROUTES.CHECKOUT}`,
      `/${currentLang}${ROUTES.PAYMENT}`,
      `/${currentLang}${ROUTES.EDIT_ADDRESS}`,
      `/${currentLang}${ROUTES.PRODUCT_OFFER}`,
      `/${currentLang}${ROUTES.FEATURED_PRODUCT_LIST}`,
      `/${currentLang}${ROUTES.PRODUCT_CONFIRMATION}`,
      `/${currentLang}${ROUTES.MY_ACCOUNT}`,
    ],
    sellerRoutes: [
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
    ],
    protectedRoutes: [`/${currentLang}${ROUTES.DASHBOARD}`],
  };
}

function isSellerVerificationComplete(userData, userResponse) {
  return (
    parseInt(userData?.is_email_verified) == COUNT_STATUS.ONE &&
    parseInt(userData?.is_phone_verified) == COUNT_STATUS.ONE &&
    userResponse?.business_info &&
    Object.keys(userResponse.business_info).length > 0
  );
}

function getSellerVerificationStep(
  userData,
  userResponse,
  pathname,
  currentLang
) {
  const hasBusinessInfo =
    userResponse?.business_info &&
    Object.keys(userResponse.business_info).length > COUNT_STATUS.ZERO;

  if (
    parseInt(userData?.switch_profile) == COUNT_STATUS.ONE &&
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

// Main middleware function
export async function middleware(request) {
  const response = intlMiddleware(request);
  const { pathname } = request.nextUrl;
  const langRoute = extractLanguageAndPath(pathname);
  const currentLang = langRoute?.language || "es";
  const cookies = request.cookies;
  const userData = getUserData(cookies.get("userData"));
  const userResponse = getUserResponse(cookies.get("userResponse"));

  const isAuthenticated = request.cookies.get("isAuthenticated")
    ? request.cookies.get("isAuthenticated")?.value
    : "";

  const userType = userData?.user_type;

  const { publicRoutes, buyerRoutes, sellerRoutes, protectedRoutes } =
    getRouteLists(currentLang);

  // Redirect public routes if authenticated
  if (isAuthenticated && publicRoutes.includes(pathname)) {
    const redirectPath =
      userType == USER_TYPE.BUYER ? ROUTES.HOME : ROUTES.SELLER_NEW_ORDER;
    return NextResponse.redirect(
      new URL(`/${currentLang}${redirectPath}`, request.url)
    );
  }

  // Prevent access to seller routes if not logged in
  if (!isAuthenticated && sellerRoutes.includes(pathname)) {
    return NextResponse.redirect(
      new URL(`/${currentLang}${ROUTES.LOGIN}`, request.url)
    );
  }

  // Handle seller verification flow
  if (isAuthenticated && userType == USER_TYPE.SELLER) {
    // If verification is complete, allow access to seller routes
    if (isSellerVerificationComplete(userData, userResponse)) {
      const verificationStep = getSellerVerificationStep(
        userData,
        userResponse,
        pathname,
        currentLang
      );
      if (verificationStep && !pathname.endsWith(ROUTES.SELLER_NEW_ORDER)) {
        return NextResponse.redirect(
          new URL(`/${currentLang}${ROUTES.SELLER_NEW_ORDER}`, request.url)
        );
      }
    } else {
      // Get the current verification step needed
      const verificationStep = getSellerVerificationStep(
        userData,
        userResponse,
        pathname,
        currentLang
      );

      // If on a seller route but not the correct verification step, redirect
      if (
        verificationStep &&
        sellerRoutes.includes(pathname) &&
        !pathname.endsWith(verificationStep)
      ) {
        return NextResponse.redirect(
          new URL(`/${currentLang}${verificationStep}`, request.url)
        );
      }
    }
  }

  // Prevent buyers from accessing seller routes and vice versa
  if (isAuthenticated) {
    if (userType == USER_TYPE.BUYER && sellerRoutes.includes(pathname)) {
      return NextResponse.redirect(
        new URL(`/${currentLang}${ROUTES.HOME}`, request.url)
      );
    }

    if (userType == USER_TYPE.SELLER && buyerRoutes.includes(pathname)) {
      return NextResponse.redirect(
        new URL(`/${currentLang}${ROUTES.SELLER_NEW_ORDER}`, request.url)
      );
    }
  }

  // Handle protected routes
  if (!isAuthenticated && protectedRoutes.includes(pathname)) {
    return NextResponse.redirect(
      new URL(`/${currentLang}${ROUTES.LOGIN}`, request.url)
    );
  }

  return response;
}
