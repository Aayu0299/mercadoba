import { useLoader } from "@/app/contexts/LoaderContext";
import { restoreDeletedProduct } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

export default function SaveDelProductModal({
  isSaveDelModalOpen,
  closeSaveDelModal,
  fetchList,
  productID,
  setIsDeleteModal,
  handleDelete,
}) {
  const t = useTranslations();
  const { setLoading } = useLoader();

  const handleRestore = async () => {
    if (!productID) return;

    try {
      setLoading(true);
      const postData = { status: 1 };
      const response = await restoreDeletedProduct(postData, productID);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        closeSaveDelModal(false);
        setIsDeleteModal(false);
        fetchList();
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isSaveDelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative">
            <div className="h-[50px] relative p-4">
              <div className="absolute bottom-[-65px] left-[38%] bg-white p-3 rounded-lg">
                <div className="flex items-center justify-center w-20 h-20 border-4 border-[#facea8] rounded-full text-[#f8bb86] text-5xl font-bold">
                  !
                </div>
              </div>
            </div>
            <div className="text-center mt-10 p-4">
              <h2 className="text-[24px] font-semibold my-[5px] text-lightBlackText">
                {t("SAVE_RECENT")}
              </h2>
              <p className="text-[15px] font-normal text-slateGray">
                {t("CONF_SAVE_RECENT")}
              </p>
              <p className="text-[15px] font-normal text-slateGray"></p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={handleDelete}
              >
                {t("NO_CONFIRM_DELETE")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleRestore}
              >
                {t("YES_SAVE")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
