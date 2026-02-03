"use client";

import React, { useState } from "react";
import Image from "next/image";
import { images } from "../../components/commonComponents/Images";
import { useForm } from "react-hook-form";
import { validationRules } from "@/app/utils/Validation";
import { useRouter } from "@/i18n/routing";
import { COUNT_STATUS, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { useTranslations } from "next-intl";
import ForgetPassword from "./ForgetPassword";
import { InputField } from "../commonComponents/InputField";
import { handleUserLogin } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useDispatch } from "react-redux";
import {
  fetchNotificationList,
  handlelogin,
} from "@/app/redux/slices/authSlice";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { getCookie, setCookie } from "cookies-next";
import GoogleSocialLogin from "../googleLogin/GoogleLogin";
import publicWrapper from "@/app/authWrapper/publicWrapper";
import { userUpdate } from "@/app/utils/firebase/FirebaseServices";

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAuthenticated = getCookie("isAuthenticated");
  const router = useRouter();
  const t = useTranslations();
  const { setLoading } = useLoader();
  const dispatch = useDispatch();

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("email", formdata.email);
    postData.append("password", formdata.password);

    let deviceToken = "";
    if (typeof window !== "undefined") {
      deviceToken = localStorage.getItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN);
    }

    if (!deviceToken) {
      const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
      deviceToken = uint32.toString(32);
      localStorage.setItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN, deviceToken);
    }

    postData.append("device_token", deviceToken);

    try {
      setLoading(true);
      const response = await handleUserLogin(postData);

      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(handlelogin(response.data));
        dispatch(fetchNotificationList());
        setCookie("isAuthenticated", response?.data?.user_detail?.authtoken);
        setCookie("userData", response?.data?.user_detail);
        setCookie("userResponse", response?.data);

        const userDetails = response?.data?.user_detail;
        const businessInfo = response?.data?.business_info;
        const hasBusinessValues = Object.keys(businessInfo).length !== 0;
        const userID = userDetails?.userID;

        // Prepare user data
        const userDataStore = {
          user_id: userID,
          full_name: userDetails?.full_name,
          email: userDetails?.email,
          user_type: userDetails?.user_type,
          avatar: userDetails?.avatar || "",
          notification_status: userDetails?.push_alert_status || false,
          firebase_token: deviceToken,
          business_name: "",
          online: "Online",
        };

        // Add user to Firebase Database
        await userUpdate(userID, userDataStore);
        setCookie("localLanguage", userDetails?.user_language);
        localStorage.setItem("localLanguage", userDetails?.user_language);
        if (isAuthenticated && userDetails?.user_type == USER_TYPE.SELLER) {
          if (parseInt(userDetails?.is_email_verified) == COUNT_STATUS.ZERO) {
            router.replace(ROUTES.SELLER_SWITCH_PROFILE, {
              locale: userDetails?.user_language,
            });
          } else if (
            parseInt(userDetails?.is_email_verified) == COUNT_STATUS.ONE &&
            parseInt(userDetails?.is_phone_verified) == COUNT_STATUS.ZERO
          ) {
            router.replace(ROUTES.SELLER_NUMBER_VERIFY, {
              locale: userDetails?.user_language,
            });
          } else if (
            parseInt(userDetails?.is_email_verified) == COUNT_STATUS.ONE &&
            parseInt(userDetails?.is_phone_verified) == COUNT_STATUS.ONE &&
            !hasBusinessValues
          ) {
            router.replace(ROUTES.SELLER_ADD_BUSINESS, {
              locale: userDetails?.user_language,
            });
          } else {
            router.replace(ROUTES.SELLER_NEW_ORDER, {
              locale: userDetails?.user_language,
            });
          }
        } else {
          router.replace(ROUTES.HOME, { locale: userDetails?.user_language });
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleSignUp = (type) => {
    if (type == USER_TYPE.BUYER) {
      router.push(ROUTES.BUYER_SIGNUP);
    } else {
      router.push(ROUTES.SELLER_SIGNUP);
    }
  };

  return (
    <div className="">
      <main className="commonPadding commonTopSpace mx-auto flex justify-center space-x-8 mobile:flex-col mobile:space-x-0 mobile:space-y-4">
        <Image
          src={images.mainBackground}
          alt="background"
          className="absolute opacity-[0.2] inset-0 w-full h-full object-fill"
          style={{ zIndex: -1 }}
        />
        {/* Left Section - Seller Signup */}
        <div className="bg-darkBlue text-white rounded-lg p-8 w-2/5 flex flex-col items-start justify-start mobile:w-full">
          <div className="flex flex-col items-start">
            <Image
              src={images.sellerUser}
              alt="Seller Icon"
              width={90}
              height={100}
              className="mb-4"
            />
            <h4 className="text-2xl font-semibold text-[30px] mb-4 text-center">
              {t("WANT_BECOME_SELLER")}
            </h4>
          </div>
          <button
            className="bg-darkpink text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 shadow-[0_0_0_6px_rgb(191_44_94_/50%)] mt-4"
            onClick={() => handleSignUp("seller")}
          >
            {t("SELLER_SIGNUP")}
          </button>
        </div>

        {/* Right Section - Login */}
        <div className="[box-shadow:0_0_10px_rgba(0,_0,_0,_.2)] rounded-lg p-6 w-2/5 bg-opacity-5 bg-gray-100 mobile:w-full">
          <h1 className="text-[26px] font-semibold text-lightBlack mb-2">
            {t("LOGIN_YOUR_ACCOUNT")}
          </h1>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 mb-4">
            <InputField
              name="email"
              type="text"
              label={t("EMAIL")}
              placeholder={t("ENTER_EMAIL")}
              register={register}
              validationRules={validationRules.email}
              errors={errors}
            />
            <InputField
              name="password"
              type="password"
              label={t("PASSWORD")}
              placeholder={t("ENTER_PASSWORD")}
              register={register}
              validationRules={validationRules.loginPassword}
              errors={errors}
              maxLength={50}
            />
            <div className="text-right mb-3">
              <div
                onClick={() => setIsModalOpen(true)}
                className="text-lightBlack text-[14px] cursor-pointer font-semibold"
              >
                {t("FORGOT_PASSWORD")}
              </div>
            </div>
            <button className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-full">
              {t("LOGIN")}
            </button>
          </form>
          <div className="text-center my-2">
            <span className="text-lightBlack text-[15px] cursor-pointer font-semibold">
              {t("OR_LOGIN_WITH")}
            </span>
          </div>
          <div className="flex justify-center items-center">
            <GoogleSocialLogin userType={USER_TYPE.BUYER} />
          </div>
          <div className="text-center mt-4">
            <span className="text-lightBlack text-[15px] cursor-pointer font-semibold mr-1">
              {t("DONT_HAVE_AN_ACCOUNT")}
            </span>
            <span
              className="text-darkpink text-[16px] cursor-pointer font-semibold"
              onClick={() => handleSignUp("buyer")}
            >
              {t("SIGN_UP")}
            </span>
          </div>
        </div>
      </main>
      <ForgetPassword
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

// export default LoginPage;
export default publicWrapper(LoginPage);
