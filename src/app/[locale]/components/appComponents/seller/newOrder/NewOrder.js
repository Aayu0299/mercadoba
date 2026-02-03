"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { icons } from "../../../commonComponents/Icons";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { getNewOrder } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import NoDatafound from "../../../commonComponents/NoDatafound";
import OrderAcceptModal from "../../modal/OrderAcceptModal";
import debounce from "lodash.debounce";
import { LIMIT, ORDER_ACTION_TYPE } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import {
  formatDateToSpanish,
  formatOrderNumber,
} from "../../../commonComponents/formateName";
import OrderCancelModal from "../../modal/OrderCancelModal";

const NewOrder = () => {
  const t = useTranslations();
  const currentLocale = useLocale();
  const { setLoading } = useLoader();
  const router = useRouter();
  const limit = LIMIT.TEN;
  const [newOrderList, setNeworderList] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(null);
  const [actionType, setActionType] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [selectedOrderID, setSelectedOrderID] = useState(null);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedLicenseStatus, setSelectedLicenseStatus] = useState(null);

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

  const openOrderModal = (orderID, orderNumber, action, licenseStatus) => {
    setSelectedOrderID(orderID);
    setSelectedOrderNumber(orderNumber);
    setActionType(action);
    setSelectedLicenseStatus(licenseStatus);
    setIsModalOpen(true);
  };

  const closeOrderModal = () => {
    setIsModalOpen(false);
    setSelectedOrderID(null);
    setSelectedOrderNumber(null);
    setActionType("");
  };

  // function for calling new order list api
  const fetchNewOrder = useCallback(
    async (searchterm = "", offsetValue = offset) => {
      const params = {
        limit: limit,
        offset: offsetValue,
        searchTerm: searchterm,
      };
      try {
        setLoading(true);
        const response = await getNewOrder(params);
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setNeworderList((prev) =>
            offsetValue === 0
              ? response?.data?.new_order_list
              : [...prev, ...response?.data?.new_order_list]
          );
          setTotalRecords(response?.data?.total_records);
        } else {
          setNeworderList([]);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, limit, offset]
  );

  useEffect(() => {
    fetchNewOrder(searchKeyword, offset);
  }, [offset, fetchNewOrder, searchKeyword]);

  const handleLoadMore = () => {
    if (newOrderList?.length < totalRecords) {
      setLoading(true);
      setOffset((prevOffset) => prevOffset + limit);
    }
  };

  const debouncedSearch = useMemo(() => {
    return debounce((value) => {
      setSearchKeyword(value);
      setOffset(0);
      fetchNewOrder(value, 0);
    }, 500);
  }, [fetchNewOrder]);

  const handleInputChange = (event) => {
    let value = event.target.value
      ? event.target.value.trim()
      : event.target.value;
    setSearchProduct(value);
    debouncedSearch(value);
  };

  const navigateToOrderDetail = (order) => {
    const orderDetailUrl = `/seller/new-order-detail/${order.orderID}`;
    router.push(orderDetailUrl);
  };

  const handleChatOpen = (order) => {
    const orderDetailUrl = `/seller/chat/order/${order.orderID}/${order.ordered_by_user_id}`;
    router.push(orderDetailUrl);
  };

  useEffect(() => {
    // Check if the user came from the switch profile action
    if (sessionStorage.getItem("restrictBack") === "true") {
      // Overwrite history to prevent back navigation
      window.history.replaceState(null, "", window.location.href);
      window.history.pushState(null, "", window.location.href);

      const handleBackButton = (event) => {
        event.preventDefault();
        window.history.pushState(null, "", window.location.href);
      };

      // Listen to browser back button event
      window.addEventListener("popstate", handleBackButton);

      return () => {
        // Remove event listener when user leaves
        window.removeEventListener("popstate", handleBackButton);
        // sessionStorage.removeItem("restrictBack"); // Remove flag on page exit
      };
    }
  }, []);

  return (
    <div className="commonPadding bg-darkGrey mb-[-40px] py-5 desktop:mt-0 mt-8 sm:mt-8 md:mt-8 lg:mt-8">
      <div className="relative max-w-[460px] w-full ">
        <input
          type="text"
          placeholder={t("SEARCH_ORDER")}
          value={searchProduct}
          onChange={handleInputChange}
          className="w-full pl-[15px] pr-[45px] h-[50px] rounded-[8px] shadow-searchBox focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-blackTxt placeholder:font-normal"
        />
        <icons.IoIosSearch className="text-[24px] text-greyish absolute top-[13px] right-3" />
      </div>
      {newOrderList?.length > 0 ? (
        newOrderList?.map((item, index) => (
          <div
            className="mt-[30px] pt-[15px] pb-[25px] p-[25px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white"
            key={index}
            onClick={() => navigateToOrderDetail(item)}
          >
            <div className="flex items-center justify-between ">
              <div className="w-10 h-10 bg-lightPastelBlue flex items-center justify-center rounded-full text-[15px] text-darkBlue mr-2">
                <icons.MdOutlineInventory2 />
              </div>
              <div className="flex-1">
                <p className="text-darkBlue text-[18px] font-medium">
                  {t("ORDER")} {formatOrderNumber(item.number)}
                </p>
                <p className="text-blackTxt text-[15px] font-normal">
                  {t("TOTAL_AMOUNT")}{" "}
                  <span className="font-semibold">
                    {item.currency_symbol}
                    {parseFloat(item.grand_total)}
                  </span>
                </p>
              </div>

              {item?.is_deleted_buyer == 1 ? (
                <p className="text-darkRed text-[1rem] font-bold pl-2">
                  {t("BUYER_DELETED")}
                </p>
              ) : (
                <div className="cursor-pointer mt-[3px] w-[48px] h-[48px] bg-lightPastelBlue flex items-center justify-center rounded-full text-[28px] text-darkBlue">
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
            <div className="flex space-y-4 md:space-y-0 md:space-x-2 mt-5">
              <div className="w-[120px] md:w-[120px] h-[120px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white border border-greyLightShade flex items-center justify-center overflow-hidden">
                <Image
                  src={item.item_image}
                  alt="product"
                  height={120}
                  width={120}
                  className="object-cover"
                />
              </div>

              <div className="flex-1 relative pl-2 !mt-0">
                <h4 className="max-w-[650px] font-bold text-[20px] text-blackTxt">
                  {item.item_name}
                </h4>
                <p className="text-[14px] font-medium text-darkpink leading-[22px]">
                  {item?.product?.category_name}
                </p>
                <p className="text-[13px] font-semibold text-lightGrayShade mt-2">
                  {t("QUNATITY")}{" "}
                  <span className="text-darkBlackShade">
                    {item.item_quantity}
                  </span>
                </p>
                <p className="text-[18px] text-darkBlue font-bold">
                  {item.currency_symbol} {parseFloat(item.item_total)}
                </p>
                <div className="flex flex-col mt-3 sm:mt-0 sm:absolute sm:top-0 sm:right-0">
                  <p
                    className="text-[14px] text-lightGrayShade mb-3"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    {t("ORDER_PLACED_DATE")}{" "}
                    {formatDateToSpanish(item.order_placed_date, currentLocale)}
                  </p>

                  {item?.is_deleted_buyer == 1 ? (
                    <div className="flex justify-end">
                      <button
                        className="w-[150px] sm:w-auto mr-2 text-[15px] font-medium text-darkRed border border-darkRed px-4 py-2 rounded hover:bg-darkRed hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCancelModalModal(item?.number, item?.orderID);
                        }}
                      >
                        {t("CANCEL")}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:space-x-2 lg:mt-0 mt-6">
                      <button
                        className="w-[150px] sm:w-auto text-[15px] font-medium text-green border border-green px-6 py-2 rounded hover:bg-green hover:text-white transition-transform duration-300 transform hover:scale-x-95"
                        onClick={(e) => {
                          e.stopPropagation();
                          openOrderModal(
                            item.orderID,
                            item.number,
                            ORDER_ACTION_TYPE.ACCEPT,
                            item.license_status
                          );
                        }}
                      >
                        {t("ACCEPT_BUTTON")}
                      </button>
                      <button
                        className="w-[150px] sm:w-auto text-[15px] font-medium text-darkRed border border-darkRed px-6 py-2 rounded hover:bg-darkRed hover:text-white transition-transform duration-300 transform hover:scale-x-95"
                        onClick={(e) => {
                          e.stopPropagation();
                          openOrderModal(
                            item.orderID,
                            item.number,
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
        ))
      ) : (
        <div className="mt-5">
          <NoDatafound t={t} />
        </div>
      )}

      <div className="text-center mt-[20px]">
        {totalRecords > newOrderList?.length && (
          <button
            className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded cursor-pointer"
            onClick={handleLoadMore}
          >
            {t("LOAD_MORE")}
          </button>
        )}
      </div>

      <OrderAcceptModal
        isModalOpen={isModalOpen}
        closeOrderModal={closeOrderModal}
        orderNumber={selectedOrderNumber}
        orderID={selectedOrderID}
        actionType={actionType}
        fetchNewOrder={fetchNewOrder}
        licenseStatus={selectedLicenseStatus}
      />

      <OrderCancelModal
        cancelModalOpen={cancelModalOpen}
        closeCancelModal={closeCancelModal}
        orderNumber={selectedOrderNumber}
        orderID={selectedOrderID}
        // fetchMyOrder={fetchMyOrder}
      />
    </div>
  );
};

export default NewOrder;
