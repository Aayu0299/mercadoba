import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ROUTES } from "@/app/utils/Constant";

const PriceModal = ({ showPriceModal, handleCloseModal }) => {
  const t = useTranslations();
  const currentLocale = useLocale();

  const handleOpenNewTab = () => {
    localStorage.setItem("activeTab", "commision");
    window.open(`/${currentLocale}${ROUTES.SELLER_ACCOUNT}`, "_blank");
  };

  return (
    <div>
      {showPriceModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative">
            <div className="h-[50px] relative p-4 mt-3">
              <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
                <div className="flex items-center justify-center w-[88px] h-[88px] border-4 border-[#facea8] rounded-full text-[#f8bb86] text-6xl font-normal">
                  !
                </div>
              </div>
            </div>
            <div className="text-center mt-10 pt-4">
              <p className="text-[15px] font-normal text-slateGray px-16 my-[8px]">
                {showPriceModal.title}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 mb-3">
              <button
                className="text-white font-medium m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={handleCloseModal}
              >
                {t("CANCEL")}
              </button>
              <button
                className="text-white font-medium m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={() => handleOpenNewTab()}
              >
                {!showPriceModal.type ? t("SEE_RANGE") : t("ADD_PRICE")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceModal;
