"use client";
import React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { validationRules } from "@/app/utils/Validation";
import { useTranslations } from "next-intl";
import { images } from "../commonComponents/Images";
import { InputField } from "../commonComponents/InputField";
import { forgetPassword } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";

export default function ForgetPassword({ isOpen, onClose }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm();

  const t = useTranslations();
  const { setLoading } = useLoader();

  // Watch the value of the email field
  const emailValue = watch("email");

  // Email validation regex
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);

  const onSubmit = async (formdata) => {
    const formData = {
      email: formdata?.email,
    };
    try {
      setLoading(true);
      const response = await forgetPassword(formData);
      setLoading(false);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        onClose();
        reset();
      }
    } catch (error) {
      setLoading(false);
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target.id === "backdrop") {
      onClose();
      reset();
    }
  };

  const handleCancelButton = () => {
    onClose();
    reset();
  };

  return (
    <div>
      {isOpen && (
        <div
          id="backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50"
          onClick={handleBackdropClick}
        >
          <div
            className="bg-white rounded-lg shadow-lg p-4 w-full max-w-[420px] sm:mx-auto m-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <Image
                src={images.modelBackground}
                alt="model background"
                className="w-[100%] h-[80px] border rounded-t-2xl"
              />
            </div>
            <section className="hero container max-w-screen-lg mx-auto text-center pb-10 flex justify-center m-[-50px]">
              <div className="bg-white rounded-t-2xl p-[12px]">
                <Image
                  src={images.secureKey}
                  alt="secure key"
                  className="w-[60px] h-[60px] animate-bounce-2"
                />
              </div>
            </section>
            <div className="text-center pt-[12px]">
              <h1 className="text-[22px] font-bold text-grey">
                {t("FORGET_PASSWORD")}
              </h1>
              <p className="text-[14px] text-slateGray p-[5px]">
                {t("FORGET_PASSWORD_TEXT")}
              </p>
            </div>
            <div>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
                <InputField
                  name="email"
                  type="text"
                  label={
                    <>
                      {t("EMAIL")}{" "}
                      <span className="text-red-500 font-bold">*</span>
                    </>
                  }
                  placeholder={t("ENTER_REGISTERED_EMAIL")}
                  register={register}
                  validationRules={validationRules.email}
                  errors={errors}
                />
                <hr />
                <div className="flex justify-end mt-4">
                  <button
                    className="bg-dimGray text-white text-[15px] font-bold py-2 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto mr-3"
                    onClick={handleCancelButton}
                    type="button"
                  >
                    {t("CANCEL")}
                  </button>

                  <button
                    className={`bg-darkBlue text-white text-[15px] font-normal py-2 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto ${
                      isValidEmail ? "" : "opacity-[.65]"
                    }`}
                    disabled={!isValidEmail}
                  >
                    {t("SUBMIT")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
