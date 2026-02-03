"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProductImages from "../../../commonComponents/detailsPage/ProductImages";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useSelector } from "react-redux";
import { getProductDetailData } from "@/app/services/APIClient";
import { manageUndefined } from "../../../commonComponents/formateName";
import { icons } from "../../../commonComponents/Icons";
import moment from "moment";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import DeleteProductModal from "../../modal/DeleteProductModal";
import PickupAddressModal from "../../modal/PickupAddressModal";
import PromoteModal from "../../modal/PromoteModal";
import Image from "next/image";

export default function MyProductDetailPage({ slug }) {
  const t = useTranslations();
  const productID = slug?.[0] ?? null;
  const router = useRouter();
  const { setLoading } = useLoader();
  const authData = useSelector((state) => state?.auth);
  const userID = authData?.userInfo?.user_detail?.userID || 0;

  const [productData, setProductData] = useState({});

  const [isDeleteModal, setIsDeleteModal] = useState(false);
  const [selectedProductID, setSelectedProductID] = useState(null);
  const [isPickup, setPickup] = useState(false);
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);

  const openDeleteModal = (productID) => {
    setSelectedProductID(productID);
    setIsDeleteModal(true);
  };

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

  const handleEditProduct = (productID) => {
    router.push(`${ROUTES.SELLER_EDIT_PRODUCT}/${productID}`);
  };

  const handleBackProduct = () => {
    router.push(ROUTES.SELLER_MY_PRODUCTS);
  };

  return (
    <div className="commonPadding commonTopSpace pt-5">
      <div className="grid grid-cols-12 gap-3 ">
        {/* Image Column */}
        <div className="col-span-12 sm:col-span-4">
          <ProductImages
            t={t}
            productData={productData}
            setProductData={setProductData}
            showWishList={false}
            showNew={true}
          />
          <div className="flex justify-start gap-2 mt-3">
            <icons.PiNotePencilDuotone
              size={24}
              className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-darkBlackShade "
              onClick={() => handleEditProduct(productData.productID)}
            />
            <icons.RiDeleteBin6Line
              size={24}
              className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-pink"
              onClick={() => openDeleteModal(productData.productID)}
            />
          </div>
        </div>

        {/* Content Column */}
        <div className="col-span-12 sm:col-span-8">
          <div className="px-[15px]">
            <div className="text-gray-800">
              <div className="pb-2">
                <div className="flex flex-wrap justify-between items-center">
                  <h2
                    className="text-[24px] font-bold leading-[30px] text-blackTxt"
                    style={{ wordBreak: "break-all" }}
                  >
                    {productData?.name}
                  </h2>
                </div>

                {/* category name */}
                <p className="text-[14px] font-medium text-darkBlue leading-[22px] my-2">
                  {productData?.category_name}
                </p>

                {/* price section */}
                <h3 className="text-[15px] font-normal text-blackTxt">
                  {t("PRICE")} : {"  "}{" "}
                  {productData.regular_price && (
                    <span className="text-[16px] font-medium text-darkBlue">
                      {`${productData?.currency_symbol}${productData.regular_price}`}
                    </span>
                  )}
                </h3>
                <div className="flex flex-wrap justify-between items-center mt-2">
                  <h3 className="text-[15px] font-normal text-blackTxt">
                    {t("SELLING_PRICE")} : {"  "}{" "}
                    <span className="text-[16px] font-medium text-darkBlue">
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
                {parseInt(productData.offer_price) != 0 && (
                  <h3 className="text-[15px] font-normal text-blackTxt my-2">
                    {t("OFFER_PRICE")} : {"  "}{" "}
                    {productData.offer_price && (
                      <span className="text-[16px] font-medium text-darkBlue">
                        {`${productData?.currency_symbol}${productData.offer_price}`}
                      </span>
                    )}
                  </h3>
                )}
                {parseInt(productData.offer_selling_price) != 0 && (
                  <h3 className="text-[15px] font-normal text-blackTxt">
                    {t("OFFER_SELLING_PRICE")} : {"  "}{" "}
                    {productData.offer_selling_price && (
                      <span className="text-[16px] font-medium text-darkBlue">
                        {`${productData?.currency_symbol}${productData.offer_selling_price}`}
                      </span>
                    )}
                  </h3>
                )}
              </div>

              {/* detail */}
              <div className="my-[15px] bg-whites p-[10px] rounded-[10px]">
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
                  {t("PRODUCT_WEIGHT")} :{" "}
                  <span className="font-bold">
                    {productData?.variant_list?.[0]?.weight
                      ? parseFloat(productData.variant_list[0].weight)
                      : ""}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("QUANTITY")}{" "}
                  <span className="font-bold">
                    {productData?.variant_list?.[0]?.quantity
                      ? parseFloat(productData.variant_list[0].quantity)
                      : ""}
                  </span>
                </h2>
                {parseInt(productData?.delivery_in) !== 0 && (
                  <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                    {t("DELIVERY")} :{" "}
                    <span className="font-bold">
                      {productData?.delivery_in} {t("DAY")}
                    </span>
                  </h2>
                )}
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("TOTAL_SOLD")} :{" "}
                  <span className="font-bold">{productData?.total_sells}</span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("SHIPING_TYPE")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.delivery_type) == 1
                      ? t("NATIONAL_SHIPPING")
                      : parseInt(productData.delivery_type) === 2
                      ? t("INTERNATIONAL_SHIPPING")
                      : t("PICKUP")}
                  </span>
                </h2>

                {parseInt(productData.delivery_type) !== 3 && (
                  <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                    {t("SHIPING_CHRGE")} :{" "}
                    {parseInt(productData.delivery_type) === 1 ||
                    parseInt(productData.delivery_type) === 2 ? (
                      <span className="font-bold text-darkBlue">
                        <button
                          className="text-[13px] py-[7px] px-[16px] font-normal text-white bg-darkBlue rounded-[25px] relative leading-none inline-block tracking-[0.05em]"
                          onClick={() => {
                            router.push(
                              `${ROUTES.SHIPPING_TEM}/${productData.delivery_type}`
                            );
                            sessionStorage.setItem("seeLbPrice", true);
                          }}
                        >
                          {t("SEE_CHARGES")}
                        </button>
                      </span>
                    ) : null}
                  </h2>
                )}

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("PRODUCT_IN_STOCKS")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.in_stock) === 1 ? t("YES") : t("NO")}
                  </span>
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
                  {t("SKU")} :{" "}
                  <span className="font-bold">{productData.sku}</span>
                </h2>
                {productData?.show_till !== null && (
                  <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                    {t("PRODUCT_TILL_AVAILBLE")} :{" "}
                    <span className="font-bold">
                      {productData?.show_till
                        ? moment(productData.show_till).format("D MMM YYYY")
                        : ""}
                    </span>
                  </h2>
                )}
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("RETURN")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData.is_return) === 1
                      ? `${productData?.days_of_return} ${t("DAY")}`
                      : t("NO")}
                  </span>
                </h2>

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("PROVINCE")} :{" "}
                  <span className="font-bold">{productData.province_name}</span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("MUNICIPALITY")} :{" "}
                  <span className="font-bold">
                    {productData.municipality_name}
                  </span>
                </h2>
                {parseInt(productData?.delivery_type) == 3 && (
                  <button
                    className="mr-[7px] min-w-[160px] rounded-3xl py-2 px-[14px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center
                 transition-transform duration-500 transform hover:scale-95"
                    onClick={() => setPickup(true)}
                  >
                    {t("PICKUP_ADDRESS")}
                  </button>
                )}
              </div>

              <div>
                <p className="text-base font-semibold mt-1">
                  {parseInt(productData.approve_status) === 0 && (
                    <span className="text-[#9a4987]">{t("PENDING")}</span>
                  )}
                  {parseInt(productData.approve_status) === 1 && (
                    <span className="text-greenClg">{t("APPROVED")}</span>
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 my-7">
                  {/* Total Selling */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_SELLING")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData.total_sells}
                    </span>
                  </div>

                  {/* Total Wishlist */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_WISH")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData.total_wishlist}
                    </span>
                  </div>

                  {/* Total View */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_VIEW")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData.total_views}
                    </span>
                  </div>
                </div>

                {parseInt(productData.approve_status) == 1 && (
                  <button
                    className="mr-[7px] min-w-[160px] rounded-[10px] py-[10px] px-[16px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center transition-transform duration-500 transform hover:scale-95"
                    onClick={() => setIsPromoteOpen(true)}
                  >
                    {t("PRO_PRODUCT")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-greyLightShade pt-[25px] mt-[25px]">
        <h1 className="text-[20px] font-semibold mb-5 relative">
          {t("PRODUCT_DETAILS")}
          <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
        </h1>

        <div className="flex flex-col break-words text-[15px] text-lightBlack font-normal">
          {productData?.key_features &&
            JSON.parse(productData?.key_features)?.map((feature, index) => (
              <p
                key={index}
                className="flex text-[15px] break-words mb-[6px] text-blackShade font-normal"
                style={{ wordBreak: "break-all" }}
              >
                <icons.FaAngleRight className="mt-[4px] pr-2 text-[15px]" />

                {feature}
              </p>
            ))}
        </div>
      </div>

      <div className="border-t border-greyLightShade pt-[25px] mt-[25px]">
        <h1 className="text-[20px] font-semibold mb-5 relative">
          {t("DESC")}
          <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
        </h1>

        <p className="text-[14px] leading-7 text-lightBlack break-words">
          {productData.description}
        </p>
      </div>

      {productData.packages && productData.packages !== "[]" && (
        <div className="border-t border-greyLightShade pt-[25px] mt-[25px]">
          <h1 className="text-[20px] font-semibold mb-5 relative">
            {t("PACKAGE")}
            <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
          </h1>

          <div className="flex flex-col text-[15px] text-lightBlack font-normal">
            {productData?.packages &&
              JSON.parse(productData?.packages)?.map((item, index) => (
                <div key={index} className="flex items-center mb-3">
                  <icons.FaAngleRight className="mt-[4px] pr-2 text-[15px]" />
                  <p style={{ wordBreak: "break-all" }}>{item}</p>
                </div>
              ))}
          </div>
        </div>
      )}
      <div className="border-t border-greyLightShade pt-[25px] mt-[25px]">
        {parseInt(productData?.is_no_variants) != 1 && (
          <>
            <h1 className="text-[20px] font-semibold mb-5 relative">
              {t("ALL_VRIENT")}
              <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
            </h1>
            <div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {productData?.variant_list?.map((variant, index) => {
                  return (
                    <div key={variant.variant_id || index} className="w-full">
                      <div className="flex flex-col justify-between bg-white border border-greyLightShade rounded-[5px] p-4">
                        {/* Variant Options */}
                        <div className="flex whitespace-nowrap overflow-auto pb-2 mb-5">
                          {parseInt(productData?.is_no_variants) !== 1 &&
                            variant?.variant_value?.map((variantOption) => (
                              <span
                                key={variantOption?.variantID}
                                className="text-[#856ca5] bg-[#856ca514] py-[6px] px-3 rounded-[25px] font-semibold mr-3"
                              >
                                {variantOption?.variant_value}
                              </span>
                            ))}
                          <span className="text-[#4870a4] bg-[#4870a424] py-[6px] px-3 rounded-[25px] font-semibold mr-3">
                            {t("WEIGHT")} : {variant?.weight || ""}{" "}
                            {t("LB_WHT")}
                          </span>
                          <span className="text-[#a8427c] bg-[#a8427c14] py-[6px] px-3 rounded-[25px] font-semibold mr-3">
                            {t("QUNATITY")}{" "}
                            {variant?.quantity
                              ? parseFloat(variant.quantity)
                              : ""}
                          </span>
                          <div className="text-right text-[15px] min-w-[6rem]">
                            <p className="py-[6px] px-3">
                              {t("SKU")} :{" "}
                              <span className="font-bold">
                                {variant?.sku || ""}
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* Prices */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
                          <p>
                            {t("PRICE")} :{" "}
                            {`${productData?.currency_symbol}${variant?.price}`}
                          </p>
                          <p>
                            {t("SELLING_PRICE")} :{" "}
                            {`${productData?.currency_symbol}${variant?.selling_price}`}
                          </p>
                        </div>

                        {parseInt(variant?.offer_price) !== 0 && (
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0 mt-2">
                            <p>
                              {t("OFFER_PRICE")} :{" "}
                              {`${productData?.currency_symbol}${variant?.offer_price}`}
                            </p>
                          </div>
                        )}

                        {/* Image */}
                        {Array.isArray(variant?.variant_image) &&
                          variant.variant_image.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-4">
                              {variant.variant_image.map((img, index) => {
                                const imageUrl = `${
                                  img?.variant_image_url || ""
                                }${img?.variant_image || ""}`;
                                return (
                                  imageUrl && (
                                    <div key={index} className="w-[70px] p-1">
                                      <div className="rounded-md w-full border border-whitesh mb-2">
                                        <Image
                                          src={imageUrl}
                                          alt={`Product variant ${index + 1}`}
                                          layout="intrinsic"
                                          width={100}
                                          height={100}
                                          className="w-full object-cover object-center rounded-[4px]"
                                        />
                                      </div>
                                    </div>
                                  )
                                );
                              })}
                            </div>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <DeleteProductModal
        isDeleteModal={isDeleteModal}
        setIsDeleteModal={setIsDeleteModal}
        productID={selectedProductID}
        fetchList={handleBackProduct}
        source="MyProducts"
      />

      <PickupAddressModal
        isPickup={isPickup}
        setPickup={setPickup}
        productData={productData}
      />

      <PromoteModal
        isPromoteOpen={isPromoteOpen}
        setIsPromoteOpen={setIsPromoteOpen}
        productID={productID}
        fetchList={getProductDetail}
      />
    </div>
  );
}
