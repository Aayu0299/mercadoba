"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import CancelBlockModal from "./CancelBlock";

const BlockUnblockChatModal = ({
  openModal,
  closeBlockModal,
  handleConfirm,
}) => {
  const t = useTranslations();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (openModal) {
      setIsOpen(true);
    } else {
      setTimeout(() => setIsOpen(false), 500);
    }
  }, [openModal]);

  const openCancelModal = () => {
    setIsCancelModalOpen(true);
  };

  const closeCancelModal = () => {
    setIsCancelModalOpen(false);
    closeBlockModal();
  };

  return (
    <div>
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div
            className={`bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative ${
              isOpen ? "scale-100 animate-boom" : "scale-90"
            }`}
          >
            <div className="h-[50px] relative p-4">
              <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
                <div className="flex items-center justify-center w-20 h-20 border-4 border-[#facea8] rounded-full text-[#f8bb86] text-5xl font-bold">
                  !
                </div>
              </div>
            </div>
            <div className="text-center mt-10 p-4">
              <h2 className="text-[24px] font-semibold my-[5px] text-lightBlackText">
                {t("ARE_YOU_SURE")}
              </h2>
              <p className="text-[15px] font-normal text-slateGray">
                {t("BLOCK_MODAL_TEXT")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={() => openCancelModal()}
              >
                {t("CANCEL_IT")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleConfirm}
              >
                {t("YES_SURE")}
              </button>
            </div>
          </div>
        </div>
      )}
      {isCancelModalOpen && (
        <CancelBlockModal
          isCancelModalOpen={isCancelModalOpen}
          closeCancelModal={closeCancelModal}
          titleText={t("BLOCK_IS_SAFE")}
        />
      )}
    </div>
  );
};

export default BlockUnblockChatModal;
