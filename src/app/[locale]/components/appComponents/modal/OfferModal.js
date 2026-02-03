"use client";

import { useTranslations } from "next-intl";
import { memo, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { postProductOffer } from "@/app/services/APIClient";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import Toster from "@/app/utils/Toaster";

//-------function for header icons-------------

function OfferModal({ isOfferModalOpen, closeOfferModal, productData, count }) {
  const t = useTranslations();
  const { setLoading } = useLoader();

  const [offerPrice, setOfferPrice] = useState("");

  const productVariantID = productData.variant_list?.[0]?.productVariantID;

  const handleSubmit = async () => {
    if (!offerPrice) {
      return;
    }

    if (parseFloat(offerPrice) === 0) {
      Toster(t("OFFER_PRICE_CANNOT_BE_ZERO"), "error");

      return;
    }

    const postData = new FormData();
    postData.append("offer_price", offerPrice);
    postData.append("product_variant_id", productVariantID || "");
    postData.append("product_id", productData?.productID);
    postData.append("feature_image", productData.feature_image_url || "");
    postData.append("product_variant_price", productData.selling_price || "");
    postData.append("seller_id", productData.seller_id);
    postData.append("product_counter_price", "");
    postData.append("quantity", count || "");
    postData.append("user_province", "0");

    try {
      setLoading(true);
      const response = await postProductOffer(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        setOfferPrice("");
        closeOfferModal();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isOfferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[450px] rounded-[15px] relative">
            {/* Modal Header */}
            <div className="h-[80px] relative p-4">
              <Image
                src={images.modalBg}
                alt="Modal Background"
                className="w-full h-[80px] object-cover rounded-t-[15px]"
              />
              {/* Discount Image */}
              <div className="absolute bottom-[-65px] left-[40%] bg-white p-3 rounded-[15px] ">
                <Image
                  src={images.discountImg}
                  alt="Discount Icon"
                  className="max-w-[60px] animate-spin "
                  style={{ animationDuration: "8s" }}
                />
              </div>
            </div>

            {/* Modal Content */}
            <div className="text-center mt-10 p-4">
              <h2 className="text-[22px] font-semibold my-[5px] text-blackTxt">
                {t("MAKE_OFFER")}
              </h2>
              <p className="text-[14px] font-normal text-slateGray">
                {t("OFFER_TEXT")}
              </p>

              <div className="mt-4 space-y-4">
                {/* Product Price */}
                <div className="flex justify-between items-center">
                  <p className="text-base text-grey">{t("PRODUCT_PRICE")}</p>
                  <h2 className="text-xl font-semibold text-blackTxt">
                    {productData?.offer_selling_price &&
                    parseInt(productData?.offer_selling_price) != 0 &&
                    parseFloat(productData?.discount_percent) > 0 &&
                    parseInt(productData?.offer_start_end) === 1 ? (
                      <>
                        {`${productData?.currency_symbol}${productData?.offer_selling_price}`}
                      </>
                    ) : (
                      `${productData?.currency_symbol}${productData?.selling_price}`
                    )}
                  </h2>
                </div>

                {/* Quantity */}
                <div className="flex justify-between items-center">
                  <p className="text-base text-grey">{t("QUANTITY")}</p>
                  <h2 className="text-xl font-semibold text-blackTxt">
                    {count}
                  </h2>
                </div>

                {/* Total Price */}
                <div className="flex justify-between items-center">
                  <p className="text-base text-grey">{t("TOTAL_PRICE")} :</p>
                  <h2 className="text-xl font-semibold text-blackTxt">
                    {productData?.offer_selling_price &&
                    parseInt(productData?.offer_selling_price) != 0 &&
                    parseFloat(productData?.discount_percent) > 0 &&
                    parseInt(productData?.offer_start_end) === 1 ? (
                      <>
                        {`${productData?.currency_symbol}${(
                          parseFloat(productData?.offer_selling_price) * count
                        ).toFixed(2)}`}
                      </>
                    ) : (
                      `${productData?.currency_symbol}${(
                        parseFloat(productData?.selling_price) * count
                      ).toFixed(2)}`
                    )}
                  </h2>
                </div>

                <div className="text-center mt-2 flex flex-col justify-between items-center">
                  <p className="text-base font-normal text-blackShade w-full text-left mb-4">
                    {t("OFFER_PRICE")}
                  </p>
                  <input
                    type="number"
                    placeholder={t("ENTER_OFFER")}
                    value={offerPrice}
                    onChange={(e) => {
                      const value = e.target.value;

                      // Allow empty input or valid numbers with up to two decimal places
                      if (
                        value === "" || // Allow clearing the input
                        (/^[0-9]*\.?[0-9]{0,2}$/.test(value) &&
                          parseFloat(value) <= 9999999.99)
                      ) {
                        setOfferPrice(value);
                      }
                    }}
                    className="w-full pl-2 border border-whitesh h-[50px] rounded-[8px] text-blackTxt text-[14px] bg-white font-normal leading-[1.5] px-4"
                    max="9999999.99"
                    step="0.01"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end border-t border-borderGrey p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-dimGray rounded-[25px] leading-[1] tracking-[0.05em]"
                onClick={closeOfferModal}
              >
                {t("CANCEL")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-darkBlue rounded-[25px] leading-[1] "
                onClick={handleSubmit}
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

export default memo(OfferModal);
