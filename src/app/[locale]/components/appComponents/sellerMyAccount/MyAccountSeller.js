"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import {
  deleteUser,
  sellerInfo,
  switchAccount,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { images } from "../../commonComponents/Images";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { Link, useRouter } from "@/i18n/routing";
import { useDispatch, useSelector } from "react-redux";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { setCookie } from "cookies-next";
import {
  fetchNotificationList,
  handleLogout,
  setUserInfo,
} from "@/app/redux/slices/authSlice";
import FeedbackModal from "../myAccount/FeedbackModal";
import PasswordChangeModal from "../myAccount/ChangePassword";
import DeleteAlertModal from "../myAccount/DeleteAlert";
import { Rating } from "@mui/material";
import SellerProfileUpdate from "./SellerProfileUpdate";
import ShipingPrice from "./ShipingPrice";
import PaymentMethod from "./PaymentMethod";
import Commission from "./Commision";
import WarehouseAddress from "./WarehouseAddress";
import ShippingTemplate from "./ShippingTemplate";

// function for my account
export default function MyAccountSeller({ defaultTab }) {
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("personalDetails");
  const [changePasswordModal, setChangePasswordModal] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [userData, setUserData] = useState("");
  const { setLoading } = useLoader();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type || null;
  const [userReview, setUserReview] = useState("");

  useEffect(() => {
    const storedData = sessionStorage.getItem("activeTab");
    const storedLb = sessionStorage.getItem("seeLbPrice");

    if (storedData) {
      setActiveTab("wareHouseaddress");
    }
    if (storedLb) {
      setActiveTab("shippingPrice");
    }

    return () => {
      sessionStorage.removeItem("activeTab");
      sessionStorage.removeItem("seeLbPrice");
    };
  }, []);

  useEffect(() => {
    const activeTab = localStorage.getItem("activeTab");
    if (activeTab) {
      setActiveTab(activeTab);
      localStorage.removeItem("activeTab"); // Clean up after reading
    }
  }, []);

  //------function for get user details--------
  const getUserData = useCallback(async () => {
    const params = {
      seller_id: userInfo?.user_detail?.userID || null,
    };
    try {
      const response = await sellerInfo(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setUserData(response?.data?.seller_info);
        setUserReview(response?.data?.rating);
      }
    } catch (error) {}
  }, [userInfo]);

  useEffect(() => {
    getUserData();
  }, [getUserData]);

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
        userType === USER_TYPE.BUYER ? USER_TYPE.SELLER : USER_TYPE.BUYER,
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

        // dispatch(fetchNotificationList());

        if (userDetail?.switch_profile == 1) {
          router.push(ROUTES.HOME);
          sessionStorage.setItem("restrictBackButton", "true");
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const navigateToReview = (sellerId) => {
    const productDetailUrl = `${ROUTES.SELLER_REVIEW}/${sellerId}`;
    router.push(productDetailUrl);
  };

  // Function to handle tab change and scroll to the top
  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    window.scrollTo({ top: 0, behavior: "smooth" }); // Scrolls to top
  };

  return (
    <div className="bg-darkGrey mb-[-20px]">
      <div className="commonPadding pt-[50px] pb-[30px]">
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7 gap-y-5">
          <div className="col-span-12 md:col-span-4">
            {/* Sidebar */}
            <div className="shadow-accountShadow rounded-[15px] bg-white">
              {userData?.category_name && (
                <span className="bg-[#bf8639] px-[15px] py-[5px] text-white rounded-tr-[15px] rounded-bl-[5px] text-[14px] font-semibold float-right">
                  {userData?.category_name}
                </span>
              )}
              <div className="flex pt-6 p-4 w-full">
                <div className="w-full max-w-[50px] mr-[15px] rounded-[50%]">
                  <Image
                    src={userData?.avatar || images?.user}
                    alt="img"
                    width={1000}
                    height={1000}
                    className="w-full max-w-[50px] mr-[15px] rounded-[50%] tab:mr-[8px]"
                  />
                </div>

                <div>
                  <h2 className="text-[1rem] text-blackShade font-bold mb-[.25rem] leading-[1.2] tab:text-[15px]">
                    {userData?.full_name}
                  </h2>
                  <p className="text-accountGray text-[80%] font-normal tab:text-[10px] break-all">
                    {userData?.email}
                  </p>
                  <p className="text-accountGray text-[80%] font-bold my-[.5rem] tab:text-[10px]">
                    {userData?.seller_next_level_text}
                  </p>
                  <div className="flex items-center">
                    <Rating
                      name="read-only"
                      value={
                        userReview &&
                        userReview?.rating_count &&
                        userReview?.rating_count?.average_rating
                      }
                      precision={0.1}
                      readOnly
                      sx={{
                        "& .MuiRating-iconEmpty": {
                          color: "#ecb715",
                        },
                      }}
                    />
                    <span className="font-semibold text-lightBlack text-[14px] ml-[5px] mt-[3px]">
                      (
                      {userReview &&
                        userReview?.rating_count &&
                        userReview?.rating_count?.total_rating}
                      )
                    </span>
                    <icons.FaEye
                      className="font-semibold text-lightBlack text-[14px] ml-[5px] mt-[2px] cursor-pointer"
                      onClick={() => navigateToReview(userData?.userID)}
                    />
                  </div>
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
                    activeTab === "shippingTemplate"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("shippingTemplate")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "shippingTemplate"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("SHIPPING_TEMPLATE")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("SHIPPING_TEMPLATE_TXT")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "shippingTemplate"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
                </li>

                <li
                  className={`relative overflow-hidden li-ripple w-full text-left p-4 flex justify-between items-center cursor-pointer  border-b border-greyLightShade ${
                    activeTab === "commision"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("commision")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "commision"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("COMMISION")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("VIEW_COMMSION")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "commision"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
                </li>

                <li>
                  <Link
                    href={ROUTES.RECENT_DELETE}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("RECENT_DELETE")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("VIEW_DELETED")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={ROUTES.SELLER_TRASH}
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
                <li>
                  <Link
                    href={ROUTES.SELLER_PRODUCT_OFFER}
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
                    href={ROUTES.SELLER_REJECTED_ORDER}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("REJECT_ORDER")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("VIEW_REJECT")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={ROUTES.SELLER_WALLET}
                    className="w-full text-left p-4 flex justify-between items-center cursor-pointer border-b border-greyLightShade"
                  >
                    <div>
                      <h6 className="text-[15px] font-semibold text-darkBlackShade">
                        {t("WALLET")}
                      </h6>
                      <p className="text-[80%] font-normal text-accountGray">
                        {t("VIEW_WALLET")}
                      </p>
                    </div>
                    <icons.MdArrowForwardIos className="text-[18px] text-arrowLight" />
                  </Link>
                </li>

                <li
                  className={`relative overflow-hidden li-ripple w-full text-left p-4 flex justify-between items-center cursor-pointer  border-b border-greyLightShade ${
                    activeTab === "wareHouseaddress"
                      ? "bg-[#c531630f] text-darkpink"
                      : "bg-white text-darkBlackShade"
                  }`}
                  onClick={() => handleTabChange("wareHouseaddress")}
                >
                  <div>
                    <h6
                      className={`${
                        activeTab === "wareHouseaddress"
                          ? "text-[16px]"
                          : "text-[15px]"
                      } font-semibold`}
                    >
                      {t("WAREHOUSE")}
                    </h6>
                    <small className="text-[80%] font-normal text-accountGray">
                      {t("VIEW_WAREHOUSE")}
                    </small>
                  </div>
                  <icons.MdArrowForwardIos
                    className={`text-[18px] ${
                      activeTab === "wareHouseaddress"
                        ? "text-darkpink"
                        : "text-arrowLight"
                    }`}
                  />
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
                      {userInfo?.user_detail?.password == 1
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
            <div className="shadow-accountShadow rounded-[15px] bg-white p-4 mt-4">
              <h5 className="text-darkBlackShade font-semibold text-[18px] relative after:content-[''] after:block after:w-[38px] after:h-[3px] after:bg-darkpink after:absolute after:left-0 after:bottom-[-4]">
                {t("VERIFICATION_STATUS")}
              </h5>
              <div className="flex items-center justify-between mb-4 mt-6">
                <p className="text-blackTxt font-normal pt-[.25rem] mb-[.25rem] text-[1rem] ">
                  {userData?.email}
                </p>
                <Image
                  src={
                    userData?.is_email_verified == 1
                      ? images?.verified
                      : images?.unverified
                  }
                  alt="verify"
                  width={1000}
                  height={1000}
                  className="w-full max-w-[24px] mr-[15px] rounded-[50%]"
                />
              </div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-blackTxt font-normal pt-[.25rem] mb-[.25rem] text-[1rem] ">
                  {userData?.phone_dial_code && userData?.mobile_number
                    ? `${userData.phone_dial_code}-${userData.mobile_number}`
                    : userData?.phone_dial_code ||
                      userData?.mobile_number ||
                      ""}
                </p>
                <Image
                  src={images?.verified}
                  alt="verify"
                  width={1000}
                  height={1000}
                  className="w-full max-w-[24px] mr-[15px] rounded-[50%]"
                />
              </div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-blackTxt font-normal pt-[.25rem] mb-[.25rem] text-[1rem] ">
                  {t("ADMIN")}
                </p>
                <Image
                  src={
                    userData?.is_seller_verified == 1
                      ? images?.verified
                      : images?.unverified
                  }
                  alt="unverified"
                  width={1000}
                  height={1000}
                  className="w-full max-w-[24px] mr-[15px] rounded-[50%]"
                />
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-8">
            <div className={`flex-1 ${activeTab ? "block" : "hidden"} `}>
              {activeTab === "personalDetails" && (
                <SellerProfileUpdate
                  userData={userData}
                  getUserData={getUserData}
                  socialType={userInfo?.user_detail?.social_type}
                />
              )}
              {activeTab === "shippingPrice" && <ShipingPrice />}
              {activeTab === "paymentMethod" && (
                <PaymentMethod userData={userData} getUserData={getUserData} />
              )}
              {activeTab === "shippingTemplate" && (
                <ShippingTemplate
                  userData={userData}
                  getUserData={getUserData}
                />
              )}
              {activeTab === "commision" && <Commission />}
              {activeTab === "wareHouseaddress" && <WarehouseAddress />}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <PasswordChangeModal
        changePasswordModal={changePasswordModal}
        setChangePasswordModal={setChangePasswordModal}
        passwordType={userInfo?.user_detail?.password}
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
