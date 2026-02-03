"use client";

import React, { memo, useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { icons } from "../commonComponents/Icons";
import { getOfferDetail } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import QueAnsPage from "../commonComponents/detailsPage/QueAnsPage";
import UserInfo from "../commonComponents/detailsPage/UserInfo";
import ProductImages from "../commonComponents/detailsPage/ProductImages";
import ProductDetail from "../commonComponents/detailsPage/ProductDetail";
import { getCookie } from "cookies-next";
import ReportModal from "./modal/ReportModal";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";
import { manageUndefined } from "../commonComponents/formateName";
import {
  updateCartItemInfo,
  updateCartItemSelected,
} from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";

function ProductDetailPage({ slug }) {
  const dispatch = useDispatch();
  const t = useTranslations();
  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();

  const router = useRouter();

  const productID = slug?.[0] ?? null;
  const productVariantID = slug?.[1] ?? null;
  const offer_id = slug?.[2] ?? null;

  const [productData, setProductData] = useState({});
  const [offerCounterList, setOfferCounterList] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Functions to open modal
  const openModal = () => {
    if (isAuthenticated) {
      setIsModalOpen(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Function to fetch offer details
  const fetchOfferDetail = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    const params = {
      product_id: productID,
      variant_id: productVariantID,
      offerItem_id: offer_id,
    };

    try {
      setLoading(true);
      const response = await getOfferDetail(params);
      if (response) {
        setProductData(response?.data?.product_detail);
        if (response?.data?.product_detail?.offer_counter_list) {
          setOfferCounterList(
            response?.data?.product_detail?.offer_counter_list
          );
        }
      }
    } catch (error) {
      console.error("Error fetching product detail:", error);
    } finally {
      setLoading(false);
    }
  }, [
    isAuthenticated,
    router,
    setLoading,
    productID,
    productVariantID,
    offer_id,
  ]);

  useEffect(() => {
    if (productID) {
      fetchOfferDetail();
    }
  }, [productID, fetchOfferDetail]);

  useEffect(() => {
    if (productData == undefined) {
      router.push(ROUTES.OFFER);
    }
  }, [productData, router]);

  // Extract status and quantity
  const productOffer = offerCounterList
    ?.flatMap((item) => item.offer_value)
    ?.find((offer) => offer.offerItemID === offer_id);

  const status = productOffer?.status;
  const quantity = productOffer?.quantity;
  const productOfferPrice = productOffer?.product_offer_price;

  const navigateToCheckout = () => {
    let cardItem = {
      cardItems: offer_id,
      shipping_type: 1,
      shipping_address_id: 0,
    };
    dispatch(updateCartItemSelected([cardItem]));
    dispatch(
      updateCartItemInfo({
        shipping_address_id: 0,
        is_offer: 1,
        coupon_code: null,
        is_delivery: 1,
        offer_item_id: offer_id,
        payment_type: 7,
      })
    );
    const productDetailUrl = `/checkout/offer/${offer_id}`;
    router.push(productDetailUrl);
  };

  return (
    <div className="commonPadding commonTopSpace">
      <div className="grid grid-cols-12 gap-3 ">
        {/* Image Column */}
        <ProductImages
          t={t}
          productData={productData}
          setProductData={setProductData}
          showWishList={true}
          showNew={true}
        />

        {/* Content Column */}
        <div className="col-span-12 sm:col-span-8">
          <div className="px-0 sm:px-[15px]">
            <div className="text-gray-800">
              <div className="border-b border-greyLightShade pb-[10px]">
                <h2
                  className="text-[24px] font-bold leading-[30px] text-blackTxt"
                  style={{ wordBreak: "break-all" }}
                >
                  {productData?.name}
                </h2>

                {/* category name */}
                <p className="text-[14px] font-medium text-darkBlue leading-[22px] mt-2">
                  {productData?.categoriesArray?.map((category, index) => (
                    <span key={category.categoryID}>
                      <button className="text-darkBlue">{category.name}</button>
                      {index < productData?.categoriesArray.length - 1 && " > "}
                    </span>
                  ))}
                </p>
              </div>
              {/* price section */}
              <div className="flex flex-wrap justify-between items-center mt-2">
                <span className="text-[18px] font-bold text-darkBlue">
                  {productData?.offer_selling_price &&
                  parseInt(productData?.offer_selling_price) !== 0 &&
                  parseFloat(productData?.discount_percent) > 0 &&
                  parseInt(productData?.offer_start_end) === 1 ? (
                    <>
                      {`${manageUndefined(
                        productData?.currency_symbol
                      )}${manageUndefined(productData?.offer_selling_price)}`}
                      <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                        {`${manageUndefined(
                          productData?.currency_symbol
                        )}${manageUndefined(productData?.selling_price)}`}
                      </span>
                    </>
                  ) : parseInt(productData?.offer_selling_price) == 0 &&
                    parseFloat(productData?.discount_percent) > 0 &&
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
                {productData?.discount_percent &&
                  parseInt(productData?.discount_percent) !== 0 && (
                    <p className="text-[22px] font-bold text-pichi leading-6">
                      {`${parseFloat(productData?.discount_percent).toFixed(
                        0
                      )}% ${t("OFF")}`}
                    </p>
                  )}
              </div>
              <div className="flex flex-wrap justify-between items-center my-1">
                <p className="text-[18px] font-bold text-darkBlue">
                  {parseInt(productData?.offer_start_end) !== 0
                    ? `${manageUndefined(productData?.currency_symbol)}${(
                        parseFloat(productData?.offer_selling_price) * quantity
                      ).toFixed(2)}`
                    : `${productData?.currency_symbol}${(
                        parseFloat(productData?.selling_price) * quantity
                      ).toFixed(2)}`}
                  <span className="text-[14px] text-offerGrey ml-2 font-medium">
                    ({t("TOTAL_PRICE")})
                  </span>
                </p>

                <div className="px-[10px] py-[5px] z-10 bg-litghtViolet text-darkBlue text-[14px] font-semibold text-center rounded-[160px] flex items-center justify-center">
                  {t("QUANTITY")} {quantity ?? ""}
                </div>
              </div>

              <p className="text-[22px] font-bold text-blackTxt">
                {productOfferPrice
                  ? `${manageUndefined(
                      productData?.currency_symbol
                    )}${manageUndefined(productOfferPrice)}`
                  : `${manageUndefined(
                      productData?.currency_symbol
                    )}${manageUndefined(productData?.selling_price)}`}
                <span className="text-[14px] text-offerGrey ml-2 font-semibold">
                  ({t("OFFER_PRICE")})
                </span>
              </p>

              {productData?.buyer_details?.product_counter_price > 0.0 && (
                <p className="text-[1rem] mt-1 font-bold text-darkBlackShade flex flex-wrap items-baseline">
                  <span className="mr-1 text-skyBlue font-black whitespace-nowrap">
                    {t("COUNTER_PRICE")} :
                  </span>{" "}
                  {productData?.currency_symbol}
                  {productData?.buyer_details?.product_counter_price}
                </p>
              )}

              {/* Status */}
              <p className="text-[1rem] font-medium mt-1">
                {parseInt(status) === 0 && (
                  <span className="text-yellow font-medium">
                    {t("PENDING")}
                  </span>
                )}
                {parseInt(status) === 1 && (
                  <span className="text-green font-medium">
                    {t("ACCEPTED")}
                  </span>
                )}
                {parseInt(status) === 2 && (
                  <span className="text-red-500 font-medium">
                    {t("REJECTED")}
                  </span>
                )}
              </p>

              {/* detail */}
              <ProductDetail t={t} productData={productData} type="offer" />

              {/* Variant Show */}
              {parseInt(productData?.is_no_variants) != 1 ? (
                <>
                  {productData?.variants_options?.map((variant) => (
                    <div key={variant.variantID}>
                      <h3 className="mt-3 mb-2 text-[18px] font-semibold">
                        {t("SELECT_TEXT")} {variant.variant_name}
                      </h3>
                      {variant.variant_value?.map((value) => (
                        <p
                          key={value.variantValueID}
                          className="border-[#c53195] w-fit text-[15px] font-medium text-blackTxt px-[10px] py-[6px] rounded-lg border cursor-pointer"
                        >
                          {value.variant_value}
                        </p>
                      ))}
                    </div>
                  ))}
                </>
              ) : null}

              {/* button section */}
              <div className="my-2">
                {parseInt(status) !== 2 && (
                  <button
                    className="mr-[7px] min-w-[160px] rounded-[10px] py-[15px] px-[16px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center
                    transition-transform duration-500 transform hover:scale-95"
                    onClick={() => navigateToCheckout()}
                  >
                    {t("CHECKOUT")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* user description */}
      <UserInfo t={t} productData={productData} />

      <div className="py-[6px] flex flex-wrap mb-6 mt-3">
        <button
          className="text-darkBlue text-[16px] font-medium border-dashed border border-darkBlue rounded-lg bg-dashedBg px-[15px] py-[5px]"
          onClick={openModal}
        >
          {t("REPORT")}
        </button>
      </div>

      <div>
        {productData?.packages && productData?.packages !== "[]" && (
          <>
            <h3 className="text-[25px] font-medium text-zblackShade mb-3">
              {t("PACK_CONTAIN")}
            </h3>
            <p
              className="flex text-[15px] break-words mb-[6px] text-blackShade font-normal"
              style={{ wordBreak: "break-all" }}
            >
              <icons.FaAngleRight className="mt-[4px] pr-2 text-[15px]" />

              {Array.isArray(JSON.parse(productData?.packages)) &&
                JSON.parse(productData?.packages)[0]}
            </p>
          </>
        )}
      </div>

      {/* Question Answer &  Similar Products Section */}
      <QueAnsPage
        t={t}
        productData={productData}
        productID={productID}
        fetchDetail={fetchOfferDetail}
      />

      <ReportModal
        isModalOpen={isModalOpen}
        closeModal={closeModal}
        productID={productID}
      />
    </div>
  );
}

export default memo(ProductDetailPage);
