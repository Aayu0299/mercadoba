"use client";
import { useTranslations } from "next-intl";
import { CheckBoxField, InputField } from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import { useForm } from "react-hook-form";
import styles from "./MyAccount.module.css";
import { useRouter } from "@/i18n/routing";
import { useEffect } from "react";
import { COUNT_STATUS, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { switchAccount, switchProfileForm } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useDispatch, useSelector } from "react-redux";
import { setUserInfo } from "@/app/redux/slices/authSlice";
import { getCookie, setCookie } from "cookies-next";

export default function SwitchAccount() {
  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();
  const { setLoading } = useLoader();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userDetail = useSelector((state) => state.auth.userInfo?.user_detail);
  const isAuthenticated = getCookie("isAuthenticated");
  const userType = userInfo?.user_detail?.user_type || null;

  useEffect(() => {
    const preventBack = () => {
      window.history.pushState(null, "", window.location.href);
    };

    // Push an initial state to history and continuously override it
    preventBack();
    setTimeout(() => {
      window.history.pushState(null, "", window.location.href);
    }, 0);

    // Listen for back button event
    window.addEventListener("popstate", preventBack);

    return () => {
      window.removeEventListener("popstate", preventBack);
    };
  }, []);

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (userInfo) {
      setValue("fullName", userDetail?.full_name || "");
      setValue("email", userDetail?.email || "");
    }
  }, [userInfo, setValue, userDetail]);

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

        setCookie("userData", response?.data?.user_detail);
        setCookie("userResponse", response?.data);

        // Update the userInfo with all updated keys in user_detail
        const updatedUserDetail = {
          ...userInfo.user_detail, // Retain existing keys
          ...userDetail, // Merge all new keys from the API response
        };

        dispatch(
          setUserInfo({
            ...userInfo, // Preserve the rest of userInfo
            user_detail: updatedUserDetail, // Replace with the merged user_detail
            business_info: business_info,
          })
        );
        router.push(ROUTES.HOME);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  //-----------function for switch profile form api -------------------
  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata ? formdata?.fullName : "");
    postData.append("email", formdata ? formdata?.email : "");
    postData.append("country", userDetail ? userDetail?.country : "");
    postData.append(
      "switch_profile",
      userDetail ? userDetail?.switch_profile : ""
    );
    postData.append("user_type", userDetail ? userDetail?.user_type : "");
    postData.append(
      "show_mail",
      formdata ? (formdata?.acceptTerms ? 1 : 0) : ""
    );
    postData.append("device_token", userDetail ? userDetail?.device_token : "");

    try {
      setLoading(true);
      const response = await switchProfileForm(postData);

      setLoading(false);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const userDetail = response?.data?.user_detail;
        const business_info = response?.data?.business_info;

        await setCookie("userData", userDetail);
        await setCookie("userResponse", response?.data);

        const businessInfo = response?.data?.business_info;

        const hasBusinessValues = Object.keys(businessInfo).length !== 0;
        // Update the userInfo with all updated keys in user_detail
        const updatedUserDetail = {
          ...userInfo.user_detail, // Retain existing keys
          ...userDetail, // Merge all new keys from the API response
        };

        dispatch(
          setUserInfo({
            ...userInfo, // Preserve the rest of userInfo
            user_detail: updatedUserDetail, // Replace with the merged user_detail
            business_info: business_info,
          })
        );

        if (
          isAuthenticated &&
          updatedUserDetail?.user_type == USER_TYPE.SELLER
        ) {
          if (
            parseInt(updatedUserDetail?.is_email_verified) == COUNT_STATUS.ZERO
          ) {
            router.push(ROUTES.SELLER_EMAIL_VERIFY);
          } else if (
            parseInt(updatedUserDetail?.is_email_verified) ==
              COUNT_STATUS.ONE &&
            parseInt(updatedUserDetail?.is_phone_verified) == COUNT_STATUS.ZERO
          ) {
            router.push(ROUTES.SELLER_NUMBER_VERIFY);
          } else if (
            parseInt(updatedUserDetail?.is_email_verified) ==
              COUNT_STATUS.ONE &&
            parseInt(updatedUserDetail?.is_phone_verified) ==
              COUNT_STATUS.ONE &&
            !hasBusinessValues
          ) {
            router.push(ROUTES.SELLER_ADD_BUSINESS);
          } else {
            router.push(ROUTES.SELLER_NEW_ORDER);
          }
        } else {
          router.push(ROUTES.HOME);
        }
      }
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className="commonPadding commonTopSpace">
      <div className="p-[30px] shadow-switchShadow rounded-[15px] bg-white w-full md:max-w-[40%] mx-auto mb-[30px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <h2 className="font-semibold text-lightBlack text-[26px] mt-0 mb-[25px]">
            {t("SELEER_SWITCH")}
          </h2>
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

          <CheckBoxField
            label={t("SHOW_EMAIL_BUYER")}
            name="acceptTerms"
            register={register}
            validationRules={{}}
            errors={errors}
            defaultChecked={true}
          />

          <button className={`${styles.switchButton} mb-[20px]`} type="submit">
            {t("SUBMIT")}
          </button>
          <button
            className={styles.switchButton}
            type="button"
            onClick={() => switchAccountProfile(userType)}
          >
            {t("CANCEL_SWITCH")}
          </button>
        </form>
      </div>
    </div>
  );
}
