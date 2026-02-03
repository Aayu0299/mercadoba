"use client";
import { useLoader } from "@/app/contexts/LoaderContext";
import { postDeductAmount } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

export default function CardVerifyModal({
  verifyModal,
  onClose,
  currentItemId,
  fetchCardList,
}) {
  const {
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const { setLoading } = useLoader();

  const [isAmount, setIsAmount] = useState("");

  const onSubmit = async () => {
    if (!isAmount) {
      Toster(t("AMOUNT_ERROR"), "error");
      return;
    }

    const postData = new FormData();
    postData.append("card_id", currentItemId);
    postData.append("verify_amount", isAmount);

    try {
      setLoading(true);
      const response = await postDeductAmount(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        fetchCardList();
        reset();
        setIsAmount("");
        onClose();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {verifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[500px] rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            {/* Modal Header */}
            <div className="border-b">
              <h3 className="text-[clamp(20px,_3vw,_15px)] font-semibold text-black p-[15px]">
                {t("CARD_VERIFICATION")}
              </h3>
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="p-4 border-b">
                <p className="text-[1rem] font-normal leading-normal text-blackShade mb-4">
                  {t("AMOUNT_VERIFY_TXT")}
                </p>

                <div className="text-center mt-2 mb-6 flex flex-col justify-between items-center ">
                  <p className="text-[14px] font-medium text-lightBlack w-full text-left mb-1">
                    {t("DEBDUCT_AMOUNT")}
                    <span className="text-red-500 font-bold">*</span>
                  </p>
                  <input
                    type="number"
                    placeholder={t("DEBDUCT_AMOUNT")}
                    value={isAmount}
                    onChange={(e) => {
                      const value = e.target.value;

                      if (
                        value === "" || // Allow clearing the input
                        (/^[0-9]*\.?[0-9]{0,2}$/.test(value) &&
                          parseFloat(value) <= 99999.99)
                      ) {
                        setIsAmount(value);
                      }
                    }}
                    className="w-full pl-2 border border-whitesh h-[50px] rounded-[8px] text-blackTxt text-[14px] bg-white font-normal leading-[1.5] px-4"
                    max="99999.99"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 p-3">
                <button
                  type="button"
                  className="text-white font-semibold text-[15px] py-[12px] px-[16px] bg-dimGray rounded-[25px] leading-[1] tracking-[0.05em]"
                  onClick={onClose}
                >
                  {t("CANCEL")}
                </button>
                <button
                  className="text-white font-semibold text-[15px] py-[12px] px-[16px] bg-darkBlue rounded-[25px] leading-[1] "
                  type="submit"
                >
                  {t("VERIFY")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
