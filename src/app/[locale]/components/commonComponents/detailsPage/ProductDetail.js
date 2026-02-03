import { getCookie } from "cookies-next";
import React from "react";
import { memo } from "react";

function ProductDetail({ t, productData, type }) {
  const isAuthenticated = getCookie("isAuthenticated");

  return (
    <div className="my-[15px] bg-whites p-[10px] rounded-[10px]">
      <h1 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("BRAND")} :{" "}
        <span className="font-bold">{productData?.brand_name}</span>
      </h1>
      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("TOTAL_SALE")} :{" "}
        <span className="font-bold">{productData?.total_sells}</span>
      </h2>
      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("DELIVERY_TYPE")} :{" "}
        <span className="font-bold">
          {type === "offer"
            ? productData?.shipping_applied === "3"
              ? t("PICKUP")
              : productData?.shipping_applied === "2"
              ? t("INTERNATIONAL_SHIPPING")
              : productData?.shipping_applied === "1"
              ? t("NATIONAL_SHIPPING")
              : ""
            : productData?.delivery_type === "3"
            ? t("PICKUP")
            : productData?.delivery_type === "2"
            ? t("INTERNATIONAL_SHIPPING")
            : productData?.delivery_type === "1"
            ? t("NATIONAL_SHIPPING")
            : ""}
        </span>
      </h2>

      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("DELIVERY")} :{" "}
        <span className="font-bold">
          {type === "offer"
            ? productData?.shipping_applied === "3"
              ? t("PICKUP_IN")
              : isAuthenticated
              ? productData?.transit_time
              : t("FAST_SHIPPING")
            : productData?.delivery_type === "3"
            ? t("PICKUP_IN")
            : isAuthenticated
            ? productData?.transit_time
            : t("FAST_SHIPPING")}
        </span>
      </h2>

      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("NUM_DAY")} :{" "}
        <span className="font-bold">
          {parseInt(productData?.posted_date) === 1
            ? t("TODAY")
            : productData?.posted_date}
        </span>
      </h2>
      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("PROVINCE")} :{" "}
        <span className="font-bold">{productData?.province_name}</span>
      </h2>
      <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
        {t("MUNICIPALITY")} :{" "}
        <span className="font-bold">{productData?.municipality_name}</span>
      </h2>
    </div>
  );
}

export default memo(ProductDetail);
