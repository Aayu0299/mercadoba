"use client";

import React, { useState } from "react";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import { useDispatch, useSelector } from "react-redux";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import {
  CheckBoxField,
  CountryField,
  NumberField,
} from "../../commonComponents/InputField";
import { useTranslations } from "next-intl";
import { validationRules } from "@/app/utils/Validation";
import { useForm } from "react-hook-form";
import { handleVerifyPhone, switchAccount } from "@/app/services/APIClient";
import { setUserInfo } from "@/app/redux/slices/authSlice";
import stepsWrapper from "./StepsWrapper";
import { managePlusSign } from "@/app/utils/manageConstant";
import { getCookie, setCookie } from "cookies-next";

function NumberVerify() {
  const router = useRouter();
  const { setLoading } = useLoader();
  const t = useTranslations();
  const dispatch = useDispatch();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type || null;

  const userCookies = getCookie("userResponse");
  const userResponse = userCookies ? JSON.parse(userCookies) : {};

  const userDataCokkies = getCookie("userData");
  const userDataResponse = userDataCokkies ? JSON.parse(userDataCokkies) : {};

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [selectedCountry, setSelectedCountry] = useState({
    name: "United States",
    dialCode: "1",
    countryCode: "us",
  });

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("country", selectedCountry.name);
    postData.append("country_code", selectedCountry.countryCode);
    postData.append("dial_code", managePlusSign(selectedCountry.dialCode));
    postData.append("phone_number", formdata.mobileNumber);
    postData.append("is_phone_show", formdata.showNumber ? 1 : 0);

    try {
      setLoading(true);
      const response = await handleVerifyPhone(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        userResponse.user_detail["is_phone_verified"] = 1;
        userDataResponse["is_phone_verified"] = 1;
        await setCookie("userResponse", userResponse);
        await setCookie("userData", userDataResponse);
        dispatch(
          setUserInfo({
            ...userInfo,
            user_detail: { ...userInfo.user_detail, is_phone_verified: 1 },
          })
        );
        Toster(response?.message, "success");
        router.push(ROUTES.SELLER_ADD_BUSINESS);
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

        // Update the userInfo with all updated keys in user_detail
        const updatedUserDetail = {
          ...userInfo.user_detail, // Retain existing keys
          ...userDetail, // Merge all new keys from the API response
        };

        dispatch(
          setUserInfo({
            ...userInfo, // Preserve the rest of userInfo
            user_detail: updatedUserDetail, // Replace with the merged user_detail
          })
        );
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
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex justify-center mb-2">
              <Image
                width={1000}
                height={1000}
                src={images.numberVerify}
                className="w-full max-w-[300px]"
                alt="email"
              />
            </div>
            <h2 className="text-2xl font-medium text-center text-lightBlack mb-4">
              {t("ADD_PHONE_NUMBER")}
            </h2>
            <p className="text-center mx-auto my-0 font-normal text-thinGrey mb-6 max-w-xs">
              {t("ADD_PHONE_NUMBER_TEXT")}
            </p>
            <div className="max-w-xs my-0 mx-auto mb-6">
              <CountryField
                label={t("COUNTRY")}
                handleChange={handleChange}
                selectedCountry={selectedCountry}
              />

              <NumberField
                name="mobileNumber"
                type="text"
                label={t("MOBILE_NUMBER")}
                placeholder={t("ENTER_MOBILE_NUMBER")}
                register={register}
                validationRules={validationRules.mobileNumber}
                errors={errors}
                selectedCountry={selectedCountry}
                maxLength={15}
              />

              <CheckBoxField
                label={t("SHOW_NUMBER_BUYERS")}
                name="showNumber"
                register={register}
                validationRules={{}}
                errors={errors}
              />
            </div>

            <div className="flex justify-center">
              <button className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-56">
                {t("CONTINUE")}
              </button>
            </div>
            {userInfo?.user_detail?.social_type == 1 &&
              userType == USER_TYPE.BUYER && (
                <div className="flex justify-center">
                  <button
                    className="bg-darkBlue mt-[20px] text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-56"
                    type="button"
                    onClick={() => switchAccountProfile(userType)}
                  >
                    {t("CANCEL_SWITCH")}
                  </button>
                </div>
              )}
          </form>
        </div>
      </div>
    </>
  );
}

export default stepsWrapper(NumberVerify);
