"use client";
import React from "react";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { updateDisputeInfo } from "@/app/services/APIClient";
import { useSelector } from "react-redux";
import { disputeUpdate } from "@/app/utils/firebase/FirebaseServices";

const ResolveDisputeModal = ({
  resolveDisputeModalOpen,
  closeResolveDisputeModal,
  getOrderDetail,
  details,
  orderId,
}) => {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const authData = useSelector((state) => state?.auth);
  const userType = authData?.userInfo?.user_detail?.user_type;

  const handleUpdateInfo = async () => {
    const postData = new FormData();
    postData.append("order_id", details.orderID);
    postData.append(
      "favour_of",
      userType == "seller" ? details.ordered_by_user_id : details?.seller_id
    );
    postData.append("user_type", userType == "seller" ? "buyer" : "seller");
    try {
      setLoading(true);
      const response = await updateDisputeInfo(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "Success");
        getOrderDetail(orderId);
        closeResolveDisputeModal();

        const disputeData = response?.data?.dispute_data;
        const chatData = {
          closed: 1,
          closed_timestamp: Date.now(),
          favour_of: disputeData?.favour_of,
          favour_of_user_type: disputeData?.favour_of_user_type,
          resloved_by: disputeData?.resolve_by, // Fixed spelling
          resloved_of_user_type: disputeData?.resolve_by_type, // Fixed spelling
          dispute_by: disputeData?.dispute_by,
          dispute_order_id: details?.orderID,
        };

        if (disputeData?.dispute_by_user_type === "seller") {
          await disputeUpdate(details, chatData);
        } else {
          await disputeUpdate(details, chatData);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error("Error submitting question:", error);
      setLoading(false);
    }
  };

  return (
    <div>
      {resolveDisputeModalOpen && (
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
              <h2 className="text-[15px] font-semibold my-[5px] text-lightBlackText">
                {t("SURE_RESOLVE_DISPUTE")}
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={closeResolveDisputeModal}
              >
                {t("CANCEL")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleUpdateInfo}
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

export default ResolveDisputeModal;
