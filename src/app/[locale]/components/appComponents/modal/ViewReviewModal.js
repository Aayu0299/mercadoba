import React from "react";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";

const ViewReviewModal = ({ viewReviewModal, closeViewModal, details }) => {
  const t = useTranslations();
  return (
    <div>
      {viewReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[5px] relative">
            <div className=" mt-2 p-2">
              <h2 className="text-[22px] font-medium my-[5px] text-blackShade ">
                {t("VIEW_REVIEW")}
              </h2>
            </div>
            <div className="border-b border-borderGrey"></div>

            <p className="text-[15px] font-medium ml-4 p-2">{t("RATING")}</p>
            <div className="flex items-center ml-2 p-2">
              {[...Array(5)]?.map((_, index) => (
                <span key={index}>
                  {index < details?.rating.rating ? (
                    <icons.FaStar fill="#ecb715" width={22} />
                  ) : (
                    <icons.FaRegStar fill="#ecb715" width={22} />
                  )}
                </span>
              ))}
            </div>
            <div className="p-4 border-b border-borderGrey"></div>

            <div className="flex flex-wrap items-center justify-end p-3 ">
              <button
                className="text-blackShade font-normal m-1 text-[15px] py-[12px] px-[16px]rounded-[25px] leading-[1] tracking-[0.05em]"
                onClick={closeViewModal}
              >
                {t("CLOSE")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewReviewModal;
