"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import ProfileUpdate from "./ProfileUpdate";
import PasswordChangeModal from "./ChangePassword";
import FeedbackModal from "./FeedbackModal";
import {
  deleteUser,
  getUserDetails,
  switchAccount,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { images } from "../../commonComponents/Images";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { Link, useRouter } from "@/i18n/routing";
import ManageAddress from "./Manageaddress";
import { useDispatch, useSelector } from "react-redux";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { setCookie } from "cookies-next";
import DeleteAlertModal from "./DeleteAlert";
import {
  fetchNotificationList,
  handleLogout,
  setUserInfo,
} from "@/app/redux/slices/authSlice";
import CardPayment from "./CardPayment";

// function for my account
export default function Myaccount() {
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("personalDetails");
  const [changePasswordModal, setChangePasswordModal] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const { setLoading } = useLoader();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type || null;
  const userData = userInfo.user_detail;

  useEffect(() => {
    getUserData();
  }, []);

  useEffect(() => {
    const storedData = sessionStorage.getItem("activeTab");
    if (storedData) {
      setActiveTab("manageAddress");
    }

    return () => {
      sessionStorage.removeItem("activeTab");
    };
  }, []);

  //------function for get user details--------
  const getUserData = async () => {
    try {
      if (userType == USER_TYPE.SELLER) {
        router.push(ROUTES.HOME);
      }
      const response = await getUserDetails();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        if (userType == USER_TYPE.BUYER) {
          dispatch(
            setUserInfo({
              ...userInfo,
              user_detail: response?.data?.user_detail,
            })
          );
        }
      }
    } catch (error) {}
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await deleteUser();
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        setDeleteModal(false);
        dispatch(handleLogout());
        setCookie("isAuthenticated", "");
        setCookie("userData", "");
        setCookie("userResponse", "");
        setCookie("localLanguage", "es");
        localStorage.setItem("localLanguage", "es");
        router.replace(ROUTES.LOGIN, { locale: "es" });
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const switchAccountProfile = async (userType) => {
    const params = {
      userType:
        userType == USER_TYPE.BUYER ? USER_TYPE.SELLER : USER_TYPE.BUYER,
    };
    try {
      setLoading(true);
      const response = await switchAccount(params);

      if (response?.status_code === STATUS_CODES.SUCCESS) {
        const userDetail = response?.data?.user_detail;
        const business_info = response?.data?.business_info;
        await setCookie("userData", userDetail);
        await setCookie("userResponse", response?.data);

        dispatch(
          setUserInfo({
            ...userInfo,
            user_detail: userDetail,
            business_info: business_info,
          })
        );

        if (parseInt(userDetail?.switch_profile) == 1) {
          if (
            parseInt(userDetail?.is_email_verified) == 0 &&
            parseInt(userDetail?.is_phone_verified) == 0 &&
            Object.keys(response?.data?.business_info).length == 0
          ) {
            router.push(ROUTES.SELLER_SWITCH_PROFILE);
          } else if (parseInt(userDetail?.is_email_verified) == 0) {
            router.push(ROUTES.SELLER_EMAIL_VERIFY);
          } else if (
            parseInt(userDetail?.is_email_verified) == 1 &&
            parseInt(userDetail?.is_phone_verified) == 0
          ) {
            router.push(ROUTES.SELLER_NUMBER_VERIFY);
          } else if (
            Object.keys(response?.data?.business_info).length == 0 &&
            parseInt(userDetail?.is_email_verified) == 1 &&
            parseInt(userDetail?.is_phone_verified) == 1
          ) {
            router.push(ROUTES.SELLER_ADD_BUSINESS);
          } else {
            router.push(ROUTES.SELLER_NEW_ORDER);
            sessionStorage.setItem("restrictBack", "true");
          }

          dispatch(fetchNotificationList());
        } else {
          router.push(ROUTES.MY_ACCOUNT);
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  // Function to handle tab change and scroll to the top
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    window.scrollTo({ top: 0, behavior: "smooth" }); // Scrolls to top
  };

  return (
    <div className="bg-darkGrey mb-[-20px]">
      <div className="commonPadding pt-[50px] pb-[30px] minDesktop:pt-[80px]">
        <div className="grid grid-cols-12 sm:gap-5 desktop:gap-7">
          <div className="col-span-12 md:col-span-4">
            {/* Sidebar */}
            <div className="shadow-accountShadow rounded-[15px] bg-white">
              <div className="flex items-center border border-b-[#e8e8e8] p-4">
                <div className="w-full max-w-[50px] mr-[15px] rounded-[50%]">
                  <Image
                    src={userData?.avatar || images?.user}
                    alt="user"
                    width={1000}
                    height={1000}
                    className="w-full max-w-[50px] mr-[15px] rounded-[50%]"
                  />
                </div>

                <div>
                  <h2 className="text-[1rem] text-blackShade font-bold mb-[.25rem] leading-[1.2]">
                    {userData?.full_name}
                    {}
                  </h2>
                  <p className="text-accountGray text-[80%] font-normal break-all">
                    {userData?.email}
                  </p>
                </div>
              </div>

              {/* Switch Account */}
              <div
                className="bg-black text-white p-3 flex justify-between items-center cursor-pointer"
                onClick={() => switchAccountProfile(userType)}
              >
                <div>
                  <h5 className="text-[16px] font-semibold text-white">
                    {t("SWITCH_ACCOUNT")}{" "}
                    {userType === USER_TYPE.BUYER ? t("SELLER") : t("BUYER")}
                  </h5>
                  <p className="text-[12px] text-gress mb-0 mt-[5px]">
                    {t("CHANGE_ACCOUNT")}{" "}
                    {userType === USER_TYPE.BUYER ? t("SELLERS") : t("BUYERS")}
                  </p>
                </div>
                <icons.MdArrowForwardIos className="text-[18px]" />
              </div>

              <ul>
                <li
                  className={`relative overflow-hidden li-ripple w-full text-left p-4 flex justify-between items-center cursor-pointer  border-b border-greyLightShade ${
                    activeTab === "personalDetails"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("personalDetails")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "personalDetails"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("PERSONAL_DETAIL")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("VIEW_UPDATE")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "personalDetails"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
                </li>

                <li
                  className={`relative overflow-hidden li-ripple w-full text-left p-4 flex justify-between items-center cursor-pointer  border-b border-greyLightShade ${
                    activeTab === "cardPayment"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("cardPayment")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "cardPayment"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("SAVED_CARD")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("ADD_CARDS")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "cardPayment"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
                </li>

                <li
                  className={`relative overflow-hidden li-ripple w-full text-left p-4 flex justify-between items-center cursor-pointer  border-b border-greyLightShade ${
                    activeTab === "manageAddress"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("manageAddress")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "manageAddress"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("MANAGE_ADDRESS")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("DELIVERY_ADDRESS")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "manageAddress"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
                </li>

                <li>
                  <Link
                    href={ROUTES.MY_ORDER}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("MY_ORDERS")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("ORDER_HISTORY")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={ROUTES.OFFER}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("PRODUCT_OFFER")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("VIEW_PRODUCT")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={ROUTES.TRASH_CHAT}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("TRASH_CHAT")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("VIEW_TRASH")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>

                {/* Modal Trigger */}
                <li
                  onClick={() => setChangePasswordModal(true)}
                  className="flex justify-between items-center p-4 cursor-pointer border-b border-greyLightShade border-t"
                >
                  <div className="flex  items-center">
                    <div className="w-[41px] bg-yellow mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]">
                      <icons.CiLock className="text-white m-[8px] text-[20px]" />
                    </div>
                    <h6 className="text-[15px] text-darkBlackShade !font-semibold">
                      {userData?.password == 1
                        ? t("CHANGE_PASSWORD")
                        : t("SET_PASSWORD")}
                    </h6>
                  </div>
                  <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                </li>
                <li
                  onClick={() => setFeedbackModal(true)}
                  className="flex justify-between items-center p-4 cursor-pointer border-b border-greyLightShade"
                >
                  <div className="flex  items-center">
                    <div className="w-[41px] bg-skyBlue mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]">
                      <icons.VscNote className="text-white m-[8px] text-[20px]" />
                    </div>
                    <h6 className="text-[15px] text-darkBlackShade !font-semibold">
                      {t("LEAVE_FEEDBACK")}
                    </h6>
                  </div>
                  <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                </li>

                <li
                  onClick={() => setDeleteModal(true)}
                  className="flex justify-between items-center p-4 cursor-pointer border-b border-greyLightShade mb-2"
                >
                  <div className="flex  items-center">
                    <div className="w-[41px] bg-darkRed mr-[10px] cursor-pointer border-[2px] border-[solid] border-white rounded-[50%] h-[41px]">
                      <icons.LuUser className="text-white m-[8px] text-[20px]" />
                    </div>
                    <h6 className="text-[15px] text-darkBlackShade !font-semibold">
                      {t("DELETE_ACCOUNT")}
                    </h6>
                  </div>
                  <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                </li>
              </ul>
            </div>
          </div>
          <div className="col-span-12 md:col-span-8">
            <div
              className={`flex-1 ${
                activeTab ? "block" : "hidden"
              } [box-shadow:0px_0px_10px_3px_rgb(231_229_229)!important] rounded-[15px] bg-white p-[20px]`}
            >
              {activeTab === "personalDetails" && <ProfileUpdate />}
              {activeTab === "cardPayment" && <CardPayment />}
              {activeTab === "manageAddress" && <ManageAddress />}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <PasswordChangeModal
        changePasswordModal={changePasswordModal}
        setChangePasswordModal={setChangePasswordModal}
        passwordType={userData?.password}
      />
      <FeedbackModal
        feedbackModal={feedbackModal}
        setFeedbackModal={setFeedbackModal}
      />

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={null}
        handleDelete={handleDelete}
        text={t("ACCOUNT")}
        buttonText={t("SUBMIT")}
      />
    </div>
  );
}
