"use client";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { icons } from "../../commonComponents/Icons";
import { usePathname, useRouter } from "@/i18n/routing";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotificationList,
  handleLogout,
  setWishCount,
} from "@/app/redux/slices/authSlice";
import { getCookie, setCookie } from "cookies-next";
import { productWishlistCount } from "@/app/services/APIClient";
import { useCallback, useEffect, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import NotificationList from "../notificationList/NotificationList";
import { userUpdate } from "@/app/utils/firebase/FirebaseServices";
import { useLocale } from "next-intl";

// function for header icons
export default function HeaderIcons({
  roll,
  isAuthenticated,
  toggleSidebar,
  isSidebarOpen,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const wishCount = useSelector((state) => state.auth.wishCount);
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type || null;
  const [notificationModal, setNotificationModal] = useState(false);
  const { notificationCount } = useSelector((state) => state.auth);
  const currentLocale = useLocale();
  const userCookies = getCookie("userResponse");
  const userResponse = userCookies ? JSON.parse(userCookies) : {};

  // function for calling notificationList
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotificationList());
    }
  }, [dispatch, isAuthenticated]);

  const handleLogin = () => {
    // if (pathname == ROUTES.SELLER_SWITCH_PROFILE) {
    //   return;
    // }
    if (isAuthenticated) {
      if (userType == USER_TYPE.BUYER) {
        router.push(ROUTES.MY_ACCOUNT);
      } else if (userType == USER_TYPE.SELLER) {
        // router.push(ROUTES.SELLER_ACCOUNT);
        window.location.href = `/${currentLocale}${ROUTES.SELLER_ACCOUNT}`;
      }
    } else {
      router.push(ROUTES.LOGIN);
    }
    toggleSidebar();
  };

  // function for open wishlist page
  const getWishList = async () => {
    router.push(ROUTES.MY_WISHLIST);
    toggleSidebar();
  };

  // function for updated wishlist count
  const getProductWishListCount = useCallback(async () => {
    try {
      const response = await productWishlistCount();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(setWishCount(response?.data?.count));
      }
    } catch (error) {}
  }, [dispatch]);

  useEffect(() => {
    isAuthenticated && getProductWishListCount();
  }, [getProductWishListCount, isAuthenticated]);

  //----- function for manage user logout-----
  const logout = async () => {
    const userID = userInfo?.user_detail?.userID;
    // Prepare user data
    const userDataStore = {
      online: "",
    };

    // Add user to Firebase Database
    await userUpdate(userID, userDataStore);

    dispatch(handleLogout());
    await setCookie("isAuthenticated", "");
    await setCookie("userData", "");
    await setCookie("userResponse", "");
    await setCookie("localLanguage", "es");
    localStorage.setItem("localLanguage", "es");
    toggleSidebar();
    setTimeout(() => {
      router.replace(ROUTES.HOME, { locale: "es" });
    }, 500);
  };

  const openNotificationModal = () => {
    if (isAuthenticated) {
      setNotificationModal(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const closeNotificationModal = () => {
    setNotificationModal(false);
  };

  return (
    <div className="flex minDesktop:mt-[23px]">
      <div
        onClick={() => {
          handleLogin();
        }}
        className="w-[41px] mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]"
      >
        <icons.FaUser className="text-white m-[8px] text-[20px]" />
      </div>
      {isAuthenticated && (
        <>
          <div className="relative" onClick={openNotificationModal}>
            <div className="w-[41px] mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]">
              <icons.FaBell className="text-white m-[8px] text-[20px]" />
              {notificationCount > 0 && (
                <span className="absolute top-[-4px] right-[6px] text-[12px] bg-[#ffbd00] border border-topGray rounded-full h-[18px] leading-[15px] text-black font-semibold min-w-[18px] text-center px-[5px] inline-block">
                  {notificationCount > 9 ? "9+" : `${notificationCount}`}
                </span>
              )}
            </div>
          </div>
          {isAuthenticated && roll === USER_TYPE.BUYER && (
            <div className="relative" onClick={getWishList}>
              <div className="w-[41px] mr-[10px] cursor-pointer border-[2px] border-solid border-white rounded-full h-[41px] relative">
                <icons.FaHeart className="text-white m-[8px] text-[20px]" />
                {wishCount > 0 && (
                  <span className="absolute top-[-6px] right-[-6px] text-[12px] bg-[#ffbd00] border border-topGray rounded-full h-[18px] leading-[15px] text-black font-semibold min-w-[18px] text-center px-[5px] inline-block">
                    {wishCount}
                  </span>
                )}
              </div>
            </div>
          )}
          <div
            className="w-[41px] mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]"
            onClick={logout}
          >
            <icons.FaSignOutAlt className="text-white m-[8px] text-[20px]" />
          </div>
          <NotificationList
            notificationModal={notificationModal}
            closeNotificationModal={closeNotificationModal}
            isSidebarOpen={isSidebarOpen}
          />
        </>
      )}
    </div>
  );
}
