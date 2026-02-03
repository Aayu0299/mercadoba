import { useTranslations } from "next-intl";
import Image from "next/image";
import React from "react";
import { images } from "../../../commonComponents/Images";

export default function AlertModal({
  showAlertModal,
  handleCloseModal,
  handleConfirm,
}) {
  const t = useTranslations();

  const handleOutsideClick = (e) => {
    if (e.target.id === "outerDiv") {
      handleCloseModal();
    }
  };

  return (
    <div>
      {showAlertModal.show && (
        <div
          id="outerDiv"
          className="fixed inset-0 z-50 flex items-start pt-8 justify-center bg-blackTrasparent bg-opacity-50"
          onClick={handleOutsideClick}
        >
          <div className="bg-white w-full max-w-[500px] rounded-xl p-6">
            <div className="flex items-center gap-6">
              <Image
                src={images.warningImg}
                alt={``}
                className="w-[55px] h-[55px] object-cover"
                width={1000}
                height={1000}
              />
              <div className="text-start">
                <p className="text-[15px] font-normal text-lightBlack">
                  {showAlertModal.title}
                </p>
              </div>
            </div>

            <div className="flex items-end justify-end mt-4">
              <button
                className="text-darkBlue font-semibold m-1 text-[14px] py-[12px] px-[18px] bg-[#6265ac1a] rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={handleConfirm}
              >
                {t("OK")}
              </button>
              <button
                className="text-darkpink font-semibold m-1 text-[14px] py-[12px] px-[18px] bg-[#c5316317] rounded-[5px] leading-[1] uppercase"
                onClick={handleCloseModal}
              >
                {t("CANCEL")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
