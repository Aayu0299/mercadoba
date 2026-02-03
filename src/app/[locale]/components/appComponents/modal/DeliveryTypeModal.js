"use client";
import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ROUTES } from "@/app/utils/Constant";

const DeliveryTypeModal = ({ isModalOpen, closeModal }) => {
  const t = useTranslations();

  const currentLocale = useLocale();

  const handleNvigate = () => {
    localStorage.setItem("activeTab", "shippingTemplate");
    window.open(`/${currentLocale}${ROUTES.SELLER_ACCOUNT}`);
    closeModal();
  };

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative scale-100 animate-boom">
        {/* Warning Icon */}
        <div className="h-[50px] relative p-4">
          <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
            <div className="flex items-center justify-center w-20 h-20 border-4 border-[#facea8] rounded-full text-[#f8bb86] text-5xl font-bold">
              !
            </div>
          </div>
        </div>

        {/* Message */}
        <div className="text-center mt-10 p-4">
          <p className="text-[15px] font-normal text-slateGray mt-3">
            {t("DISABLED_TYPE")}
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-center p-3">
          <button
            className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
            onClick={closeModal}
          >
            {t("CANCEL")}
          </button>
          <button
            className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
            onClick={handleNvigate}
          >
            {t("GO_PROFILE")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryTypeModal;
