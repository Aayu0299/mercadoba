"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getOrderDetailData } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import React, { memo, useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { icons } from "../../../commonComponents/Icons";
import {
  formatCurrencyWithMinus,
  formatCurrencyWithPlus,
  formatDateToSpanish,
  formatOrderNumber,
  formatPercentage,
  formatPhoneNumber,
  manageUndefined,
} from "../../../commonComponents/formateName";
import OrderAcceptModal from "../../modal/OrderAcceptModal";
import { ORDER_ACTION_TYPE, SHIPPING_TYPE } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import OrderCancelModal from "../../modal/OrderCancelModal";
import { managePlusSign } from "@/app/utils/manageConstant";

const OrderDetail = ({ slug }) => {
  const { setLoading } = useLoader();
  const router = useRouter();
  const t = useTranslations();
  const currentLocale = useLocale();
  const orderId = slug[0];
  const [details, setDetail] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(null);
  const [actionType, setActionType] = useState("");
  const [selectedOrderID, setSelectedOrderID] = useState(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  let pickupInfo = details?.cus_pickup_address_json;

  if (pickupInfo) {
    pickupInfo = JSON.parse(pickupInfo);
  }

  const openCancelModalModal = (orderNumber, orderID) => {
    setCancelModalOpen(true);
    setSelectedOrderID(orderID);
    setSelectedOrderNumber(orderNumber);
  };
  const closeCancelModal = () => {
    setCancelModalOpen(false);
    setSelectedOrderID(null);
    setSelectedOrderNumber(null);
  };

  const openOrderModal = (orderID, orderNumber, action) => {
    setSelectedOrderID(orderID);
    setSelectedOrderNumber(orderNumber);
    setActionType(action);
    setIsModalOpen(true);
  };

  const closeOrderModal = () => {
    setIsModalOpen(false);
    setSelectedOrderID(null);
    setSelectedOrderNumber(null);
    setActionType("");
  };

  // function for get new order detail
  const getOrderDetail = useCallback(
    async (orderId) => {
      try {
        setLoading(true);
        const response = await getOrderDetailData(orderId);
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setDetail(response?.data?.order_detail);
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading]
  );

  useEffect(() => {
    if (orderId) {
      getOrderDetail(orderId);
    }
  }, [orderId, getOrderDetail]);

  const handleChatOpen = (order) => {
    const orderDetailUrl = `/seller/chat/order/${order.orderID}/${order.ordered_by_user_id}`;
    router.push(orderDetailUrl);
  };

  return (
    <div className="bg-white py-10 ">
      <div className="commonPadding desktop:mt-0 mt-8 sm:mt-8 md:mt-8 lg:mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 gap-6 h-fit flex flex-col justify-between ">
            <div className="checkoutpage-custom-card ">
              <div className="flex items-center justify-between gap-2 pt-[15px] pb-[0px] p-[20px]">
                <div className="w-10 h-10 bg-lightPastelBlue flex items-center justify-center rounded-full text-[20px] text-darkBlue mr-2">
                  <icons.LiaCopySolid />
                </div>
                <div className="flex-1">
                  <p className="text-darkBlue text-[18px] font-medium">
                    {t("ORDER")} {formatOrderNumber(details.number)}
                  </p>
                  <p className="text-blackTxt text-[15px] font-normal">
                    {t("ORDER_PLACED_DATE")}{" "}
                    {formatDateToSpanish(
                      details.create_date?.split(" - ")[0],
                      currentLocale
                    )}
                  </p>
                </div>
                <div className="mt-[3px] flex items-center justify-center rounded-full text-[16px] text-darkBlueShade font-bold">
                  {t("ORDER_PLACED")}
                </div>
              </div>
              <div className="mt-3 border-b border-greyLightShade"></div>
              <div className="p-4 flex w-full mb-4">
                <div className="w-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-2">
                  <div className="w-[120px] md:w-[120px] h-[120px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white border border-greyLightShade flex items-center justify-center overflow-hidden">
                    {details.item_image && (
                      <Image
                        src={details.item_image}
                        alt="product"
                        height={120}
                        width={120}
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 relative !ml-0 sm:!ml-4">
                    <div className="flex justify-between">
                      <h4
                        className="max-w-[400px] font-bold text-[20px] text-blackTxt"
                        style={{
                          wordBreak: "break-word",
                          overflowWrap: "break-word",
                        }}
                      >
                        {details?.item_name}
                      </h4>

                      <p className="text-[16px] font-bold text-darkBlue mt-2">
                        {parseInt(details?.payment_type) == 7
                          ? t("CREDIT")
                          : ""}
                      </p>
                    </div>

                    <p className="text-[15px] font-normal text-blackTxt mt-1">
                      {t("BRAND")} :{" "}
                      <span>
                        {details?.product && details.product.length > 0
                          ? details.product[0]?.brand_name
                          : ""}
                      </span>
                    </p>

                    <p className="text-[14px] font-semibold text-darkpink bg-[#c5316321] px-[15px] py-[4px] rounded-[25px] mt-2 inline-flex items-center max-w-[200px]">
                      {t("QUNATITY")}{" "}
                      <span className="ml-1">
                        {details?.product && details.product.length > 0
                          ? details.product[0]?.item_quantity
                          : ""}
                      </span>
                    </p>
                    <p className="text-[18px] text-darkBlue font-bold mt-2">
                      {details.currency_symbol}
                      {details.item_total}
                    </p>

                    {details?.is_deleted_buyer == 1 ? (
                      <div className="flex justify-end">
                        <button
                          className="w-[150px] sm:w-auto mr-2 text-[15px] font-medium text-darkRed px-4 py-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCancelModalModal(
                              details?.number,
                              details?.orderID
                            );
                          }}
                        >
                          {t("CANCEL")}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-row justify-end mt-3 ml-[128px] sm:ml-0 md:ml-![340px]">
                        <button
                          className="w-full sm:w-auto text-[16px] font-medium text-green px-2 py-2 rounded transition-transform duration-500 transform hover:scale-x-95 sm:hover:border-green "
                          onClick={(e) => {
                            openOrderModal(
                              details.orderID,
                              details.number,
                              ORDER_ACTION_TYPE.ACCEPT
                            );
                          }}
                        >
                          {t("ACCEPT_BUTTON")}
                        </button>
                        <button
                          className="w-full sm:w-auto text-[16px] font-medium text-darkRed px-2 py-2 rounded transition-transform duration-500 transform hover:scale-x-95 sm:hover:border-darkRed"
                          onClick={(e) => {
                            openOrderModal(
                              details.orderID,
                              details.number,
                              ORDER_ACTION_TYPE.REJECT
                            );
                          }}
                        >
                          {t("REJECTED_BUTTON")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Buyer Info Section */}
            <div className="checkoutpage-custom-card p-[15px]">
              <h2 className="text-[16px] font-semibold text-blackTxt">
                {t("BUYER_INFO")}
              </h2>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-[45px] h-[45px] rounded-[50px] border border-greyLightShade">
                    {details.buyer_image && (
                      <Image
                        src={details.buyer_image}
                        alt="product"
                        height={45}
                        width={45}
                        className="bg-cover w-[107px] rounded-full"
                      />
                    )}
                  </div>

                  <p className="text-[16px] font-semibold text-blackTxt">
                    {details?.full_name}
                  </p>
                </div>

                <div className="cursor-pointer w-[48px] h-[48px] bg-lightPastelBlue flex items-center justify-center rounded-full text-[28px] text-darkBlue">
                  <icons.LiaCommentDotsSolid
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChatOpen(details);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
              <div className="px-5 py-4 border-b border-borderLightGray flex justify-between items-center pb-4">
                <h3 className="text-[20px] text-blackTxt font-semibold">
                  {parseInt(details?.order_shipping_type) ===
                  SHIPPING_TYPE.PICKUP_TYPE
                    ? t("PICKUP_ADD")
                    : `${t("DELIVERY_ADD")} ${
                        parseInt(details?.order_shipping_type) ===
                        SHIPPING_TYPE.NATIONAL_TYPE
                          ? `(${t("NATIONAL_SHIPPING")})`
                          : `(${t("INTERNATIONAL_SHIPPING")})`
                      }`}
                </h3>
              </div>

              <div className="p-3 max-w-[360px]">
                <p className="text-base font-bold text-blackTxt mb-3">
                  {details.order_address?.name}
                </p>
                <p className="text-[14px] font-normal text-lightBlack mb-3 break-words overflow-hidden">
                  {details.order_address?.house_number} {""}
                  {details.order_address?.city} {""}
                  {details.order_address?.country}
                </p>
                <p className="text-[14px] font-semibold text-darkBlue mb-3">
                  <strong className="text-[13px] font-medium text-lightGrayShade">
                    {t("MOBILE")}
                  </strong>{" "}
                  {formatPhoneNumber(
                    details.order_address?.phone_dial_code,
                    details.order_address?.mobile_number
                  )}
                </p>
              </div>
            </div>

            {/*Pickup Info Section  */}
            {pickupInfo && (
              <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
                <div className="px-5 py-4 border-b border-borderLightGray flex justify-between items-center pb-4">
                  <h3 className="text-[20px] text-blackTxt font-semibold">
                    {t("ADD_PICKUP_INFO")}
                  </h3>
                </div>
                <div className="p-5">
                  <p className="text-[15px] font-bold  text-blackTxt">
                    {t("FULLNAME")} :{" "}
                    <span className="text-darkBlue font-normal">
                      {pickupInfo ? pickupInfo?.name : ""}
                    </span>
                  </p>
                  <p className="text-[15px] font-bold  text-blackTxt mt-2">
                    {t("MOBILE_NUMBER")} :{" "}
                    <span className="!text-darkBlue font-normal">
                      {pickupInfo?.phone_number
                        ? `${
                            pickupInfo?.dail_code
                              ? managePlusSign(pickupInfo?.dail_code) + " "
                              : ""
                          }${pickupInfo.phone_number}`
                        : ""}
                    </span>
                  </p>
                  <p className="text-[15px] font-bold  text-blackTxt mt-2">
                    {t("IDENTITY_NO")} :{" "}
                    <span className="!text-darkBlue font-normal">
                      {pickupInfo ? pickupInfo?.identity_number : ""}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Cart Total Section  */}
            <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
              <h3 className="text-[20px] text-blackTxt font-semibold p-3">
                {t("ORDER_SUMMARY")}
              </h3>
              <span className="block border-b border-borderLightGray w-100"></span>
              <div className="px-5 py-2">
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("SUB_TOTAL")}</span>
                  <span className="text-blackTxt font-semibold">
                    {details.currency_symbol}
                    {manageUndefined(details.item_total)}
                  </span>
                </div>

                {parseFloat(details.influencer_code_percentage) !== 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("REFERAL")}{" "}
                      <strong>
                        ({parseFloat(details?.influencer_code_percentage)}
                        %)
                      </strong>
                    </span>
                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        details.currency_symbol,
                        details.influencer_code_amount
                      )}
                    </span>
                  </div>
                )}

                {details?.apply_coupon_amount > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("COUPON_CODE")}{" "}
                      {details?.assign_coupon_amount > 0 ? "1" : ""} (
                      <strong>
                        {parseFloat(details?.apply_coupon_percentage)}%
                      </strong>
                      )
                    </span>

                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        details?.currency_symbol,
                        details?.apply_coupon_amount
                      )}
                    </span>
                  </div>
                )}

                {details?.assign_coupon_amount > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("COUPON_CODE")}{" "}
                      {details?.apply_coupon_amount > 0 ? "2" : ""} (
                      <strong>
                        {parseFloat(details?.assign_coupon_percentage)}%
                      </strong>
                      )
                    </span>

                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        details?.currency_symbol,
                        details?.assign_coupon_amount
                      )}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>
                    {t("TAX")} (
                    <strong>{formatPercentage(details.tax_percentage)}</strong>)
                  </span>

                  <span className="text-blackTxt font-semibold">
                    {formatCurrencyWithPlus(
                      details.currency_symbol,
                      details.tax_amount
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("SHIPPING_CHARGES")}</span>

                  <span className="text-blackTxt font-semibold">
                    {parseInt(details?.shipping_price) === 0
                      ? t("FREE")
                      : formatCurrencyWithPlus(
                          details?.currency_symbol,
                          details?.shipping_price
                        )}
                  </span>
                </div>

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("PROCESS_FEE")}</span>
                  <span className="text-blackTxt font-semibold">
                    {formatCurrencyWithPlus(
                      details.currency_symbol,
                      details.transaction_fee_flat
                    )}
                  </span>
                </div>

                <div className="mt-3 mb-3 flex justify-between text-[20px] font-semibold text-darkpink">
                  <span>{t("GRAND_TOTAL")}</span>
                  <span>
                    {details.currency_symbol}
                    {isNaN(parseFloat(details.grand_total)) ||
                    !details.grand_total
                      ? ""
                      : parseFloat(details.grand_total).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <OrderAcceptModal
        isModalOpen={isModalOpen}
        closeOrderModal={closeOrderModal}
        orderNumber={selectedOrderNumber}
        orderID={selectedOrderID}
        actionType={actionType}
      />
      <OrderCancelModal
        cancelModalOpen={cancelModalOpen}
        closeCancelModal={closeCancelModal}
        orderNumber={selectedOrderNumber}
        orderID={selectedOrderID}
      />
    </div>
  );
};

export default memo(OrderDetail);
