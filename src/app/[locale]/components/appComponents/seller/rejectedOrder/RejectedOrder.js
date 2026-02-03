"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import NoDatafound from "../../../commonComponents/NoDatafound";
import { icons } from "../../../commonComponents/Icons";
import { rejectedOrder } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLocale, useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import debounce from "lodash.debounce";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import {
  formatDateToSpanish,
  formatOrderNumber,
} from "../../../commonComponents/formateName";
import { CANCEL_ORDER, LIMIT } from "@/app/utils/Constant";

const RejectedOrder = () => {
  const t = useTranslations();
  const router = useRouter();
  const currentLocale = useLocale();
  const { setLoading } = useLoader();
  const [rejectedOrderList, setRejectedOrderList] = useState({});
  const limit = LIMIT.TEN;
  const [searchProduct, setSearchProduct] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState("");

  // Function for fetching myOrders
  const fetchRejectOrder = useCallback(
    async (searchterm = "", offsetValue = offset) => {
      const params = {
        limit: limit,
        offset: offsetValue,
        searchTerm: searchterm,
      };
      try {
        setLoading(true);
        setIsLoading(true);
        const response = await rejectedOrder(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setRejectedOrderList((prev) =>
            offsetValue === 0
              ? response?.data.reject_order_list
              : [...prev, ...response?.data?.reject_order_list]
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
    fetchRejectOrder(searchKeyword, offset);
  }, [offset, searchKeyword, fetchRejectOrder]);

  const handleLoadMore = () => {
    if (!isLoading && rejectedOrderList?.length < totalRecords) {
      setIsLoading(true);
      setLoading(true);
      setOffset((prevOffset) => prevOffset + limit);
    }
  };

  const debouncedSearch = useMemo(() => {
    return debounce((value) => {
      setSearchKeyword(value);
      setOffset(0);
      fetchRejectOrder(value, 0);
    }, 500);
  }, [fetchRejectOrder]);

  const handleInputChange = (event) => {
    let value = event.target.value
      ? event.target.value.trim()
      : event.target.value;
    setSearchProduct(value);
    debouncedSearch(value);
  };

  // const handleSearch = useCallback(
  //   debounce((value) => {
  //     setSearchKeyword(value);
  //     setOffset(0);
  //     fetchRejectOrder(value, 0);
  //   }, 500),

  //   []
  // );

  const navigateToOrderDetail = (order) => {
    const orderDetailUrl = `/seller/rejected-order-details/${order.orderID}`;
    router.push(orderDetailUrl);
  };

  return (
    <div>
      <div className="commonPadding bg-darkGrey mb-[-40px] py-5 desktop:mt-0 mt-8 sm:mt-8 md:mt-8 lg:mt-8">
        <div className="flex flex-col items-center justify-center">
          <h3 className="text-[22px] font-medium text-darkViolet mb-3">
            {t("REJECT_ORDER")}
          </h3>
          <span className="w-[30px] h-[4px] bg-darkViolet rounded-[10px]"></span>
        </div>

        <div className="relative max-w-[460px] w-full mt-10 ">
          <input
            type="text"
            placeholder={t("SEARCH_ORDER")}
            value={searchProduct}
            onChange={handleInputChange}
            className="w-full pl-[15px] pr-[45px] h-[50px] rounded-[8px] shadow-searchBox focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-blackTxt placeholder:font-normal"
          />
          <icons.IoIosSearch className="text-[24px] text-greyish absolute top-[13px] right-3" />
        </div>

        {rejectedOrderList?.length > 0 ? (
          rejectedOrderList?.map((item, index) => (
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

                <div>
                  <p className="text-darkRed font-bold text-[16px]">
                    {item.current_status == CANCEL_ORDER.CANCEL_STATUS &&
                      t("REJECTED")}
                  </p>
                </div>
              </div>
              <div className="mt-3 border-b border-greyLightShade"></div>
              <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-2 mt-5">
                <div className="w-[120px] md:w-[120px] h-[120px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white border border-greyLightShade flex items-center justify-center overflow-hidden">
                  <Image
                    src={item.item_image}
                    alt="product"
                    height={120}
                    width={120}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 relative">
                  <h4 className="font-bold text-[20px] text-blackTxt">
                    {item.item_name}
                  </h4>
                  <p className="text-[14px] font-medium text-darkpink leading-[22px]">
                    {item.product.category_name}
                  </p>
                  <p className="text-[13px] font-semibold text-lightGrayShade mt-2">
                    {t("QUNATITY")}{" "}
                    <span className="text-darkBlackShade">
                      {item.item_quantity}
                    </span>
                  </p>
                  <p className="text-[14px] text-darkBlue font-bold">
                    {item.currency_symbol} {parseFloat(item.item_total)}
                  </p>
                </div>
                <p className="text-[14px] text-lightGrayShade mb-3">
                  {t("ORDER_PLACED_DATE")} {""}
                  {formatDateToSpanish(item.order_placed_date, currentLocale)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="mt-5">
            <NoDatafound t={t} />
          </div>
        )}
      </div>

      <div className="text-center mt-[20px]">
        {totalRecords > rejectedOrderList?.length && (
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
  );
};

export default RejectedOrder;
