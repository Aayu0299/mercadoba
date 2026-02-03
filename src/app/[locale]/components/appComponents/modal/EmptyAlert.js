"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { icons } from "../../commonComponents/Icons";
import { useDispatch } from "react-redux";
import { updateCartCount } from "@/app/redux/slices/authSlice";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";

export default function EmptyAlert({
  isModalOpen,
  setIsModalOpen,
  onSucess,
  messageKey,
}) {
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useDispatch();

  const handleOk = () => {
    dispatch(updateCartCount());
    setIsModalOpen(false);
    onSucess();
    router.push(ROUTES.MY_CARTLIST);
  };

  return (
    <div>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative">
            <div className="h-[50px] relative p-4">
              <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
                <div className="flex items-center justify-center w-20 h-20 text-red-600 text-5xl font-bold">
                  <icons.CiWarning size={120} />
                </div>
              </div>
            </div>
            <div className="text-center mt-10 p-4">
              <h2 className="text-[24px] font-semibold my-[5px] text-lightBlackText"></h2>
              <p className="text-[15px] font-normal text-slateGray">
                {t(messageKey)}
              </p>
              <p className="text-[15px] font-normal text-slateGray"></p>
            </div>
            <div className="flex justify-end p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleOk}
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
