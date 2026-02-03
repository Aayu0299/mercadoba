"use client";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { cancelMyOrder } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useSelector } from "react-redux";

const OrderCancelModal = ({
  cancelModalOpen,
  closeCancelModal,
  orderNumber,
  orderID,
  fetchMyOrder,
  getOrderDetail,
  setIsOrderCancelled,
}) => {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const authData = useSelector((state) => state?.auth);
  const userType = authData?.userInfo?.user_detail?.user_type;

  // function for accept/reject order
  const handleOrder = async () => {
    const postData = new FormData();
    postData.append("order_id", orderID);
    postData.append("cancel_by", userType);
    postData.append("note", "");
    try {
      setLoading(true);
      const response = await cancelMyOrder(postData, orderID);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        closeCancelModal();
        if (fetchMyOrder) {
          fetchMyOrder();
        }
        if (getOrderDetail) {
          getOrderDetail(orderID);
          setIsOrderCancelled(true);
        }

        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {cancelModalOpen && (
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
                {t("ARE_YOU_SURE")}
              </h2>
              <p className="text-[15px] font-normal text-slateGray">
                {t("ARE_YOU_SURE_CANCEL")}
              </p>
              <p className="text-[15px] font-normal text-slateGray">
                {orderNumber}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={() => closeCancelModal()}
              >
                {t("CANCEL")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleOrder}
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

export default OrderCancelModal;
