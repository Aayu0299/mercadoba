"use client";

import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import { AmountRequestDelete } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useEffect, useState } from "react";

//-------function for header icons-------------
export default function WithDrawCancelModal({
  isCancelModalOpen,
  closeCancelModal,
  fetchWalletList,
  requestId,
  getWalletAmountData,
}) {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const [zoomIn, setZoomIn] = useState(false); // State to control zoom effect

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isCancelModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isCancelModalOpen]);

  // Zoom out effect when clicked outside the modal
  const handleClickOutside = (e) => {
    // Prevent zoom effect if clicking inside modal-content or on any button inside it
    if (e.target.closest(".modal-content") && !e.target.closest("button")) {
      return;
    }

    setZoomIn(true); // Zoom in

    // Automatically zoom out after 1 second
    setTimeout(() => {
      setZoomIn(false);
    }, 1000);
  };

  // function for handle delete request
  const handleRequest = async () => {
    const postData = new FormData();
    postData.append("request_id", requestId);
    try {
      setLoading(true);
      const response = await AmountRequestDelete(postData);
      if (response?.status === "success") {
        getWalletAmountData();
        closeCancelModal();
        fetchWalletList();
      }
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isCancelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={handleClickOutside}
        >
          <div
            className={`modal-content bg-white w-full max-w-[500px] rounded-[5px] shadow-lg  transform transition-transform duration-500 ease-in-out ${
              zoomIn ? "scale-95" : "scale-90"
            }`}
          >
            <div className="flex justify-between items-center border-b border-borderGrey text-left">
              <h3 className="text-[18px] font-semibold text-black px-5 py-4">
                {t("CONFIRM")}
              </h3>
              <icons.ImCross
                onClick={closeCancelModal}
                className="mr-[20px] text-[10px] text-lightGray"
              />
            </div>

            <div className="border-b border-borderGrey text-left">
              <p className="text-[16px] font-normal text-blackShade px-5 py-4">
                {t("SURE_CANCEL_REQUEST")}
              </p>
            </div>
            <div className="flex justify-end space-x-3 px-5 py-5">
              <button
                className="bg-accountGray text-white font-semibold py-2 px-4 rounded-lg hover:bg-accountGray transition-transform duration-500 transform hover:scale-x-95"
                onClick={closeCancelModal}
              >
                {t("CANCEL")}
              </button>
              <button
                className="bg-blueShade text-white font-semibold py-2 px-4 rounded-lg hover:bg-blueShade transition-transform duration-500 transform hover:scale-x-95"
                onClick={handleRequest}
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
