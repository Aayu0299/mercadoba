"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";

const LicenceApprovedModal = ({ isModalOpen }) => {
  const t = useTranslations();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      setIsOpen(true);
    } else {
      setTimeout(() => setIsOpen(false), 500);
    }
  }, [isModalOpen]);

  const navigateToLicenceApproved = () => {
    router.push(ROUTES.SELLER_ACCOUNT);
  };

  return (
    <div>
      {isModalOpen && (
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
            <div className="text-center mt-16 p-4">
              <p className="text-[15px] font-normal text-slateGray">
                {t("LICENCE_APPROVED_PARA")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={navigateToLicenceApproved}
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

export default LicenceApprovedModal;
