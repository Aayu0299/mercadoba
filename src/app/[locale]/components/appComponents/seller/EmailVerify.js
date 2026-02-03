"use client";

import React from "react";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import { useDispatch, useSelector } from "react-redux";
import { handleResendEmail, handleVerifyEmail } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useTranslations } from "next-intl";
import { setUserInfo } from "@/app/redux/slices/authSlice";
import stepsWrapper from "./StepsWrapper";
import { getCookie, setCookie } from "cookies-next";
import { ROUTES } from "@/app/utils/Constant";

function EmailVerify() {
  const router = useRouter();
  const t = useTranslations();
  const dispatch = useDispatch();

  const { setLoading } = useLoader();
  const userData = useSelector((state) => state?.auth?.userInfo?.user_detail);
  const auth = useSelector((state) => state?.auth);
  const userCookies = getCookie("userResponse");
  const userResponse = userCookies ? JSON.parse(userCookies) : {};
  const userInfo = useSelector((state) => state?.auth?.userInfo);

  const userDataCokkies = getCookie("userData");
  const userDataResponse = userDataCokkies ? JSON.parse(userDataCokkies) : {};

  const handleResend = async () => {
    try {
      setLoading(true);
      const response = await handleResendEmail();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleVerifyEmailStatus = async () => {
    try {
      setLoading(true);
      const response = await handleVerifyEmail();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");

        dispatch(
          setUserInfo({
            ...userInfo,
            user_detail: { ...userInfo.user_detail, is_email_verified: 1 },
          })
        );

        userResponse.user_detail["is_email_verified"] = 1;
        userDataResponse["is_email_verified"] = 1;
        setCookie("userResponse", userResponse);
        setCookie("userData", userDataResponse);
        router.push(ROUTES.SELLER_NUMBER_VERIFY);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="commonPadding commonTopSpace flex justify-center items-center">
        <div className="bg-white shadow-boxShad rounded-lg p-8 w-full max-w-[630px]">
          <div className="flex justify-center mb-2">
            <Image
              width={1000}
              height={1000}
              src={images.emailVerify}
              className="w-full max-w-[300px]"
              alt="email"
            />
          </div>
          <h2 className="text-2xl font-medium text-center text-lightBlack mb-4">
            {t("EMAIL_VERIFICATION")}
          </h2>
          <p className="text-center mx-auto my-0 font-normal text-thinGrey mb-6 max-w-xs">
            {t("EMAIL_VERIFICATION_TEXT")}
          </p>
          <p className="text-2xl text-center font-medium text-darkBlue mb-8">
            {userData?.email}
          </p>
          <div className="flex justify-center mb-8">
            <button
              onClick={() => handleResend()}
              className="bg-[#c5316326] text-darkpink font-bold text-[16px] px-6 py-2 rounded-md"
            >
              {t("RESEND")}
            </button>
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => handleVerifyEmailStatus()}
              className="bg-darkBlue text-white text-[17px] font-normal py-3 px-6 rounded-lg transition-transform duration-500 transform hover:scale-x-95 w-56"
            >
              {t("VERIFY")}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default stepsWrapper(EmailVerify);
