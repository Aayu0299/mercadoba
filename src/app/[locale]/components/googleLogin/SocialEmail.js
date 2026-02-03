"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useDispatch, useSelector } from "react-redux";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { DEVICE_TYPE, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import {
  CheckBoxField,
  CountryField,
  InputField,
  NumberField,
} from "../commonComponents/InputField";
import { useTranslations } from "next-intl";
import { validationRules } from "@/app/utils/Validation";
import { useForm } from "react-hook-form";
import { socialSignup } from "@/app/services/APIClient";
import { handlelogin, updateSocialInfo } from "@/app/redux/slices/authSlice";
import Image from "next/image";
import { images } from "../commonComponents/Images";
import AlertModal from "../commonComponents/AlertModal";
import moment from "moment-timezone";
import { setCookie } from "cookies-next";
import { managePlusSign } from "@/app/utils/manageConstant";
import { userUpdate } from "@/app/utils/firebase/FirebaseServices";

function SocialEmail() {
  const router = useRouter();
  const { setLoading } = useLoader();
  const t = useTranslations();
  const dispatch = useDispatch();
  const socialInfo = useSelector((state) => state?.auth?.socialInfo);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (socialInfo?.id) {
      setValue("fullName", socialInfo.name);
      setValue("email", socialInfo.email);
      if (socialInfo.userType === USER_TYPE.SELLER) {
        setValue("showEmail", true);
      }
    }
  }, [socialInfo, setValue]);

  const [selectedCountry, setSelectedCountry] = useState({
    name: "United States",
    dialCode: "1",
    countryCode: "us",
  });

  const [showModal, setShowModal] = useState(false);

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  const handleConfirm = () => {
    setShowModal(false);
  };

  const onSubmit = async (formdata) => {
    const postData = new FormData();

    postData.append("full_name", formdata.fullName);
    postData.append("email", formdata.email);
    postData.append("user_type", socialInfo?.userType);
    postData.append("signup_from", DEVICE_TYPE.TYPE);
    postData.append("country", selectedCountry.name);
    postData.append("country_code", selectedCountry.countryCode);
    // postData.append("device_token", process.env.NEXT_PUBLIC_DEVICE_TOKEN);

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
    postData.append("profile_timezone", moment.tz.guess());
    postData.append("social_id", socialInfo?.id);
    postData.append("social_type", 1);
    postData.append("profile_image", socialInfo?.picture);
    postData.append("show_mail", formdata.showEmail ? 1 : 0);
    postData.append("email_verified_flag", 1);
    postData.append("dial_code", managePlusSign(selectedCountry.dialCode));
    postData.append("phone_number", formdata.mobileNumber);

    if (!formdata.acceptTerms) {
      setShowModal(true);
      return;
    }

    try {
      setLoading(true);
      const response = await socialSignup(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const userDetails = response?.data?.user_detail;
        dispatch(handlelogin(response.data));
        setCookie("isAuthenticated", response?.data?.user_detail?.authtoken);
        setCookie("userData", response?.data?.user_detail);
        setCookie("userResponse", response?.data);
        setCookie("localLanguage", userDetails?.user_language);
        dispatch(updateSocialInfo({}));

        localStorage.setItem("localLanguage", userDetails?.user_language);
        if (userDetails?.user_type === USER_TYPE.SELLER) {
          router.push(ROUTES.SELLER_NUMBER_VERIFY);
        } else {
          router.push(ROUTES.HOME);
        }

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
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="commonPadding commonTopSpace flex justify-center items-center">
        <Image
          src={images.mainBackground}
          alt="background"
          className="absolute opacity-[0.2] inset-0 w-full h-full object-fill"
          style={{ zIndex: -1 }}
        />
        <div className="bg-white shadow-boxShad rounded-2xl p-8 w-full max-w-[540px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <h2 className="text-[26px] font-semibold text-lightBlack mb-4">
              {socialInfo?.userType == USER_TYPE.BUYER
                ? t("SIGN_UP")
                : t("REGISTER")}
            </h2>
            <div className="mt-6">
              <InputField
                name="fullName"
                type="text"
                label={t("FULLNAME")}
                placeholder={t("ENTER_FULLNAME")}
                register={register}
                maxLength={30}
                validationRules={validationRules.fullName}
                errors={errors}
              />

              <InputField
                name="email"
                type="text"
                label={t("EMAIL_ADDRESS")}
                placeholder={t("ENTER_EMAIL")}
                register={register}
                validationRules={validationRules.email}
                errors={errors}
                disabled
              />

              {socialInfo?.userType == USER_TYPE.BUYER && (
                <>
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
                </>
              )}

              {socialInfo?.userType == USER_TYPE.SELLER && (
                <CheckBoxField
                  label={t("SHOW_EMAIL_BUYER")}
                  name="showEmail"
                  register={register}
                  validationRules={{}}
                  errors={errors}
                />
              )}

              <CheckBoxField
                label={t("TERMS_ACCEPT")}
                name="acceptTerms"
                register={register}
                validationRules={{}}
                errors={errors}
                redirect={true}
              />
            </div>

            <div className="flex justify-center">
              <button className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-full">
                {socialInfo?.userType == USER_TYPE.BUYER
                  ? t("CREATE_ACCOUNT")
                  : t("CREATE_AN_ACCOUNT")}
              </button>
            </div>
          </form>
        </div>
      </div>

      <AlertModal
        showModal={showModal}
        setShowModal={setShowModal}
        subText={t("BEFORE_TERMS_CONDITION")}
        handleConfirm={handleConfirm}
      />
    </>
  );
}

export default SocialEmail;
