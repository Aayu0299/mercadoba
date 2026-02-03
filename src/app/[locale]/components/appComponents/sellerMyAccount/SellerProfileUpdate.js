"use client";

import { useEffect, useRef, useState } from "react";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { icons } from "../../commonComponents/Icons";
import { useForm } from "react-hook-form";
import {
  CheckBoxField,
  CountryField,
  InputField,
  NumberField,
} from "../../commonComponents/InputField";
import { useTranslations } from "next-intl";
import { validationRules } from "@/app/utils/Validation";
import {
  updateSellerImage,
  updateSellerProfile,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import styles from "../myAccount/MyAccount.module.css";
import EmailVerifyModal from "./emailVerifyModal";
import { setUserInfo } from "@/app/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { userUpdate } from "@/app/utils/firebase/FirebaseServices";
import { LICENSE } from "@/app/utils/Constant";

//------function for profile update-----------
export default function SellerProfileUpdate({
  userData,
  getUserData,
  socialType,
}) {
  const t = useTranslations();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const { setLoading } = useLoader();
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [emailVerifyModal, setEmailVerifyModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const [selectedCountry, setSelectedCountry] = useState({
    name: "United States",
    dialCode: "1",
    countryCode: "us",
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  function GetBusinessStatus() {
    if (userInfo?.business_info?.license_status == LICENSE.APPROVED) {
      return (
        <strong className="text-white bg-green px-[.4em] py-[.25em] text-[92%] font-bold leading-none rounded-[.25rem]">
          {t("APPROVED")}
        </strong>
      );
    } else if (userInfo?.business_info?.license_status == LICENSE.PENDING) {
      return (
        <strong className="text-blackShade bg-yellow px-[.4em] py-[.25em] text-[92%] font-bold leading-none rounded-[.25rem]">
          {t("PENDING")}
        </strong>
      );
    } else if (userInfo?.business_info?.license_status == LICENSE.REJECT) {
      return (
        <strong className="bg-darkRed text-white px-[.4em] py-[.25em] text-[92%] font-bold leading-none rounded-[.25rem]">
          {t("REJECTED_BUTTON")}
        </strong>
      );
    }
  }

  useEffect(() => {
    if (userData) {
      setValue("fullName", userData?.full_name || "");
      setValue("email", userData?.email || "");
      setValue("mobileNumber", userData?.mobile_number || "");
      setValue("businessName", userData?.business_name || "");
      setValue("businessAddress", userData?.business_address || "");
      setValue("province", userData?.province || "");
      setValue("showEmail", userData?.is_email_show == 1 ? 1 : 0 || "");
      setValue("showNumber", userData?.is_phone_show == 1 ? 1 : 0 || "");
      setSelectedCountry(
        userData?.country
          ? {
              name: userData?.country,
              dialCode: userData?.phone_dial_code,
              countryCode: userData?.country_code?.toLowerCase(),
            }
          : null
      );
      if (userData?.avatar) {
        setProfileImage(userData?.avatar);
        setPreviewImage(userData?.avatar);
      }
      if (userData?.license) {
        setSelectedImage(userData?.license);
      }
    }
  }, [userData, setValue]);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    // Check if a file was selected
    if (!file) {
      return;
    }

    // Validate file type and size
    if (file?.type?.startsWith("image/") && file.size <= 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result); // Set base64 image for preview
        setProfileImage(file); // Set file for form submission
      };
      reader.readAsDataURL(file);

      // Prepare and send image to the API in binary form
      const formData = new FormData();
      formData.append("profile_picture", file);

      try {
        setLoading(true);
        const response = await updateSellerImage(formData);
        const msg = response?.message;

        if (response?.status_code === STATUS_CODES.SUCCESS) {
          dispatch(
            setUserInfo({
              ...userInfo,
              user_detail: response?.data?.user_detail,
              business_info: response?.data?.business_info,
            })
          );

          const userDataStore = {
            avatar: response?.data?.user_detail?.avatar || "",
          };
          const userID = response?.data?.user_detail?.userID;

          // Add user to Firebase Database
          await userUpdate(userID, userDataStore);

          Toster(msg, "success");
          getUserData();
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    }
  };

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata ? formdata?.fullName : "");
    postData.append("email", formdata ? formdata?.email : "");
    postData.append("business_name", formdata ? formdata?.businessName : "");
    postData.append("address", formdata ? formdata?.businessAddress : "");
    postData.append(
      "country_code",
      selectedCountry ? selectedCountry?.countryCode?.toUpperCase() : ""
    );
    postData.append("country", selectedCountry ? selectedCountry?.name : "");
    postData.append("province", formdata ? formdata?.province : "");
    postData.append(
      "dial_code",
      selectedCountry ? selectedCountry?.dialCode : ""
    );
    postData.append("phone_number", formdata ? formdata?.mobileNumber : "");
    postData.append("license", selectedFile ? selectedFile : "");
    postData.append("is_email_show", formdata?.showEmail ? 1 : 0);
    postData.append("is_phone_show", formdata?.showNumber ? 1 : 0);
    postData.append("is_cod", userData ? userData?.is_cod : "");
    postData.append("is_pickup", userData ? userData?.is_pickup : "");
    postData.append("is_direct_pay", userData ? userData?.is_direct_pay : "");

    try {
      setLoading(true);
      const response = await updateSellerProfile(postData);
      const userDetail = response?.data?.user_detail;
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const updatedUserDetail = {
          ...userInfo.user_detail,
          ...userDetail,
        };

        dispatch(
          setUserInfo({
            ...userInfo,
            user_detail: updatedUserDetail,
          })
        );

        if (response?.data?.is_change_email == 1) {
          setEmailVerifyModal(true);
          setUserEmail(formdata?.email);
        }
        getUserData();
        Toster(msg, "success");

        const userID = userDetail?.userID;
        // Prepare user data
        const userDataStore = {
          user_id: userID,
          full_name: userDetail?.full_name,
          email: userDetail?.email,
          user_type: userDetail?.user_type,
          avatar: userDetail?.avatar || "",
          notification_status: userDetail?.push_alert_status || false,
          firebase_token: "",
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
    <div className={styles.mainBox}>
      <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
        {t("PERSONAL_DETAIL")}
      </h2>
      <p className="text-accountGray text-[clamp(14px,_3vw,_10px)] mb-[20px]">
        {t("UPDATE_INFO")}
      </p>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="relative w-full max-w-[130px] h-[130px] mb-12 mx-auto">
          <Image
            src={previewImage || images?.user}
            alt="Profile"
            width={130}
            height={130}
            layout="responsive"
            priority
            className="w-full max-w-[130px] !h-[130px] rounded-full object-cover border-[2px] border-[#c2c2c2]"
          />
          <div
            className="absolute bottom-0 right-0 w-[40px] h-[40px] bg-white rounded-[50%] [box-shadow:0_0px_10px_rgb(98_101_172_/_77%)] flex justify-center items-center cursor-pointer"
            onClick={() => fileInputRef.current.click()}
          >
            <icons.FaCamera className="text-darkpink text-[19px] " />
          </div>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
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
          </div>
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="email"
              type="text"
              label={t("EMAIL")}
              placeholder={t("ENTER_EMAIL")}
              register={register}
              validationRules={validationRules.email}
              errors={errors}
              disabled={socialType == 1 ? true : false}
            />
            <CheckBoxField
              label={t("SHOW_EMAIL_BUYER")}
              name="showEmail"
              register={register}
              validationRules={{}}
              errors={errors}
              defaultChecked={userData?.is_email_show === 1 ? true : false}
            />
          </div>
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="businessName"
              type="text"
              label={t("BUSINESS_NAME_LABEL")}
              placeholder={t("BUSINESS_NAME_LABEL")}
              register={register}
              maxLength={100}
              validationRules={validationRules.businessName}
              errors={errors}
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="businessAddress"
              type="text"
              label={t("BUSINESS_ADDRESS")}
              placeholder={t("ENTER_BUSINESS_ADDRESS")}
              register={register}
              maxLength={100}
              validationRules={{}}
              errors={errors}
            />
          </div>
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
            <CountryField
              label={t("COUNTRY")}
              handleChange={handleChange}
              selectedCountry={selectedCountry}
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="province"
              type="text"
              label={t("PROVINCE")}
              placeholder="Enter Province"
              register={register}
              validationRules={""}
              errors={errors}
            />
          </div>
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
            {" "}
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
              defaultChecked={userData?.is_phone_show === 1 ? true : false}
            />
          </div>
        </div>
        <label className="block text-[14px] font-medium text-blackTxt mb-1">
          {t("UPLOAD_BUSINESS")} {GetBusinessStatus()}
        </label>
        <label className="w-[50%] my-[20px] h-60  mobile:w-full rounded-[10px] border border-dashed border-whitesh p-[5px] flex justify-center items-center cursor-pointer relative overflow-hidden">
          {selectedImage ? (
            <Image
              src={selectedImage}
              alt="Image"
              className="absolute inset-0 w-full h-full object-contain"
              width={100}
              height={100}
            />
          ) : (
            <Image
              src={images.uploadImg}
              alt="Uploaded"
              className="absolute inset-0 w-full h-full object-contain"
            />
          )}
          {/* Hidden File Input */}
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleImageChange}
          />
        </label>

        <button
          className="text-[15px] font-normal rounded-[25px] px-4 py-2 transform hover:scale-95 hover:[transition:all_ease-in-out_.3s] bg-darkBlue text-white hover:darkBlue disabled:bg-gray-400 disabled:text-gray-700 disabled:cursor-not-allowed mb-[20px]"
          type="submit"
        >
          {t("UPDATE_ACCOUNT")}
        </button>
      </form>

      {/*Email Verify Modal */}
      <EmailVerifyModal
        emailVerifyModal={emailVerifyModal}
        setEmailVerifyModal={setEmailVerifyModal}
        userEmail={userEmail}
        getUserData={() => getUserData()}
      />
    </div>
  );
}
