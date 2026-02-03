"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "@/i18n/routing";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { CountryField, InputField } from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import { images } from "../../commonComponents/Images";
import { postBusinessInfo } from "@/app/services/APIClient";
import { ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { updateBusinessInfo } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import stepsWrapper from "./StepsWrapper";
import { getCookie, setCookie } from "cookies-next";

function AddBusiness() {
  const router = useRouter();
  const currentLocale = useLocale();
  const pathname = usePathname();
  const { setLoading } = useLoader();
  const t = useTranslations();
  const dispatch = useDispatch();
  const userCookies = getCookie("userResponse");
  const userResponse = userCookies ? JSON.parse(userCookies) : {};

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

  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  const onSubmit = async (formdata) => {
    const postData = new FormData();

    postData.append("business_name", formdata.businessName);
    postData.append("zip_code", formdata.zipCode);
    postData.append("city", formdata.city);
    postData.append("address", formdata.businessAddress);
    postData.append("country", selectedCountry.name);
    postData.append("province", formdata.province);
    postData.append("redirect_from", 0);
    postData.append("country_code", selectedCountry.countryCode);
    postData.append("is_direct_pay", 0);
    postData.append("license", selectedFile);

    try {
      setLoading(true);
      const response = await postBusinessInfo(postData);

      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const businessInfo = response?.data?.business_info;

        let newUserResponse = { ...userResponse, business_info: businessInfo };

        // Ensure Cookie is Set Before Redirect
        setCookie("userResponse", JSON.stringify(newUserResponse), {
          path: "/",
        });

        // Update Redux Store
        dispatch(updateBusinessInfo(businessInfo));

        Toster(response?.message, "success");

        // Redirect & Force Reload to Reflect Middleware Changes
        // router.push(ROUTES.SELLER_NEW_ORDER).then(() => {
        //   router.reload(); // Forces Next.js to fetch fresh middleware logic
        // });
        // window.location.reload();
        setTimeout(() => {
          if (pathname != ROUTES.SELLER_NEW_ORDER) {
            window.location.href = `/${currentLocale}/${ROUTES.SELLER_NEW_ORDER}`;
          }
        }, 1000);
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
        <div className="bg-white shadow-boxShad rounded-lg p-8 w-full max-w-[550px]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <h2 className="text-[26px] font-bold text-lightBlack mb-4">
              {t("ADD_BUSINESS_INFO")}
            </h2>
            <div className="my-0 mx-auto mb-8">
              <InputField
                name="businessName"
                type="text"
                label={t("BUSINESS_NAME_LABEL")}
                placeholder={t("ENTER_FULLNAME")}
                register={register}
                maxLength={100}
                validationRules={validationRules.businessName}
                errors={errors}
              />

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

              <div className="flex gap-4 mobile:flex-col mobile:gap-0">
                <div className="w-full">
                  <CountryField
                    label={t("COUNTRY")}
                    handleChange={handleChange}
                    selectedCountry={selectedCountry}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    name="province"
                    type="text"
                    label={t("PROVINCE")}
                    placeholder={t("ENTER_BUSINESS_PROVINCE")}
                    register={register}
                    maxLength={100}
                    validationRules={{}}
                    errors={errors}
                  />
                </div>
              </div>

              <div className="flex gap-4 mobile:flex-col mobile:gap-0">
                <div className="w-full">
                  <InputField
                    name="zipCode"
                    type="text"
                    label={t("ZIP_CODE")}
                    placeholder={t("ENTER_BUSINESS_ZIP")}
                    register={register}
                    maxLength={20}
                    validationRules={validationRules.zipCode}
                    errors={errors}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    name="city"
                    type="text"
                    label={t("CITY")}
                    placeholder={t("ENTER_BUSINESS_CITY")}
                    register={register}
                    maxLength={50}
                    validationRules={validationRules.city}
                    errors={errors}
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <span className="text-[14px] font-medium text-lightBlack mb-2">
                  {t("UPLOAD_BUSINESS_LICENSE")}
                </span>
                {/* Upload Box */}
                <label className="w-[50%] h-40 mobile:h-[100px] mobile:w-[150px] border-2 border-dashed border-gray-300 rounded-md flex justify-center items-center cursor-pointer relative overflow-hidden">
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
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-full"
              >
                {t("ADD_BUSINESS")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default stepsWrapper(AddBusiness);
