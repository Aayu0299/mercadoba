"use client";

import { useTranslations } from "next-intl";
import React from "react";

export default function PickupAddressModal({
  isPickup,
  setPickup,
  productData,
}) {
  const t = useTranslations();

  return (
    <div>
      {isPickup && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[600px] rounded-[15px] my-7 mx-auto">
            {/* Modal Header */}
            <h3 className="text-[20px] font-semibold p-[15px] border-b border-greyLightShade">
              {" "}
              {t("PICKUP_ADDRESS")}
            </h3>

            {/* Modal Content */}
            <div className="p-4">
              <div className="border border-whitesh overflow-auto rounded-md">
                {productData?.pickup_options &&
                productData?.pickup_options?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-3 py-4">
                    {productData?.pickup_options?.map((option) => (
                      <div
                        key={option?.warehouseData.wa_id}
                        className="border border-[#e8e8e8] rounded-[5px] p-[15px] hover:shadow-[0px_0px_7px_#0000001a] cursor-pointer transition-transform duration-300 ease-in-out hover:scale-105"
                      >
                        <div className="flex-grow">
                          <p className="text-[13px] text-lightGrayShade">
                            {t("CONTACT_DETAIL")}{" "}
                            <span className="text-sm font-semibold text-darkBlue break-words">
                              {option?.name}
                            </span>
                          </p>
                          <p className="text-[13px] text-lightGrayShade">
                            {t("ADDRESS")} :{" "}
                            <span className="text-sm font-semibold text-darkBlue break-words">
                              {option?.warehouseData.warehouse_address},{" "}
                              {option?.warehouseData.city},{" "}
                              {option?.warehouseData.country},{" "}
                              {option?.warehouseData.zip_code}
                            </span>
                          </p>
                          <p className="text-[13px] text-lightGrayShade">
                            {t("PROVINCE")} :{" "}
                            <span className="text-sm font-semibold text-darkBlue break-words">
                              {option.name}
                            </span>
                          </p>
                          <p className="text-[13px] text-lightGrayShade">
                            {t("MUNICIPALITY")} :{" "}
                            <span className="text-sm font-semibold text-darkBlue break-words">
                              {option.warehouseData.municipalities}
                            </span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  ""
                )}
              </div>
            </div>

            <div className="p-4 text-end border border-borderGrey">
              <button
                className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-4 py-2"
                onClick={() => setPickup(false)}
              >
                {t("CLOSE")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
