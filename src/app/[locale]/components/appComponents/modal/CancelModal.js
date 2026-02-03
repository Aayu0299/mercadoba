"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ORDER_ACTION_TYPE } from "@/app/utils/Constant";

const CancelModal = ({ isCancelModalOpen, closeCancelModal, actionType }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);

  const getCancelText = () => {
    if (actionType === ORDER_ACTION_TYPE.ACCEPT) {
      return t("ORDER_NOT_ACCEPT");
    } else if (actionType === ORDER_ACTION_TYPE.REJECT) {
      return t("ORDER_IS_SAFE");
    }
    return "";
  };

  useEffect(() => {
    if (isCancelModalOpen) {
      setIsOpen(true);
    } else {
      setTimeout(() => setIsOpen(false), 500);
    }
  }, [isCancelModalOpen]);

  return (
    <div>
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div
            className={`bg-white w-full max-w-[320px] h-[280px] sm:max-w-[420px] rounded-[5px] relative transform transition-all duration-500 ease-in-out ${
              isOpen ? "scale-100 animate-boom" : "scale-90"
            }`}
          >
            <div className="h-[50px] relative p-4">
              <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
                <div className="flex items-center justify-center w-20 h-20 border-4 border-[#f27474] rounded-full text-[#f27474] relative">
                  <span className="absolute block w-10 h-1 bg-[#f27474] rounded-sm rotate-45 top-[45%]"></span>
                  <span className="absolute block w-10 h-1 bg-[#f27474] rounded-sm -rotate-45 top-[45%]"></span>
                </div>
              </div>
            </div>

            <div className="text-center mt-10 p-4">
              <h2 className="text-[24px] font-semibold my-[5px] text-lightBlackText">
                {t("CANCELLED_BUTTON")}
              </h2>
              <p className="text-[15px] font-normal text-slateGray">
                {getCancelText() ? getCancelText() : t("PRODUCT_SAFE")}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center mt-[12px]">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={closeCancelModal}
              >
                {t("OK")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CancelModal;
