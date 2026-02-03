"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProductImages from "../../../commonComponents/detailsPage/ProductImages";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useLoader } from "@/app/contexts/LoaderContext";
import { getProductDetailData } from "@/app/services/APIClient";
import { useSelector } from "react-redux";
import { manageUndefined } from "../../../commonComponents/formateName";
import { icons } from "../../../commonComponents/Icons";
import { CATEGORY_TYPE, ROUTES } from "@/app/utils/Constant";
import RestoreProductModal from "../../modal/RestoreProductModal";
import DeleteProductModal from "../../modal/DeleteProductModal";
import Image from "next/image";

export default function RecentDeleteDetails({ slug }) {
  const t = useTranslations();
  const productID = slug?.[0] ?? null;
  const router = useRouter();
  const { setLoading } = useLoader();
  const authData = useSelector((state) => state?.auth);
  const userID = authData?.userInfo?.user_detail?.userID;

  const [productData, setProductData] = useState({});
  const [activeTab, setActiveTab] = useState("productDetail");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductID, setSelectedProductID] = useState(null);
  const [isDeleteModal, setIsDeleteModal] = useState(false);

  // function for get product detail
  const getProductDetail = useCallback(
    async (productID) => {
      const params = { userID: userID };
      try {
        setLoading(true);
        const response = await getProductDetailData(productID, params);
        if (response) {
          setProductData(response?.data?.product_detail);
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, userID]
  );

  useEffect(() => {
    if (productID) {
      getProductDetail(productID);
    }
  }, [productID, getProductDetail]);

  const handleTabClick = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
  };

  const openModal = (productID) => {
    setSelectedProductID(productID);
    setIsModalOpen(true);
  };

  const openDeleteModal = (productID) => {
    setSelectedProductID(productID);
    setIsDeleteModal(true);
  };

  const handleBackProduct = () => {
    router.push(ROUTES.RECENT_DELETE);
  };

  return (
    <div className="commonPadding bg-darkGrey mb-[-40px] py-8 mt-[-6px]">
      <div className="bg-white p-5 rounded-[15px]">
        <div className="grid grid-cols-12 gap-3">
          {/* Image Column */}

          <ProductImages
            t={t}
            productData={productData}
            setProductData={setProductData}
            showWishList={false}
            showNew={false}
          />

          {/* Content Column */}
          <div className="col-span-12 sm:col-span-8">
            <div className="text-gray-800 px-0 sm:px-[15px]">
              <div className="pb-1">
                <div className="flex flex-wrap justify-between items-center">
                  <h2
                    className="text-[24px] font-bold leading-[30px] text-blackTxt"
                    style={{ wordBreak: "break-all" }}
                  >
                    {productData?.name}
                  </h2>
                  {productData.category_type != CATEGORY_TYPE.FOOD && (
                    <div
                      className={`z-10 text-white text-[15px] font-medium text-center rounded-full border border-white w-[70px] h-[38px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                        parseInt(productData.condition_id) === 2
                          ? "bg-purple"
                          : "bg-navy"
                      }`}
                    >
                      {parseInt(productData.condition_id) === 2
                        ? t("USED")
                        : t("NEW")}
                    </div>
                  )}
                </div>

                {/* category name */}
                <p className="text-[14px] font-medium text-darkBlue leading-[22px]">
                  {productData.category_name}
                </p>

                {/* price section */}
                <div className="flex flex-wrap justify-between items-center mt-2">
                  <h3 className="text-[18px] font-bold text-darkBlue">
                    <span>
                      {productData?.offer_selling_price &&
                      parseInt(productData?.offer_selling_price) != 0 &&
                      parseInt(productData?.discount_percent) > 0 &&
                      parseInt(productData?.offer_start_end) === 1 ? (
                        <>
                          {`${manageUndefined(
                            productData?.currency_symbol
                          )}${manageUndefined(
                            productData?.offer_selling_price
                          )}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${manageUndefined(
                              productData?.currency_symbol
                            )}${manageUndefined(productData?.selling_price)}`}
                          </span>
                        </>
                      ) : parseInt(productData?.offer_selling_price) == 0 &&
                        parseInt(productData?.discount_percent) > 0 &&
                        parseInt(productData?.offer_start_end) === 1 ? (
                        <>
                          {`${manageUndefined(
                            productData?.currency_symbol
                          )}${manageUndefined(productData?.offer_price)}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${manageUndefined(
                              productData?.currency_symbol
                            )}${manageUndefined(productData?.selling_price)}`}
                          </span>
                        </>
                      ) : (
                        `${manageUndefined(
                          productData?.currency_symbol
                        )}${manageUndefined(productData?.selling_price)}`
                      )}
                    </span>
                  </h3>
                  {productData.discount_percent &&
                    parseInt(productData.discount_percent) != 0 && (
                      <p className="text-[18px] font-bold text-darkBlue leading-6">
                        {`${parseFloat(productData.discount_percent).toFixed(
                          0
                        )}% ${t("OFF")}`}
                      </p>
                    )}
                </div>
              </div>

              {/* detail */}
              <div className="my-[10px] bg-whites p-[10px] rounded-[10px]">
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("BRAND")} :{" "}
                  <span className="font-bold">{productData.brand_name}</span>
                </h2>

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("NUM_DAY")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.posted_date) === 1
                      ? t("TODAY")
                      : productData.posted_date}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("TOTAL_SOLD")} :{" "}
                  <span className="font-bold">{productData?.total_sells}</span>
                </h2>

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("FEATURE_PRODUCT")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.is_featured) === 1
                      ? t("YES")
                      : t("NO")}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("PRODUCT_IN_STOCKS")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.in_stock) === 1 ? t("YES") : t("NO")}
                  </span>
                </h2>

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("RETURN")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.is_return) === 1 ? t("YES") : t("NO")}
                  </span>
                </h2>
              </div>

              <div>
                <p className="text-base font-semibold mt-1">
                  {parseInt(productData.approve_status) === 0 && (
                    <span className="text-skyBlue">{t("PENDING")}</span>
                  )}
                  {parseInt(productData.approve_status) === 1 && (
                    <span className="text-greenClg">{t("APPROVED")}</span>
                  )}
                </p>

                <div className="flex items-center flex-1 mt-3 gap-2">
                  <button
                    className=" min-w-[135px] sm:min-w-[160px] rounded-[10px] py-[15px] px-[16px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center transition-transform duration-500 transform hover:scale-95"
                    onClick={() => openModal(productData.productID)}
                  >
                    <icons.HiMiniArrowTurnUpLeft className="mr-1" />
                    {t("RESTORE")}
                  </button>
                  <button
                    className=" min-w-[135px] sm:min-w-[160px] rounded-[10px] py-[15px] px-[16px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center transition-transform duration-500 transform hover:scale-95"
                    onClick={() => openDeleteModal(productData.productID)}
                  >
                    <icons.RiDeleteBin6Line className="mr-1" />
                    {t("DELETE")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap mt-3">
          {/* Tabs */}
          <div className="flex mb-4 border-b border-greyLightShade w-full">
            <button
              className={`relative px-4 py-2 text-[15px] font-semibold ${
                activeTab === "productDetail"
                  ? `text-navy after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[92%] after:h-[2px] after:bg-navy after:rounded-[10px]`
                  : "text-blackTxt "
              }`}
              onClick={() => handleTabClick("productDetail")}
            >
              {t("PRODUCT_DETAILS")}
            </button>
            <button
              className={`relative px-4 py-2 text-[15px] font-semibold ${
                activeTab === "description"
                  ? `text-navy after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[92%] after:h-[2px] after:bg-navy after:rounded-[10px]`
                  : "text-blackTxt"
              }`}
              onClick={() => handleTabClick("description")}
            >
              {t("DESC")}
            </button>
            <button
              className={`relative px-4 py-2 text-[15px] font-semibold ${
                activeTab === "varients"
                  ? `text-navy after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[92%] after:h-[2px] after:bg-navy after:rounded-[10px]`
                  : "text-blackTxt"
              }`}
              onClick={() => handleTabClick("varients")}
            >
              {t("ALL_VRIENT")}
            </button>
          </div>

          {/* Content */}
          <div className="w-full sm:w-[60%]">
            {activeTab === "productDetail" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 my-7">
                  {/* Total Selling */}
                  <div className="flex justify-between items-center min-w-[200px] bg-white border border-greyLightShade py-[10px] px-[15px] shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[5px]">
                    <p className="text-sm text-slateGray">
                      {t("TOTAL_SELLING")}
                    </p>
                    <span>{productData.total_sells}</span>
                  </div>

                  {/* Total Wishlist */}
                  <div className="flex justify-between items-center min-w-[200px] bg-white border border-greyLightShade py-[10px] px-[15px] shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[5px]">
                    <p className="text-sm text-slateGray">{t("TOTAL_WISH")}</p>
                    <span>{productData.total_wishlist}</span>
                  </div>

                  {/* Total View */}
                  <div className="flex justify-between items-center min-w-[200px] bg-white border border-greyLightShade py-[10px] px-[15px] shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[5px]">
                    <p className="text-sm text-slateGray">{t("TOTAL_VIEW")}</p>
                    <span>{productData.total_views}</span>
                  </div>
                </div>
                <div className="flex break-words text-[15px] text-lightBlack font-normal">
                  <icons.FaAngleRight className="mt-[4px] pr-2 text-[15px]" />

                  {productData?.key_features &&
                    JSON.parse(productData?.key_features)?.map(
                      (feature, index) => <p key={index}>{feature}</p>
                    )}
                </div>
              </>
            )}
            {activeTab === "description" && (
              <p
                className="text-[14px] leading-7 text-lightBlack break-words pl-3"
                style={{ wordBreak: "break-all" }}
              >
                {productData.description}
              </p>
            )}
            {activeTab === "varients" && (
              <div className="flex flex-col justify-between bg-white border border-greyLightShade rounded-[5px] p-4 shadow-[0px_2px_8px_#00000014]">
                <div className="flex justify-between whitespace-nowrap overflow-auto pb-2 mb-5">
                  <div>
                    {productData.variants_options?.map((variant) => {
                      if (variant?.variant_name === "No Variant") {
                        {
                          t("NO_VARIENT");
                        }
                      }

                      return (
                        <span
                          key={variant.variantID}
                          className="text-[#856ca5] bg-[#856ca514] py-[6px] px-3 rounded-[25px] font-semibold mr-8"
                        >
                          {variant.variant_value
                            .map((value) => value.variant_value)
                            .join(", ")}
                        </span>
                      );
                    })}
                    <span className="text-[#4870a4] bg-[#4870a424] py-[6px] px-3 rounded-[25px] font-semibold mr-3">
                      {productData?.variant_list?.[0]?.weight
                        ? parseFloat(productData.variant_list[0].weight)
                        : ""}{" "}
                      {t("LB_WHT")}
                    </span>
                    <span className="text-[#a8427c] bg-[#a8427c14] py-[6px] px-3 rounded-[25px] font-semibold mr-3">
                      {t("QUNATITY")}{" "}
                      {productData?.variant_list?.[0]?.quantity
                        ? parseFloat(productData.variant_list[0].quantity)
                        : ""}
                    </span>
                  </div>
                  <div className="text-right text-[15px] min-w-[5rem] ">
                    <p className="py-[6px] px-3">
                      {t("SKU")} :{" "}
                      <span className="font-bold">
                        {productData?.variant_list?.[0]?.sku
                          ? parseFloat(productData.variant_list[0].sku)
                          : ""}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
                  <p>
                    {t("PRICE")} :{" "}
                    {`${productData?.currency_symbol}${productData?.variant_list?.[0]?.actual_price}`}
                  </p>

                  <p>
                    {t("SELLING_PRICE")} :{" "}
                    {`${productData?.currency_symbol}${productData?.variant_list?.[0]?.selling_price}`}
                  </p>
                </div>
                {/* Displaying variant image */}
                <div className="mt-4 flex justify-between gap-4">
                  {productData?.variant_list?.[0]?.variant_image?.[0]
                    ?.variant_image_url && (
                    <Image
                      src={`${productData.variant_list[0].variant_image[0].variant_image_url}${productData.variant_list[0].variant_image[0].variant_image}`}
                      alt="Product variant"
                      layout="intrinsic"
                      width={14}
                      height={14}
                      className="rounded-[15px] !w-[23.33%] sm:!w-[13.33%] object-cover"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <RestoreProductModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        productID={selectedProductID}
        fetchList={handleBackProduct}
      />

      <DeleteProductModal
        isDeleteModal={isDeleteModal}
        setIsDeleteModal={setIsDeleteModal}
        productID={selectedProductID}
        fetchList={handleBackProduct}
        source="RecentDeleteProduct"
      />
    </div>
  );
}
