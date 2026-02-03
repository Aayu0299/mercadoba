"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getOrderDetailData } from "@/app/services/APIClient";
import { useLocale, useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { icons } from "../../../commonComponents/Icons";
import {
  formatCurrencyWithMinus,
  formatCurrencyWithPlus,
  formatDate,
  formatDateInText,
  formatOrderNumber,
  formatPercentage,
  formatPhoneNumber,
  manageUndefined,
} from "../../../commonComponents/formateName";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Image from "next/image";
import TrackingStatusModal from "../../modal/TrackingStatusModal";
import DisputeModal from "../../modal/DisputeModal";
import ResolveDisputeModal from "../../modal/ResolveDisputeModal";
import DisputeRaisedModal from "../../modal/DisputeRaisedModal";
import {
  DISPUTE_CLOSED,
  ORDER_DELIVERY_STATUS,
  PAYMENT_TYPE,
} from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { managePlusSign } from "@/app/utils/manageConstant";

const RejectOrderDetail = ({ slug }) => {
  const router = useRouter();
  const { setLoading } = useLoader();
  const currentLocale = useLocale();
  const t = useTranslations();
  const orderId = slug[0];
  const [details, setDetail] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [resolveDisputeModalOpen, setResolveDisputeModalOpen] = useState(false);
  const [disputeRaisedModal, setDisputeRaisedModal] = useState(false);

  let pickupInfo = details?.cus_pickup_address_json;

  if (pickupInfo) {
    pickupInfo = JSON.parse(pickupInfo);
  }

  const closeOrderModal = () => {
    setIsModalOpen(false);
  };

  const closeDisputeModal = () => {
    setDisputeModalOpen(false);
  };

  const closeResolveDisputeModal = () => {
    setResolveDisputeModalOpen(false);
  };

  const closeDisputeRaisedModal = () => {
    setDisputeRaisedModal(false);
  };

  // function for get my order detail
  const getOrderDetail = useCallback(
    async (orderId) => {
      try {
        setLoading(true);
        const response = await getOrderDetailData(orderId);
        if (response.status_code == STATUS_CODES.SUCCESS) {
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
    <div className="bg-white py-10 sm:mt-[-8px]">
      <div className="commonPadding">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 gap-6 h-fit flex flex-col justify-between ">
            <div className="checkoutpage-custom-card mt-4 md:mt-10">
              <div className="flex items-center justify-between pt-[15px] pb-[0px] p-[20px] flex-wrap sm:flex-nowrap">
                <div className="w-10 h-10 bg-lightPastelBlue flex items-center justify-center rounded-full text-[20px] text-darkBlue mr-2">
                  <icons.MdOutlineInventory2 />
                </div>
                <div className="flex-1">
                  <p className="text-darkBlue text-[18px] font-medium">
                    {t("ORDER")} {formatOrderNumber(details.number)}
                  </p>
                </div>
                <div className="text-center w-full sm:w-auto">
                  <button
                    className="bg-darkBlue hover:bg-white hover:text-darkBlue border border-darkBlue text-white text-base font-medium px-3 py-[6px] rounded cursor-pointer sm:px-6 sm:py-2"
                    onClick={() => setIsModalOpen(true)}
                  >
                    {t("TRACK_ORDER")}
                  </button>
                </div>
              </div>

              <div className="mt-4 border-b border-greyLightShade"></div>

              <div className="flex justify-between items-center p-3">
                <div className="flex items-center">
                  {!(
                    parseInt(details.current_status_number) ==
                      ORDER_DELIVERY_STATUS.ORDER_REJECTED ||
                    parseInt(details.current_status_number) ==
                      ORDER_DELIVERY_STATUS.ORDER_CANCELLED
                  ) &&
                    !parseInt(details.current_status_number) ==
                      ORDER_DELIVERY_STATUS.ORDER_DELIVERED && (
                      <div className="flex items-center">
                        <div className="w-10 h-10 text-[25px] text-lightBlack border border-gray-300 rounded-md flex items-center justify-center">
                          <icons.MdOutlineDirections />
                        </div>

                        <p className="ml-2 text-lightBlack font-medium text-[15px]">
                          {t("EXPECTED_DELIVERY")} {""}
                          {details.delivery_in}
                        </p>
                      </div>
                    )}
                </div>

                <p
                  className={`text-[16px] font-semibold pl-2 ${
                    parseInt(details.current_status_number) ==
                      ORDER_DELIVERY_STATUS.ORDER_REJECTED ||
                    parseInt(details.current_status_number) ==
                      ORDER_DELIVERY_STATUS.ORDER_CANCELLED
                      ? "text-red-500"
                      : parseInt(details.current_status_number) ==
                        ORDER_DELIVERY_STATUS.ORDER_DELIVERED
                      ? "text-green"
                      : "text-darkBlueShade"
                  }`}
                >
                  {formatDateInText(
                    details.current_status?.split(" - ")[0],
                    currentLocale
                  )}
                </p>
              </div>

              <div className="p-3 flex w-full mb-4">
                <div className="w-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-2">
                  <div className="w-[120px] md:w-[120px] h-[120px] shadow-[0px_0px_10px_3px_rgb(231_229_229)]  rounded-[10%] border border-greyLightShade flex items-center justify-center overflow-hidden">
                    {details.item_image && (
                      <Image
                        src={details.item_image}
                        alt="product"
                        height={120}
                        width={120}
                        className="object-cover rounded-[10%]"
                      />
                    )}
                  </div>
                  <div className="flex-1 relative !ml-0 sm:!ml-4">
                    <div className="flex justify-between">
                      <h4
                        className="font-bold text-[20px] text-blackTxt"
                        style={{
                          wordBreak: "break-word",
                          overflowWrap: "break-word",
                        }}
                      >
                        {details?.item_name}
                      </h4>

                      <p className="text-[16px] font-bold text-darkBlue">
                        {details?.payment_type == PAYMENT_TYPE.CREDIT_CARD_PAY
                          ? t("CREDIT")
                          : ""}
                      </p>
                    </div>

                    <p className="text-[15px] font-normal text-blackTxt mt-2">
                      {t("BRAND")} :{" "}
                      <span>
                        {details?.product && details.product.length > 0
                          ? details.product[0]?.brand_name
                          : ""}
                      </span>
                    </p>
                    <p className="text-[14px] font-medium text-darkpink mt-2 break-words">
                      {details?.products && details.products.length > 0
                        ? details.products[0]?.category_name
                        : ""}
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
                  </div>
                </div>
              </div>
            </div>

            <div className="checkoutpage-custom-card p-[15px]">
              <h2 className="text-[16px] font-semibold text-blackTxt">
                {t("BUYER_INFO")}
              </h2>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-[45px] h-[45px] rounded-[50%] border border-greyLightShade">
                    {details.buyer_image && (
                      <Image
                        src={details.buyer_image}
                        alt="product"
                        height={45}
                        width={45}
                        className="bg-cover w-[107px]"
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

          <div className="flex flex-col gap-5 lg:grid lg:col-span-5">
            <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
              <div className="px-5 py-4 border-b border-borderLightGray flex justify-between items-center pb-4">
                <h3 className="text-[20px] text-blackTxt font-semibold">
                  {parseInt(details?.order_shipping_type) === 3
                    ? t("PICKUP_ADD")
                    : `${t("DELIVERY_ADD")} ${
                        parseInt(details?.order_shipping_type) === 1
                          ? `(${t("NATIONAL_SHIPPING")})`
                          : `(${t("INTERNATIONAL_SHIPPING")})`
                      }`}
                </h3>
              </div>
              <div className="p-5">
                <p className="text-base font-bold text-blackTxt mb-3">
                  {details.order_address?.name}
                </p>
                <p className="text-[13px] font-normal text-slateGray mb-3">
                  {details.order_address?.house_number} {""}
                  {details.order_address?.city} {""}
                  {details.order_address?.country}
                </p>
                <p className="text-[14px] font-semibold text-darkBlue mb-3">
                  <strong className="text-[13px] font-medium text-lightGrayShade">
                    {t("MOBILE")}
                  </strong>{" "}
                  <span>
                    {formatPhoneNumber(
                      details.order_address?.phone_dial_code,
                      details.order_address?.mobile_number
                    )}
                  </span>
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

                {details.influencer_code_percentage > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("REFERRAL_CODE")}(
                      <strong>
                        {formatPercentage(details.influencer_code_percentage)}
                      </strong>
                      )
                    </span>
                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        details.currency_symbol,
                        details.influencer_code_amount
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
                    {formatCurrencyWithPlus(
                      details.currency_symbol,
                      details.shipping_price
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
                <div className="text-center mt-[20px]">
                  {details.dispute_show == 1 && details.favour_of == null && (
                    <button
                      className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded-[15px] cursor-pointer w-full transition-transform duration-500 transform hover:scale-x-95"
                      onClick={() => setDisputeModalOpen(true)}
                    >
                      {t("MAKE_DISPUTE")}
                    </button>
                  )}

                  {details.favour_of != null && (
                    <button
                      className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded-[15px] cursor-pointer w-full transition-transform duration-500 transform hover:scale-x-95"
                      onClick={() => setDisputeRaisedModal(true)}
                    >
                      {t("VIEW_DISPUTE")}
                    </button>
                  )}

                  {details.dispute_by_user_type == "seller" &&
                    details.current_status_number >=
                      ORDER_DELIVERY_STATUS.ORDER_APPROVED &&
                    details.is_deleted_buyer == "0" &&
                    details.favour_of != null &&
                    details.is_closed != DISPUTE_CLOSED.IS_CLOSED && (
                      <button
                        className="mt-5 bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded-[15px] cursor-pointer w-full transition-transform duration-500 transform hover:scale-x-95"
                        onClick={() => setResolveDisputeModalOpen(true)}
                      >
                        {t("RESOLVE_DISPUTE")}
                      </button>
                    )}
                </div>

                {details?.is_closed == DISPUTE_CLOSED.IS_CLOSED && (
                  <div>
                    <p className="text-[16px] mt-4 mb-4 font-normal text-darkBlue text-center">
                      {t("DISPUTE_CLOSED")}{" "}
                      {formatDate(details?.dispute_update_date)}{" "}
                      {t("IN_FAVOR_OF")} {details?.favour_of_user_type}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <TrackingStatusModal
        isModalOpen={isModalOpen}
        closeOrderModal={closeOrderModal}
        getOrderDetail={getOrderDetail}
        orderId={orderId}
        details={details}
      />

      <DisputeModal
        disputeModalOpen={disputeModalOpen}
        closeDisputeModal={closeDisputeModal}
        details={details}
        getOrderDetail={getOrderDetail}
        orderId={orderId}
      />

      <ResolveDisputeModal
        resolveDisputeModalOpen={resolveDisputeModalOpen}
        closeResolveDisputeModal={closeResolveDisputeModal}
        getOrderDetail={getOrderDetail}
        details={details}
        orderId={orderId}
      />

      <DisputeRaisedModal
        disputeRaisedModal={disputeRaisedModal}
        closeDisputeRaisedModal={closeDisputeRaisedModal}
        details={details}
      />
    </div>
  );
};

export default RejectOrderDetail;
