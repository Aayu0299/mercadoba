"use client";

import Image from "next/image";
import React, { useEffect } from "react";
import { images } from "../commonComponents/Images";
import { useTranslations } from "next-intl";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";

const Confirmation = () => {
  const t = useTranslations();
  const router = useRouter();
  // const orderDetail = JSON.parse(localStorage.getItem("orderConfirmation"));
  let orderDetail = null;

  try {
    const storedData = localStorage.getItem("orderConfirmation");
    if (storedData) {
      orderDetail = JSON.parse(storedData);
    }
  } catch (error) {
    console.error("Error parsing orderConfirmation:", error);
  }

  const navigateToHome = () => {
    router.push(ROUTES.HOME);
  };

  useEffect(() => {
    localStorage.setItem("orderConfirmation", "");
  }, []);

  return (
    <div>
      <div className="min-h-screen bg-gray-100 flex flex-col items-center">
        <div className="mb-10 mt-12 bg-white rounded-lg shadow-[0px_0px_10px_rgba(0,0,0,0.14)] p-8 max-w-[635px] w-full text-center">
          <div className="flex justify-center mb-5">
            <Image
              src={images.orderConfirmImage}
              width={100}
              height={100}
              alt=""
              className="mr-[8px] w-[100px] animated tada"
            />
          </div>
          <h1 className="text-[22px] font-bold mb-2 text-blackTxt">
            {t("ORDER_CONFIRMED")}
          </h1>
          <p className="text-[15px] font-normal mb-2 text-lightBlack break-words max-w-[350px] m-auto">
            {t("ORDER_PLACED_SUCCESS")}
          </p>
          <div className="text-center mb-4">
            {Array.isArray(orderDetail) && orderDetail?.length > 0 ? (
              orderDetail?.map((order, index) => {
                return (
                  <div key={index} className="my-3">
                    <p className="text-[15px] font-normal text-lightBlack">
                      {t("ORDER_ID")}
                    </p>
                    <span className="text-blackShade text-[16px] font-medium">
                      #{order.order_number}
                    </span>
                    <p className="text-[15px] font-normal text-lightBlack">
                      {t("ORDER_AMOUNT")}
                    </p>
                    <span className="text-blackShade text-[16px] font-medium">
                      {order.currency_symbol}
                      {order.total_amount}
                    </span>
                  </div>
                );
              })
            ) : (
              <p>{t("NO_ORDER_DATAILS")}</p>
            )}
          </div>

          <button
            className="transition-transform duration-500 transform hover:scale-x-95 text-white text-[15px] py-[15px] px-[16px] font-normal bg-darkBlue rounded-[25px] relative leading-[1] inline-block tracking-[0.05em] mb-3"
            onClick={navigateToHome}
          >
            {t("CONTINUE_SHOPPING")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;
