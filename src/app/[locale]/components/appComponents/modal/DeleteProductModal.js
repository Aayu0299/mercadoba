"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { deleteMyProduct } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import CancelModal from "./CancelModal";
import SaveDelProductModal from "./SaveDelProductModal";

export default function DeleteProductModal({
  isDeleteModal,
  setIsDeleteModal,
  productID,
  fetchList,
  source,
}) {

  const t = useTranslations();
  const { setLoading } = useLoader();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isSaveDelModalOpen, setIsSaveDelModalOpen] = useState(false);

  const closeCancelModal = () => {
    setIsCancelModalOpen(false);
    setIsDeleteModal(false);
  };

  const handleDelete = async () => {
    if (!productID) return;

    try {
      setLoading(true);
      const response = await deleteMyProduct(productID);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        setIsDeleteModal(false);
        setIsSaveDelModalOpen(false)
        fetchList();
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (source === "RecentDeleteProduct") {
      handleDelete(); // Call handleDelete if opened from RecentDeleteProduct
    } else if (source === "MyProducts") {
      setIsSaveDelModalOpen(true); // Open SaveDelProductModal if opened from MyProducts
    }
  };

  return (
    <div>
      {isDeleteModal && (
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
                {t("DEL_PRODUCT")}
              </h2>
              <p className="text-[15px] font-normal text-slateGray">
                {t("SURE_TO_DELETE")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={() => setIsCancelModalOpen(true)}
              >
                {t("NO_KEEP_UP")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleConfirm}
              >
                {t("CONFIRM_DELETE")}
              </button>
            </div>
          </div>
        </div>
      )}
      {isCancelModalOpen && (
        <CancelModal
          isCancelModalOpen={isCancelModalOpen}
          closeCancelModal={closeCancelModal}
        />
      )}
      {isSaveDelModalOpen && (
        <SaveDelProductModal
          isSaveDelModalOpen={isSaveDelModalOpen}
          closeSaveDelModal={() => setIsSaveDelModalOpen(false)}
          fetchList={fetchList}
          productID={productID}
          setIsDeleteModal={setIsDeleteModal}
          handleDelete={handleDelete}
        />
      )}
    </div>
  );
}
