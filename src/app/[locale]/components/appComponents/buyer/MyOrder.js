"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { getBuyerMyOrder } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLocale, useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import debounce from "lodash.debounce";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import NoDatafound from "../../commonComponents/NoDatafound";
import {
  formatDateToSpanish,
  formatOrderNumber,
} from "../../commonComponents/formateName";
import OrderCancelModal from "../modal/OrderCancelModal";
import { LIMIT, ORDER_DELIVERY_STATUS } from "@/app/utils/Constant";

const MyOrder = () => {
  const t = useTranslations();
  const currentLocale = useLocale();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [myOrderList, setMyorderList] = useState({});
  const limit = LIMIT.TEN;
  const [searchProduct, setSearchProduct] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrderID, setSelectedOrderID] = useState(null);
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState("");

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

  // Function for fetching myOrders
  const fetchMyOrder = useCallback(
    async (searchterm = "", offsetValue = offset) => {
      const params = {
        limit: limit,
        offset: offsetValue,
        searchTerm: searchterm,
      };
      try {
        setLoading(true);
        setIsLoading(true);
        const response = await getBuyerMyOrder(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setMyorderList((prev) =>
            offsetValue == 0
              ? response?.data?.order_list
              : [...prev, ...response?.data?.order_list]
          );
          setTotalRecords(response?.data?.total_records);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [setLoading, limit, offset]
  );

  useEffect(() => {
    fetchMyOrder(searchKeyword, offset);
  }, [offset, searchKeyword, fetchMyOrder]);

  const handleLoadMore = () => {
    if (!isLoading && myOrderList?.length < totalRecords) {
      setIsLoading(true);
      setLoading(true);
      setOffset((prevOffset) => prevOffset + limit);
    }
  };

  const handleInputChange = (event) => {
    let value = event.target.value
      ? event.target.value.trim()
      : event.target.value;
    setSearchProduct(value);
    debouncedFetchSearchResults(value);
  };

  // Debounced version of the search function
  const debouncedFetchSearchResults = useMemo(() => {
    return debounce((searchQuery) => {
      fetchMyOrder(searchQuery);
    }, 500);
  }, [fetchMyOrder]);

  useEffect(() => {
    return () => {
      // Cleanup debounce on unmount
      debouncedFetchSearchResults.cancel();
      setLoading(false);
    };
  }, [debouncedFetchSearchResults, setLoading]);

  const navigateToOrderDetail = (order) => {
    const orderDetailUrl = `/my-order-detail/${order?.orderID}`;
    router.push(orderDetailUrl);
  };

  const handleChatOpen = (order) => {
    const orderDetailUrl = `/chat/order/${order?.orderID}/${order?.ordered_by_user_id}`;
    router.push(orderDetailUrl);
  };

  return (
    <div>
      <div className="commonPadding bg-darkGrey mb-[-40px] py-5 desktop:mt-0 pt-14">
        <div className="relative max-w-[260px] w-full">
          <input
            type="text"
            placeholder={t("SEARCH_ORDER")}
            value={searchProduct}
            onChange={handleInputChange}
            className="w-full pl-[15px] pr-[45px] h-[50px] rounded-[8px]  focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-darkGray placeholder:font-normal  border border-whitesh"
          />
          <icons.IoIosSearch className="text-[24px] text-greyish absolute top-[13px] right-3" />
        </div>
        {myOrderList?.length > 0 ? (
          myOrderList?.map((item, index) => (
            <div
              className="mt-[35px] pt-[15px] pb-[25px] p-[25px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white"
              key={index}
              onClick={() => navigateToOrderDetail(item)}
            >
              <div className="flex items-center justify-between ">
                <div className="w-10 h-10 bg-lightPastelBlue flex items-center justify-center rounded-full  text-darkBlue mr-2">
                  <icons.MdOutlineInventory2 />
                </div>
                <div className="flex-1">
                  <p className="text-darkBlue text-[18px] font-medium">
                    {t("ORDER")} {formatOrderNumber(item?.number)}
                  </p>
                  <p className="text-blackTxt text-![15px] font-normal">
                    {t("TOTAL_AMOUNT")}{" "}
                    <span>
                      {item?.product?.currency_symbol}
                      {parseFloat(item?.grand_total)}
                    </span>
                  </p>
                </div>

                {item?.is_deleted_seller == 1 && (
                  <p className="text-darkRed text-[1rem] font-bold pl-2">
                    {t("SELLER_DELETED")}
                  </p>
                )}
                {parseInt(item?.current_status_number) !==
                  ORDER_DELIVERY_STATUS.ORDER_REJECTED &&
                  item?.is_deleted_seller == 0 && (
                    <div className="cursor-pointer mt-[3px] w-[42px] h-[42px] bg-lightPastelBlue flex items-center justify-center rounded-full text-[28px] text-darkBlue">
                      <icons.LiaCommentDotsSolid
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChatOpen(item);
                        }}
                      />
                    </div>
                  )}
              </div>
              <div className="mt-3 border-b border-greyLightShade"></div>
              <div className="flex items-start flex-wrap space-x-4  mt-5">
                <div className="w-[120px] md:w-[120px] h-[120px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white border border-greyLightShade flex items-center justify-center overflow-hidden">
                  <Image
                    src={item?.item_image}
                    alt="product"
                    height={120}
                    width={120}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 relative">
                  <h4 className="font-bold text-[20px] text-blackTxt">
                    {item?.product?.name}
                  </h4>
                  <p className="text-[14px] font-medium text-darkpink leading-[22px]">
                    {item?.product?.category_name}
                  </p>
                  <p className="text-[13px] font-semibold text-lightGrayShade mt-2">
                    {t("QUNATITY")}{" "}
                    <span className="text-darkBlackShade">
                      {item?.product?.item_quantity}
                    </span>
                  </p>
                  <p className="text-[18px] text-darkBlue font-bold">
                    {item?.product?.currency_symbol}
                    {parseFloat(item?.item_total)}
                  </p>
                </div>
                <div className="mt-3 sm:mb-3">
                  <p className="text-[14px] text-lightGrayShade">
                    {t("ORDER_PLACED_DATE")}{" "}
                    {formatDateToSpanish(
                      item?.order_placed_date,
                      currentLocale
                    )}
                  </p>

                  {item?.disputeID > 0 ? (
                    <p className="flex sm:block text-[16px] text-right mb-3 font-bold text-darkBlueShade">
                      {item?.dispute_msg}
                    </p>
                  ) : (
                    <p
                      className={`text-[16px] font-bold text-right flex sm:block ${
                        parseInt(item?.current_status_number) ===
                          ORDER_DELIVERY_STATUS.ORDER_REJECTED ||
                        parseInt(item?.current_status_number) ===
                          ORDER_DELIVERY_STATUS.ORDER_CANCELLED ||
                        parseInt(item?.current_status_number) ==
                          ORDER_DELIVERY_STATUS.ORDER_REFUNDED
                          ? "text-darkRed"
                          : parseInt(item?.current_status_number) ===
                            ORDER_DELIVERY_STATUS.ORDER_DELIVERED
                          ? "text-green"
                          : "text-darkBlueShade"
                      }`}
                    >
                      {item?.current_status}
                    </p>
                  )}

                  {parseInt(item?.current_status_number) ===
                    ORDER_DELIVERY_STATUS.ORDER_PLACED && (
                    <div className="flex justify-start sm:justify-end mt-2">
                      <button
                        className="w-[150px] sm:w-auto text-[15px] font-medium text-darkRed border border-darkRed px-4 py-2 rounded hover:bg-darkRed hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCancelModalModal(item?.number, item?.orderID);
                        }}
                      >
                        {t("CANCEL")}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="mt-5">
            <NoDatafound t={t} />
          </div>
        )}

        <div className="text-center mt-[20px]">
          {totalRecords > myOrderList?.length && (
            <button
              className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded cursor-pointer"
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {t("LOAD_MORE")}
            </button>
          )}
        </div>
      </div>

      <OrderCancelModal
        cancelModalOpen={cancelModalOpen}
        closeCancelModal={closeCancelModal}
        orderNumber={selectedOrderNumber}
        orderID={selectedOrderID}
        fetchMyOrder={fetchMyOrder}
      />
    </div>
  );
};

export default MyOrder;
