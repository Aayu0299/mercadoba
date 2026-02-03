"use client";
import React, { useCallback, useState } from "react";
import { useElements, useStripe } from "@stripe/react-stripe-js";
import { useSelector } from "react-redux";
import { IoMdCloseCircle } from "react-icons/io";
import Toster from "@/app/utils/Toaster";
import { fetchAddCart, fetchCartPay } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useTranslations } from "next-intl";
import { CardElement } from "@stripe/react-stripe-js";
import { images } from "../../commonComponents/Images";
import Image from "next/image";

export default function StripePayModal({
  isOpens,
  closedModal,
  setStripeCardId,
  appendNewCard,
}) {
  const stripe = useStripe();
  const elements = useElements();
  const userInfo = useSelector((state) => state.auth.userInfo);

  const { setLoading } = useLoader();
  const t = useTranslations();

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [zipCode, setZipCode] = useState("");

  const SaveCardDb = useCallback(
    async (card) => {
      const postData = new FormData();

      postData.append("stripe_card_id", card?.id || "");
      postData.append(
        "card_holder_name",
        userInfo?.user_detail?.full_name || ""
      );
      postData.append("card_last_4_digits", card?.last4 || "");
      postData.append("card_expiry_month", card?.exp_month || "");
      postData.append("card_expiry_year", card?.exp_year || "");
      postData.append("card_brand_type", card?.brand || "");

      try {
        setLoading(true);
        const response = await fetchCartPay(postData);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          const newCard = response?.data?.card_info;
          if (newCard) {
            appendNewCard?.(newCard);
            closedModal();
            setZipCode("");
          }
        }
      } catch (error) {
        console.error("SaveCardDb error", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, userInfo, appendNewCard, closedModal]
  );

  const addcart = useCallback(
    async (tokenStripe) => {
      const postData = new FormData();
      postData.append("sourceId", tokenStripe);

      try {
        const response = await fetchAddCart(postData);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          const cardInfo = response?.data?.card_detail;
          setStripeCardId(cardInfo?.id);
          localStorage.setItem("stripeCardId", cardInfo?.id);
          await SaveCardDb(cardInfo);
          closedModal();
          setIsLoading(false);
        } else {
          Toster(response?.message, "error");
        }
      } catch (error) {
        console.error("addcart error", error);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [setLoading, SaveCardDb]
  );

  const handleSubmit = async () => {
    if (!stripe || !elements) return;

    if (!zipCode.trim() || zipCode.length < 5) {
      setErrorMessage(t("ZIP_CODE_REQUIRED"));
      return;
    }

    setIsLoading(true);
    const cardElement = elements.getElement(CardElement);

    // const cardNumberElement = elements.getElement(CardNumberElement);

    try {
      // const { error, token } = await stripe.createToken(cardNumberElement);
      const { error, token } = await stripe.createToken(cardElement, {
        address_zip: zipCode,
      });

      if (error) {
        Toster(error.message, "error");
        setIsLoading(false);
      } else if (token) {
        addcart(token.id);
      }
    } catch (err) {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isOpens && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg max-w-[22rem] sm:max-w-md w-full relative">
            <div className="flex justify-between items-center mb-4 border-b p-4">
              <h2 className="text-lg font-semibold">{t("ADD_CARD")}</h2>
              <IoMdCloseCircle
                className="text-xl cursor-pointer"
                onClick={closedModal}
              />
            </div>

            <div className="space-y-6 p-4">
              <div>
                <label className="text-[14px] font-medium text-slateGray mb-1 block">
                  {t("CARD_DETAILS")}{" "}
                  <span className="text-red-500 font-bold">*</span>
                </label>
                <div className="border rounded-md p-2">
                  <CardElement
                    className="card-input"
                    options={{
                      style: {
                        base: {
                          fontSize: "16px",
                          color: "#32325d",
                          "::placeholder": {
                            color: "#aab7c4",
                          },
                        },
                        invalid: {
                          color: "#fa755a",
                          iconColor: "#fa755a",
                        },
                      },
                      hidePostalCode: true,
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="text-[14px] font-medium text-slateGray mb-1 block">
                  {t("ZIP_CODE")}{" "}
                  <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Allow only digits and limit to 5 characters
                    if (/^\d{0,6}$/.test(value)) {
                      setZipCode(value);
                      setErrorMessage("");
                    }
                  }}
                  maxLength={6}
                  className="w-full border rounded-md p-2"
                  placeholder={t("ZIP_CODE")}
                />
              </div>

              {errorMessage && (
                <div style={{ color: "red" }}>{errorMessage}</div>
              )}

              <div className="">
                <p className="text-xs text-textGrey font-medium pb-2">
                  {t("SAVE_PAYMENT")}
                </p>
                <Image
                  src={images.cards}
                  alt=""
                  className="max-w-[170px] mb-[10px]"
                />
              </div>
              <button
                onClick={handleSubmit}
                className={`w-full py-2 !mt-6 rounded-md transition 
    ${
      isLoading || zipCode.length < 5
        ? "bg-gray-400 text-white cursor-not-allowed"
        : "bg-darkBlue text-white"
    }`}
                disabled={isLoading || zipCode.length < 5}
              >
                {isLoading ? t("PROCESSING") : t("ADD")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
