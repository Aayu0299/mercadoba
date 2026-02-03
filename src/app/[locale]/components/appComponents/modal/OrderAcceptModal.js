"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { acceptNewOrder } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import CancelModal from "./CancelModal";
import { ORDER_ACTION_TYPE, ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import LicenceApprovedModal from "./LicenceApprovedModal";

const OrderAcceptModal = ({
  isModalOpen,
  closeOrderModal,
  orderNumber,
  actionType,
  orderID,
  fetchNewOrder,
  licenseStatus,
}) => {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [currentActionType, setCurrentActionType] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [licenceModalOpen, setLicenceModalOpen] = useState(false);

  const closeLicenceModal = () => {
    setLicenceModalOpen(false);
  };

  useEffect(() => {
    if (isModalOpen || licenceModalOpen) {
      setIsOpen(true);
    } else {
      setTimeout(() => setIsOpen(false), 500);
    }
  }, [isModalOpen, licenceModalOpen]);

  const openCancelModal = () => {
    setIsCancelModalOpen(true);
    setCurrentActionType(actionType);
  };

  const closeCancelModal = () => {
    setIsCancelModalOpen(false);
    closeOrderModal();
  };

  const getConfirmationText = () => {
    if (actionType == ORDER_ACTION_TYPE.ACCEPT) {
      return t("ACCEPT_CONFIRMATION");
    } else if (actionType == ORDER_ACTION_TYPE.REJECT) {
      return t("REJECT_CONFIRMATION");
    }
    return "";
  };

  const getButtonText = () => {
    if (actionType == ORDER_ACTION_TYPE.ACCEPT) {
      return t("ACCEPT_IT");
    } else if (actionType == ORDER_ACTION_TYPE.REJECT) {
      return t("REJECT_IT");
    }
    return "";
  };

  // function for accept/reject order
  const handleOrder = async () => {
    if (licenseStatus === "0" || licenseStatus === "2") {
      setLicenceModalOpen(true);
      return;
    }
    const postData = {
      status: actionType === ORDER_ACTION_TYPE.ACCEPT ? "1" : "0",
    };
    try {
      setLoading(true);
      const response = await acceptNewOrder(postData, orderID);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        router.push(ROUTES.SELLER_NEW_ORDER);
        fetchNewOrder();
        Toster(response?.message, "success");
        closeOrderModal();
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isModalOpen && !licenceModalOpen && (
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
                {getConfirmationText()}
              </p>
              <p className="text-[15px] font-normal text-slateGray">
                #{orderNumber}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-greyColorShade rounded-[5px] leading-[1] tracking-[0.05em]"
                onClick={() => openCancelModal(actionType)}
              >
                {t("NO_KEEP_UP")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-vividBlue rounded-[5px] leading-[1]"
                onClick={handleOrder}
              >
                {getButtonText()}
              </button>
            </div>
          </div>
        </div>
      )}
      {isCancelModalOpen && (
        <CancelModal
          isCancelModalOpen={isCancelModalOpen}
          closeCancelModal={closeCancelModal}
          actionType={currentActionType}
        />
      )}

      <LicenceApprovedModal
        isModalOpen={licenceModalOpen}
        closeLicenceModal={closeLicenceModal}
      />
    </div>
  );
};

export default OrderAcceptModal;
