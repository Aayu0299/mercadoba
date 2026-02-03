"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  CountryNumberField,
  InputField,
} from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import { managePlusSign } from "@/app/utils/manageConstant";

//-------function for add pickup info-------------
export default function PickupInfoModal({
  isModalOpen,
  isModalClose,
  buttonText,
  setPickupData,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const [countryData, setCountryData] = useState({
    dialCode: "",
    countryName: "",
    countryCode: "",
  });

  // user pickup info add
  const onSubmit = async (formdata) => {
    const payload = {
      name: formdata?.fullName,
      phone_number: formdata?.mobileNumber,
      identity_number: formdata?.identity,
      dail_code: managePlusSign(countryData?.dialCode),
    };

    setPickupData(payload);
    isModalClose();
  };

  const handleCancelButton = () => {
    isModalClose();
  };

  return (
    <div>
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50 overflow-y-auto">
          <div className="bg-white w-full max-w-[500px] mt-[30px] rounded-[15px] sm:mx-auto m-3 self-start">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-[20px] font-medium  ">
                {t("ADD_PICKUP_INFO")}
              </h3>
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="p-4 pb-[30px]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 sm:gap-4 mb-5">
                  {/* Full Name Field */}
                  <div>
                    <InputField
                      name="fullName"
                      type="text"
                      label={t("FULLNAME")}
                      placeholder={t("ENTER_FULLNAME")}
                      register={register}
                      maxLength={50}
                      validationRules={validationRules.fullName}
                      errors={errors}
                      required={true}
                    />
                  </div>
                  {/* Mobile Number Field */}
                  <div>
                    <CountryNumberField
                      label={t("MOBILE_NUMBER")}
                      name="mobileNumber"
                      register={register}
                      errors={errors}
                      validationRules={validationRules?.mobileNumber}
                      setValue={setValue}
                      clearErrors={clearErrors}
                      setCountryData={setCountryData}
                      countryData={countryData}
                      required={true}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 sm:gap-4 mb-5">
                  <div>
                    <InputField
                      name="identity"
                      type="text"
                      label={t("IDENTITY_NO")}
                      placeholder={t("ENTER_IDENTITY")}
                      register={register}
                      maxLength={50}
                      validationRules={validationRules?.identity}
                      errors={errors}
                      required={true}
                      uppercase={true}
                    />
                  </div>
                </div>
              </div>
              {/* Modal Footer */}
              <div className="p-3 text-end flex flex-wrap justify-end items-center border-t border-borderGrey">
                {/* <button
                  className="text-[15px] font-semibold text-white bg-greyBackGround rounded-[25px] px-4 py-2 m-1"
                  type="button"
                  onClick={handleCancelButton}
                >
                  {t("CANCEL")}
                </button> */}
                <button
                  className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-5 py-2 m-1"
                  type="submit"
                >
                  {buttonText}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
