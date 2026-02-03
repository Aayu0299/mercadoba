"use client";

import { useTranslations } from "next-intl";

//-------function for header icons-------------
export default function ReturnProductModal({
  isReturnModalOpen,
  closeReturnModal,
  handleReturn,
}) {
  const t = useTranslations();

  return (
    <div>
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 pt-5 flex items-start justify-center bg-black bg-opacity-50">
          <div className="bg-white w-full max-w-[500px] rounded-[5px] shadow-lg">
            <div className="border-b border-borderGrey text-left">
              <p className="text-[16px] font-normal text-blackShade px-5 py-4">
                {t("SURE_RETURN_PRODUCT")}
              </p>
            </div>
            <div className="flex justify-end space-x-3 px-5 py-5">
              <button
                className="bg-accountGray text-white font-semibold py-2 px-4 rounded-lg hover:bg-accountGray transition-transform duration-500 transform hover:scale-x-95"
                onClick={closeReturnModal}
              >
                {t("NO_BUTTON_TEXT")}
              </button>
              <button
                className="bg-blueShade text-white font-semibold py-2 px-4 rounded-lg hover:bg-blueShade transition-transform duration-500 transform hover:scale-x-95"
                onClick={handleReturn}
              >
                {t("YES_BUTTON_TEXT")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
