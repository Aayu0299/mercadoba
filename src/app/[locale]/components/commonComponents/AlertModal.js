"use client";

import { useTranslations } from "next-intl";
import React from "react";

export default function AlertModal({
  showModal,
  setShowModal,
  subText,
  handleConfirm,
}) {
  const t = useTranslations();

  const handleClose = () => {
    setShowModal(false);
  };

  const handleOutsideClick = (e) => {
    if (e.target.id === "outerDiv") {
      handleClose();
    }
  };

  return (
    <div>
      {showModal && (
        <div
          id="outerDiv"
          className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50"
          onClick={handleOutsideClick}
        >
          <div className="bg-white w-full max-w-[500px] rounded-[15px]">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-[32px] font-medium">{t("ALERT")}</h2>
            </div>
            <div className="p-5 ">
              <p className="text-blackShade text-base font-normal mb-2">
                {subText}
              </p>
            </div>
            <div className="p-4 text-end">
              <button
                className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-4 py-2"
                onClick={handleConfirm}
              >
                {t("OK")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
