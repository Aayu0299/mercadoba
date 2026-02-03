"use client";

import Image from "next/image";
import React, { useState } from "react";
import { images } from "../commonComponents/Images";
import { useTranslations } from "next-intl";
import {
  COUNT_STATUS,
  DEVICE_TYPE,
  ROUTES,
  USER_TYPE,
} from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { useForm } from "react-hook-form";
import { validationRules } from "@/app/utils/Validation";
import {
  CheckBoxField,
  CountryField,
  InputField,
  NumberField,
} from "../commonComponents/InputField";
import { useLoader } from "@/app/contexts/LoaderContext";
import { handleUserSignup } from "@/app/services/APIClient";
import moment from "moment-timezone";
import { handlelogin } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { STATUS_CODES } from "@/app/utils/statusCode";
import GoogleSocialLogin from "../googleLogin/GoogleLogin";
import { getCookie, setCookie } from "cookies-next";
import AlertModal from "../commonComponents/AlertModal";
import publicWrapper from "@/app/authWrapper/publicWrapper";
import { managePlusSign } from "@/app/utils/manageConstant";
import { userAdd } from "@/app/utils/firebase/FirebaseServices";

function SignUp({ type }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const dispatch = useDispatch();
  const isAuthenticated = getCookie("isAuthenticated");

  const [selectedCountry, setSelectedCountry] = useState({
    name: "United States",
    dialCode: "1",
    countryCode: "us",
  });

  const [showModal, setShowModal] = useState(false);

  const handleLogin = () => {
    router.push(ROUTES.LOGIN);
  };

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata?.fullName);
    postData.append("email", formdata?.email);
    postData.append("password", formdata?.password);
    postData.append("user_type", type);
    postData.append("signup_from", DEVICE_TYPE.TYPE);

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

    postData.append("show_mail", formdata.showEmail ? 1 : 0);
    postData.append("profile_timezone", moment.tz.guess());

    if (type == USER_TYPE.BUYER) {
      postData.append("country", selectedCountry.name);
      postData.append("country_code", selectedCountry.countryCode);
      postData.append("dial_code", managePlusSign(selectedCountry?.dialCode));
      postData.append("phone_number", formdata.mobileNumber);
    }

    if (!formdata.acceptTerms) {
      setShowModal(true);
      return;
    }

    try {
      setLoading(true);
      const response = await handleUserSignup(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const userDetails = response?.data?.user_detail;
        setCookie("isAuthenticated", userDetails?.authtoken);
        setCookie("userData", response?.data?.user_detail);
        setCookie("userResponse", response?.data);

        dispatch(handlelogin(response.data));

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
        await userAdd(userID, userDataStore);

        if (isAuthenticated && userDetails?.user_type === USER_TYPE.SELLER) {
          if (userDetails?.is_email_verified == COUNT_STATUS.ZERO) {
            router.replace(ROUTES.SELLER_EMAIL_VERIFY, {
              locale: userDetails?.user_language,
            });
          }
        } else {
          router.replace(ROUTES.HOME, {
            locale: userDetails?.user_language,
          });
          // router.push(ROUTES.HOME);
        }
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  const handleConfirm = () => {
    setShowModal(false);
  };

  return (
    <main className="commonPadding commonTopSpace mx-auto flex justify-center space-x-8 mobile:flex-col mobile:space-x-0 mobile:space-y-4 opacity-9 -z-1">
      <Image
        src={images.mainBackground}
        alt="background"
        className="absolute opacity-[0.2] inset-0 w-full h-full object-fill"
        style={{ zIndex: -1 }}
      />
      <div className="relative w-[40%] h-[auto] mobile:w-full mobile:h-[450px] bg-[linear-gradient(45deg,_rgb(253_129_181)_0,_rgb(201_97_247)_50%,_rgb(128_137_255)_100%)] rounded-lg overflow-hidden">
        <Image
          src={images.signUpBg}
          alt="background"
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-[0.1]"
        />
        <div className="absolute bottom-0 w-full">
          <Image
            src={images.signUpBottom}
            alt="bottom image"
            className="w-full object-cover mobile:max-w-[400px] mx-auto"
          />
        </div>

        <div className="flex justify-center flex-col text-center mt-8 gap-2">
          {/* Welcome Text */}
          <div className="text-[30px] leading-normal font-semibold text-white my-0 mx-[26px]">
            {type == USER_TYPE.BUYER
              ? t("WELCOME_TO_MERCADOBA")
              : t("WELCOME_TO_MERCADOBA_SELLER")}
          </div>

          {/* Login Button */}
          <div className="pt-4">
            <button
              className="bg-darkpink text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 shadow-[0_0_0_6px_rgb(191_44_94_/50%)]"
              onClick={() => handleLogin()}
            >
              {t("LOGIN_ACCOUNT")}
            </button>
          </div>
        </div>
      </div>

      <div className="[box-shadow:0_0_10px_rgba(0,_0,_0,_.2)] rounded-lg p-7 w-[50%] bg-opacity-5 bg-gray-100 mobile:w-full">
        <h1 className="text-[26px] font-semibold text-lightBlack mb-4">
          {type == USER_TYPE.BUYER
            ? t("CREATE_NEW_ACCOUNT")
            : t("CREATE_NEW_ACCOUNT_SELLER")}
        </h1>
        <form onSubmit={handleSubmit(onSubmit)}>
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
            label={t("EMAIL")}
            placeholder={t("ENTER_EMAIL")}
            register={register}
            validationRules={validationRules.email}
            errors={errors}
          />

          {type == USER_TYPE.SELLER && (
            <CheckBoxField
              label={t("SHOW_EMAIL_BUYER")}
              name="showEmail"
              register={register}
              validationRules={{}}
              errors={errors}
            />
          )}

          <CountryField
            label={t("COUNTRY")}
            handleChange={handleChange}
            selectedCountry={selectedCountry}
          />

          {type == USER_TYPE.BUYER && (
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
          )}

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

          <CheckBoxField
            label={t("TERMS_ACCEPT")}
            name="acceptTerms"
            register={register}
            validationRules={{}}
            errors={errors}
            redirect={true}
          />

          <button className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-full">
            {t("CREATE_ACCOUNT")}
          </button>
        </form>

        <div className="text-center my-2">
          <span className="text-lightBlack text-[15px] cursor-pointer font-semibold">
            {t("OR_LOGIN_WITH")}
          </span>
        </div>

        <div className="flex justify-center items-center">
          <GoogleSocialLogin userType={type} />
        </div>

        <div className="text-center mt-4">
          <span className="text-lightBlack text-[15px] font-semibold mr-1">
            {t("ALREADY_ACCOUNT")}
          </span>
          <span
            className="text-darkpink text-[16px] cursor-pointer font-semibold"
            onClick={() => handleLogin()}
          >
            {t("LOGIN")}
          </span>
        </div>
      </div>

      <AlertModal
        showModal={showModal}
        setShowModal={setShowModal}
        subText={t("BEFORE_TERMS_CONDITION")}
        handleConfirm={handleConfirm}
      />
    </main>
  );
}

// export default LoginPage;
export default publicWrapper(SignUp);
