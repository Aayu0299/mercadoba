"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import NoDatafound from "../../../commonComponents/NoDatafound";
import { icons } from "../../../commonComponents/Icons";
import { getMyOrder } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import debounce from "lodash.debounce";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import { formatOrderNumber } from "../../../commonComponents/formateName";
import { LIMIT, ORDER_DELIVERY_STATUS } from "@/app/utils/Constant";

const MyOrder = () => {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [myOrderList, setMyorderList] = useState({});
  const limit = LIMIT.TEN;
  const [searchProduct, setSearchProduct] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState("");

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
        const response = await getMyOrder(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setMyorderList((prev) =>
            offsetValue === 0
              ? response?.data.my_order_list
              : [...prev, ...response?.data?.my_order_list]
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

  const debouncedSearch = useMemo(() => {
    return debounce((value) => {
      setSearchKeyword(value);
      setOffset(0);
      fetchMyOrder(value, 0);
    }, 500);
  }, [fetchMyOrder]);

  const handleInputChange = (event) => {
    let value = event.target.value
      ? event.target.value.trim()
      : event.target.value;
    setSearchProduct(value);
    // handleSearch(value);
    debouncedSearch(value);
  };

  // const handleSearch = useCallback(
  //   debounce((value) => {
  //     setSearchKeyword(value);
  //     setOffset(0);
  //     fetchMyOrder(value, 0);
  //   }, 500),
  //   [fetchMyOrder]
  // );

  const navigateToOrderDetail = (order) => {
    const orderDetailUrl = `/seller/my-order-detail/${order.orderID}`;
    router.push(orderDetailUrl);
  };
  const handleChatOpen = (order) => {
    const orderDetailUrl = `/seller/chat/order/${order.orderID}/${order.ordered_by_user_id}`;
    router.push(orderDetailUrl);
  };

  return (
    <div>
      <div className="commonPadding bg-darkGrey mb-[-40px] py-5  desktop:mt-0 mt-8 sm:mt-8 md:mt-8 lg:mt-8">
        <div className="relative max-w-[460px] w-full">
          <input
            type="text"
            placeholder={t("SEARCH_ORDER")}
            value={searchProduct}
            onChange={handleInputChange}
            className="w-full pl-[15px] pr-[45px] h-[50px] rounded-[8px] shadow-searchBox focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-darkGray placeholder:font-normal"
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
                <div className="w-10 h-10 bg-lightPastelBlue flex items-center justify-center rounded-full text-[15px] text-darkBlue mr-2">
                  <icons.MdOutlineInventory2 />
                </div>
                <div className="flex-1">
                  <p className="text-darkBlue text-[18px] font-medium">
                    {t("ORDER")} {formatOrderNumber(item?.number)}
                  </p>
                  <p className="text-blackTxt text-[15px] font-normal">
                    {t("TOTAL_AMOUNT")}{" "}
                    <span className="font-semibold">
                      {item?.currency_symbol}
                      {item?.grand_total}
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
                    src={item?.item_image}
                    alt="product"
                    height={120}
                    width={120}
                    className="object-cover"
                    priority={true}
                    layout="responsive"
                  />
                </div>
                <div className="flex-1 relative pl-2 !mt-0">
                  <h4 className="max-w-[650px] font-bold text-[20px] text-blackTxt">
                    {item?.item_name}
                  </h4>
                  <p className="text-[14px] font-medium text-darkpink leading-[22px]">
                    {item?.product?.category_name}
                  </p>
                  <p className="text-[13px] font-semibold text-lightGrayShade mt-2">
                    {t("QUNATITY")}{" "}
                    <span className="text-darkBlackShade">
                      {item?.item_quantity}
                    </span>
                  </p>
                  <p className="text-[18px] text-darkBlue font-bold pt-2">
                    {item?.currency_symbol}
                    {item?.item_total}
                  </p>

                  <div className="flex flex-col mt-3 sm:mt-0 sm:absolute sm:top-0 sm:right-0">
                    {item?.disputeID > 0 ? (
                      <p
                        className={`text-[16px] text-right mb-3 font-bold text-darkBlueShade`}
                      >
                        {item?.dispute_msg}
                      </p>
                    ) : (
                      <p
                        className={`text-[16px] font-bold text-right ${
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
                        {item?.current_status_text}
                      </p>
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
    </div>
  );
};

export default MyOrder;
