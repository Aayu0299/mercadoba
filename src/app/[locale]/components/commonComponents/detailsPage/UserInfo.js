"use client";

import React, { useState, useCallback, memo } from "react";
import { icons } from "../Icons";
import Image from "next/image";
import { images } from "../Images";
import { useRouter } from "@/i18n/routing";

const UserInfo = ({ t, productData }) => {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("productDetail");

  const navigateToReview = useCallback(
    (sellerId) => {
      const productDetailUrl = `/seller-review/${sellerId}`;
      router.push(productDetailUrl);
    },
    [router]
  );

  const handleTabClick = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
  };

  return (
    <div className="flex flex-wrap mt-2">
      {/* Tabs */}
      <div className="flex mb-4 border-b border-greyLightShade w-full">
        <button
          className={`relative px-4 py-2 text-[15px] font-semibold ${
            activeTab === "productDetail"
              ? `text-navy after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[52%] after:h-[3px] after:bg-navy after:rounded-[10px]`
              : "text-blackTxt "
          }`}
          onClick={() => handleTabClick("productDetail")}
        >
          {t("PRODUCT_DETAIL")}
        </button>
        <button
          className={`relative px-4 py-2 text-[15px] font-semibold ${
            activeTab === "description"
              ? `text-navy after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[52%] after:h-[3px] after:bg-navy after:rounded-[10px]`
              : "text-blackTxt"
          }`}
          onClick={() => handleTabClick("description")}
        >
          {t("DESC")}
        </button>
      </div>

      {/* Content */}
      <div className="">
        {activeTab === "productDetail" && (
          <div>
            <div className="px-0 sm:px-3">
              <h3 className="flex font-semibold">
                <span className="mr-4 mb-1 text-lightBlack text-[17px] leading-7">
                  {t("SELLER_INFO")}
                </span>
                <div className="flex justify-center items-center">
                  {productData?.is_seller_verified === "1" && (
                    <span className="text-[#58a72b] bg-[#5499c717] text-[15px] px-[13px] py-[4px] rounded-[25px] inline-block">
                      {t("VERIFY_STATUS")}
                    </span>
                  )}
                  <Image
                    src={images.verify}
                    alt="Verified Seller"
                    className="w-[20px]"
                    priority
                  />
                </div>
              </h3>
              <div
                className="flex items-center my-5 cursor-pointer"
                onClick={() => navigateToReview(productData?.seller_id)}
                role="button"
                aria-label={`View reviews for ${productData?.full_name}`}
              >
                <Image
                  src={productData?.seller_image || images?.profile}
                  width={50}
                  height={50}
                  alt={`Profile image of ${productData?.full_name}`}
                  className="w-[45px] h-[45px] object-cover rounded-[50%]"
                  priority
                />
                <div className="ml-2">
                  <h3 className="text-[16px] font-semibold text-blackTxt ">
                    {productData?.full_name}
                  </h3>
                  {parseInt(productData?.is_email_show) === 1 && (
                    <h3 className="text-[16px] font-semibold text-blackTxt ">
                      {productData?.seller_email}
                    </h3>
                  )}
                  {parseInt(productData?.is_phone_show) === 1 && (
                    <h3 className="text-[16px] font-semibold text-blackTxt ">
                      {productData?.seller_phone_dial_code}-
                      {productData?.mobile_number}
                    </h3>
                  )}
                  <div className="flex">
                    {[...Array(5)].map((_, index) => {
                      const rating = productData?.average_rating;
                      return (
                        <React.Fragment key={index}>
                          {index + 1 <= Math.floor(rating) ? (
                            <icons.FaStar fill="#ecb715" size={18} />
                          ) : index < rating ? (
                            <icons.FaStarHalfAlt fill="#ecb715" size={18} />
                          ) : (
                            <icons.FaRegStar fill="#ecb715" size={18} />
                          )}
                        </React.Fragment>
                      );
                    })}
                    <span className="font-semibold text-gray-600 text-sm ml-1">
                      ({productData?.rating_count})
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-[15px] text-lightBlack font-normal ">
                {productData?.key_features &&
                  JSON.parse(productData?.key_features)?.map(
                    (feature, index) => (
                      <p
                        className="py-1"
                        style={{ wordBreak: "break-all" }}
                        key={index}
                      >
                        {feature}
                      </p>
                    )
                  )}
              </div>
            </div>
          </div>
        )}
        {activeTab === "description" && (
          <p
            className="text-[14px] leading-7 text-lightBlack break-words pl-3"
            style={{ wordBreak: "break-all" }}
          >
            {productData?.description}
          </p>
        )}
      </div>
    </div>
  );
};

export default memo(UserInfo);
