"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { PRODUCT_OFFER_ACTION } from "@/app/utils/Constant";

//-------function for header icons-------------
export default function CounterOfferModal({
  isOfferModalOpen,
  closeOfferModal,
  handleOfferAction,
  selectedProduct,
  offer_id,
}) {
  const t = useTranslations();
  const [counterPrice, setCounterPrice] = useState("");
  const [error, setError] = useState("");

  const handleCounterSubmit = () => {
    if (!counterPrice) {
      setError(t("PLEASE_ENTER_COUNTER_PRICE"));
      return;
    }
    if (!counterPrice || parseFloat(counterPrice) == 0) {
      setError(t("COUNTER_PRICE_NOT"));
      return;
    }
    if (counterPrice && selectedProduct) {
      handleOfferAction(
        selectedProduct.offer_id ? selectedProduct.offer_id : offer_id,
        PRODUCT_OFFER_ACTION.COUNTER,
        counterPrice
      );
      setCounterPrice("");
      setError("");
      closeOfferModal();
    }
  };

  return (
    <div>
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div
            className="bg-white w-full max-w-[320px] sm:max-w-[520px] rounded-[15px] relative"
            style={{ maxHeight: "90vh", overflowY: "auto" }}
          >
            <div className="h-[100px] w-[100px] bg-[#6265ac0f] rounded-full flex justify-center items-center mx-auto mt-5">
              <Image
                src={images.directPay}
                alt="Modal Background"
                className="w-[50px] h-[50px]"
              />
            </div>

            <div className="text-center  p-7">
              <h2 className="text-[28px] font-semibold my-[5px] text-blackShade">
                {t("MAKE_OFFER_COUNTER")}
              </h2>

              <div className="mt-6 space-y-4">
                <div className="my-[15px] flex justify-between items-center bg-whites py-[14px] px-[12px] rounded-[10px]">
                  <p className="text-[18px] font-medium text-blackShade">
                    {t("PRODUCT_PRICE")}
                  </p>
                  <h2 className="text-[18px] font-medium text-darkBlue">
                    {selectedProduct?.offer_price_with_admin_commission &&
                    parseInt(
                      selectedProduct?.offer_price_with_admin_commission
                    ) != 0 &&
                    parseFloat(selectedProduct?.discount_percent) > 0 &&
                    parseInt(selectedProduct?.offer_start_end) == 1 ? (
                      <>
                        {`${selectedProduct?.currency_symbol}${selectedProduct?.offer_price_with_admin_commission}`}
                      </>
                    ) : (
                      `${selectedProduct?.currency_symbol}${selectedProduct?.selling_price}`
                    )}
                  </h2>
                </div>

                <div className="my-[15px] flex justify-between items-center bg-whites py-[14px] px-[12px] rounded-[10px]">
                  <p className="text-[18px] font-medium text-blackShade">
                    {t("QUANTITY")}
                  </p>
                  <h2 className="text-[18px] font-medium text-darkBlue">
                    {selectedProduct.offer_quantity ||
                      selectedProduct?.buyer_details?.quantity}
                  </h2>
                </div>

                <div className="my-[15px] flex justify-between items-center bg-whites py-[14px] px-[12px] rounded-[10px]">
                  <p className="text-[18px] font-medium text-blackShade">
                    {t("TOTAL_PRICE")} :
                  </p>
                  <h2 className="text-[18px] font-medium text-darkBlue">
                    {selectedProduct?.offer_price_with_admin_commission &&
                    parseInt(
                      selectedProduct?.offer_price_with_admin_commission
                    ) != 0 &&
                    parseFloat(selectedProduct?.discount_percent) > 0 &&
                    parseInt(selectedProduct?.offer_start_end) === 1 ? (
                      <>
                        {`${selectedProduct?.currency_symbol}${parseFloat(
                          selectedProduct?.offer_price_with_admin_commission
                        ).toFixed(2)}`}
                      </>
                    ) : (
                      `${selectedProduct?.currency_symbol}${parseFloat(
                        selectedProduct?.selling_price
                      ).toFixed(2)}`
                    )}
                  </h2>
                </div>

                <div className="my-[15px] flex justify-between items-center bg-whites py-[14px] px-[12px] rounded-[10px]">
                  <p className="text-[18px] font-medium text-blackShade">
                    {t("OFFER_PRICE")} :
                  </p>
                  <h2 className="text-[18px] font-medium text-darkBlue">
                    {selectedProduct?.product_offer_price &&
                    parseInt(selectedProduct?.product_offer_price) != 0 &&
                    parseFloat(selectedProduct?.discount_percent) > 0 &&
                    parseInt(selectedProduct?.offer_start_end) === 1 ? (
                      <>
                        {`${selectedProduct?.currency_symbol}${parseFloat(
                          selectedProduct?.product_offer_price
                        ).toFixed(2)}`}
                      </>
                    ) : (
                      `${selectedProduct?.currency_symbol}${parseFloat(
                        selectedProduct?.product_offer_price ||
                          selectedProduct?.buyer_details?.product_offer_price
                      ).toFixed(2)}`
                    )}
                  </h2>
                </div>

                <div className="text-center mt-2 flex flex-col justify-between items-center">
                  <p className="text-[14px] font-medium text-lightBlack w-full text-left ">
                    {t("COUNTER_PRICE")}
                  </p>
                  <input
                    type="text"
                    placeholder={t("ENTER_COUNTER_PRICE")}
                    value={counterPrice}
                    onChange={(e) => {
                      let value = e.target.value;

                      // Match only numbers with optional decimal (7 digits before decimal, max 2 after)
                      const regex = /^\d{0,7}(\.\d{0,2})?$/;

                      if (regex.test(value) || value === "") {
                        setCounterPrice(value);
                        setError("");
                      }
                    }}
                    className="focus:outline-none w-full pl-2 border border-whitesh h-[50px] rounded-[8px] text-blackTxt text-[14px] bg-white font-normal leading-[1.5] px-4"
                  />

                  {error && (
                    <p className="text-red-500 text-[13px] font-medium mt-1 text-left w-full">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end  p-3 ">
              <button
                className="text-darkBlue border border-darkBlue font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-white rounded-[25px] leading-[1] tracking-[0.05em] transition-transform duration-500 transform hover:scale-x-95"
                onClick={() => {
                  setError("");
                  closeOfferModal();
                  setCounterPrice("");
                }}
              >
                {t("CANCEL")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-darkBlue rounded-[25px] leading-[1] transition-transform duration-500 transform hover:scale-x-95 "
                onClick={handleCounterSubmit}
              >
                {t("SUBMIT")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
