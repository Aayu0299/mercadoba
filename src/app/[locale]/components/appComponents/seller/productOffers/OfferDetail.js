"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProductImages from "../../../commonComponents/detailsPage/ProductImages";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  acceptOffer,
  getOfferDetail,
  postQueAns,
} from "@/app/services/APIClient";
import { icons } from "../../../commonComponents/Icons";
import moment from "moment";
import { PRODUCT_OFFER_ACTION, ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import DeleteProductModal from "../../modal/DeleteProductModal";
import { getCookie } from "cookies-next";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import CounterOfferModal from "../../modal/CounterOfferModal";
import { formateOfferDate } from "../../../commonComponents/formateName";
import PickupAddressModal from "../../modal/PickupAddressModal";

export default function OfferDetail({ slug }) {
  const t = useTranslations();
  const isAuthenticated = getCookie("isAuthenticated");
  const productID = slug?.[0] ?? null;
  const productVariantID = slug?.[1] ?? null;
  const offer_id = slug?.[2] ?? null;
  const router = useRouter();
  const { setLoading } = useLoader();
  const [productData, setProductData] = useState({});
  const [isDeleteModal, setIsDeleteModal] = useState(false);
  const [selectedProductID, setSelectedProductID] = useState(null);
  const [offerCounterList, setOfferCounterList] = useState([]);
  const [activeTab, setActiveTab] = useState("productDetail");
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [answers, setAnswers] = useState("");
  const [errors, setErrors] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [isPickup, setPickup] = useState(false);

  const visibleQuestions = showAll
    ? productData?.question
    : productData?.question?.slice(0, 4);

  const openOfferModal = (product) => {
    if (isAuthenticated) {
      setSelectedProduct(product);
      setIsOfferModalOpen(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const closeOfferModal = () => {
    setIsOfferModalOpen(false);
    setSelectedProduct(null);
  };

  const openDeleteModal = (productID) => {
    setSelectedProductID(productID);
    setIsDeleteModal(true);
  };

  const handleTabClick = (tab) => {
    if (activeTab !== tab) setActiveTab(tab);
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
      console.error("Error fetching productData detail:", error);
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
      router.push(ROUTES.SELLER_PRODUCT_OFFER);
    }
  }, [productData, router]);

  const handleBackProduct = () => {
    router.push(ROUTES.SELLER_MY_PRODUCTS);
  };

  // handle action
  const handleOfferAction = async (offer_id, actionType, price) => {
    const postData = new FormData();
    postData.append("offer_id", offer_id);
    postData.append("status", actionType);
    postData.append("counter_price", price);
    try {
      setLoading(true);
      const response = await acceptOffer(postData);
      const msg = response?.message;

      if (response?.status_code === STATUS_CODES.SUCCESS) {
          Toster(msg, "success");

          setProductData((prevData) => {
            // Create a deep clone of prevData to ensure immutability
            const updatedProductData = { ...prevData };

    if (Array.isArray(updatedProductData?.offer_counter_list)) {
            updatedProductData.offer_counter_list = updatedProductData.offer_counter_list.map((offerCounter) => {
              if (Array.isArray(offerCounter?.offer_value)) {
                offerCounter.offer_value = offerCounter.offer_value.map((offer) => {
                  if (offer?.offerItemID === offer_id) {
                    return {
                      ...offer,
                      status: actionType,
                      ...(actionType === PRODUCT_OFFER_ACTION.COUNTER && { counter_price: price })
                    };
                  }
                  return offer;
                });
              }
              return offerCounter;
            });
          }

          return updatedProductData;
        });

        fetchOfferDetail();
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };

  const handleAnswerChange = (e, index) => {
    const value = e.target.value;
    const newAnswers = { ...answers, [index]: value };
    setAnswers(newAnswers);

    if (value.trim().length < 5) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [index]: "Minimum 5 characters allowed in Answer.",
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        [index]: false,
      }));
    }
  };

  const handleSubmitAnswer = async (index) => {
    if (!answers[index] || answers[index].trim() === "") {
      setErrors((prevErrors) => ({ ...prevErrors, [index]: true }));
      return;
    }

    const postData = new FormData();
    postData.append("product_id", productID);
    postData.append("description", answers[index]);
    postData.append(
      "question_id",
      productData?.question[index]?.questionanswerID
    );

    try {
      setLoading(true);
      const response = await postQueAns(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        setAnswers((prev) => ({ ...prev, [index]: "" }));
        setErrors((prevErrors) => ({ ...prevErrors, [index]: false }));
        if (productID) {
          fetchOfferDetail();
        }
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="commonPadding commonTopSpace">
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
                <p className="text-[14px] mb-3 font-medium text-darkBlue overflow-hidden whitespace-nowrap text-ellipsis">
                  {productData?.category_name}
                </p>

                {/* price section */}
                <h3 className="text-[15px] font-normal text-blackTxt">
                  {productData?.currency_symbol && (
                    <span className="text-[18px] font-bold text-darkBlue">
                      {parseInt(
                        productData?.variant_list[0]
                          ?.offer_price_with_admin_commission
                      ) != 0 &&
                      parseFloat(
                        productData?.variant_list[0]?.discount_percent
                      ) > 0 &&
                      parseInt(productData?.variant_list[0]?.offer_start_end) ==
                        1 ? (
                        <>
                          {`${productData?.currency_symbol}${productData?.variant_list[0]?.offer_price_with_admin_commission}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${productData?.currency_symbol}${productData?.variant_list[0]?.selling_price}`}
                          </span>
                        </>
                      ) : parseInt(productData?.variant_list[0]?.offer_price) ==
                          0 &&
                        parseFloat(
                          productData?.variant_list[0]?.discount_percent
                        ) > 0 &&
                        parseInt(
                          productData?.variant_list[0]?.offer_start_end
                        ) == 1 ? (
                        <>
                          {`${productData?.currency_symbol}${productData?.variant_list[0]?.product_offer_price}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${productData?.currency_symbol}${productData?.variant_list[0]?.selling_price}`}
                          </span>
                        </>
                      ) : (
                        `${productData?.currency_symbol}${productData?.variant_list[0]?.selling_price}`
                      )}
                    </span>
                  )}
                </h3>
                <div className="flex flex-wrap justify-between items-center mt-2">
                  {productData?.variant_list?.[0]?.product_offer_price && (
                    <h3 className="text-[15px] font-normal text-blackTxt">
                      <span className="text-[18px] font-medium text-darkBlack">
                        {`${productData?.currency_symbol}${productData?.variant_list?.[0]?.product_offer_price}`}{" "}
                        ({t("OFFER_PRICE")})
                      </span>
                    </h3>
                  )}

                  {productData?.discount_percent &&
                    parseInt(productData?.discount_percent) != 0 && (
                      <p className="text-[18px] font-bold text-pink leading-6">
                        {`${parseFloat(productData?.discount_percent).toFixed(
                          0
                        )}% ${t("DIS_OFF")}`}
                      </p>
                    )}
                </div>
              </div>

              {/* detail */}
              <div className="my-[15px] bg-whites p-[10px] rounded-[10px]">
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("BRAND")} :{" "}
                  <span className="font-bold">{productData?.brand_name}</span>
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
                  {t("TOTAL_SOLD")} :{" "}
                  <span className="font-bold">{productData?.total_sells}</span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("SHIPING_TYPE")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData?.shipping_applied) == 1
                      ? t("NATIONAL_SHIPPING")
                      : parseInt(productData?.shipping_applied) === 2
                      ? t("INTERNATIONAL_SHIPPING")
                      : t("PICKUP")}
                  </span>
                </h2>

                {parseInt(productData?.shipping_applied) !== 3 && (
                  <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                    {t("SHIPING_CHRGE")} :{" "}
                    {parseInt(productData?.shipping_applied) === 1 ||
                    parseInt(productData?.shipping_applied) === 2 ? (
                      <span className="font-bold text-darkBlue">
                        <button
                          className="text-[13px] py-[7px] px-[16px] font-normal text-white bg-darkBlue rounded-[25px] relative leading-none inline-block tracking-[0.05em]"
                          onClick={() => {
                            router.push(
                              `${ROUTES.SHIPPING_TEM}/${productData?.shipping_applied}`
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
                    {parseInt(productData?.in_stock) === 1 ? t("YES") : t("NO")}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("FEATURE_PRODUCT")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData?.is_featured) === 1
                      ? t("YES")
                      : t("NO")}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("SKU")} :{" "}
                  <span className="font-bold">{productData?.sku}</span>
                </h2>
                {productData?.show_till !== null && (
                  <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                    {t("PRODUCT_TILL_AVAILBLE")} :{" "}
                    <span className="font-bold">
                      {productData?.show_till
                        ? moment(productData?.show_till).format("D MMM YYYY")
                        : ""}
                    </span>
                  </h2>
                )}

                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("RETURN")} :{" "}
                  <span className="font-bold">
                    {parseInt(productData?.is_return) === 1
                      ? `${productData?.days_of_return} ${t("DAY")}`
                      : t("NO")}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("PROVINCE")} :{" "}
                  <span className="font-bold">
                    {productData?.province_name}
                  </span>
                </h2>
                <h2 className="text-[15px] font-normal text-blackTxt mb-3 mt-[5px]">
                  {t("MUNICIPALITY")} :{" "}
                  <span className="font-bold">
                    {productData?.municipality_name}
                  </span>
                </h2>

                {parseInt(productData?.shipping_applied) == 3 && (
                  <button
                    className="mr-[7px] min-w-[160px] rounded-3xl py-2 px-[14px] text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center
                 transition-transform duration-500 transform hover:scale-95"
                    onClick={() => setPickup(true)}
                  >
                    {t("PICKUP_ADDRESS")}
                  </button>
                )}
              </div>

              {productData?.total_variant <= 3 && (
                <div className="bg-bgcolor text-pich p-[10px] rounded-[5px] mt-3 text-base font-normal">
                  <p>{t("ALERT_TEXT")}</p>
                </div>
              )}

              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 my-7">
                  {/* Total Selling */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_SELLING")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData?.total_sells}
                    </span>
                  </div>

                  {/* Total Wishlist */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_WISH")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData?.total_wishlist}
                    </span>
                  </div>

                  {/* Total View */}
                  <div className="flex justify-between items-center bg-white border border-greyLightShade py-3 px-4 shadow-[0px_2px_8px_#00000014] border-l-4 border-l-slateGray rounded-[10px]">
                    <p className="text-sm sm:text-base">{t("TOTAL_VIEW")}</p>
                    <span className="text-darkBlue text-lg sm:text-xl font-semibold">
                      {productData?.total_views}
                    </span>
                  </div>
                </div>
              </div>

              {/* Variant Show */}
              {productData?.variants_options?.every(
                (variant) => variant.variant_name === "No Variant"
              ) ? null : (
                <>
                  {productData?.variants_options
                    ?.filter((variant) => parseInt(variant.is_no_variant) !== 1) // Fix typo
                    .map((variant) => (
                      <div key={variant.variantID}>
                        <h3 className="mt-3 mb-2 text-[18px] font-semibold">
                          {t("SELECT_TEXT")} {variant.variant_name}
                        </h3>
                        {variant.variant_value
                          ?.filter((value) => value.is_no_variant !== "1") // Fix typo
                          .map((value) => (
                            <p
                              key={value.variantValueID}
                              className="capitalize border-[#c53195] w-fit text-[15px] font-medium text-blackTxt px-[10px] py-[6px] rounded-lg border cursor-pointer"
                            >
                              {value.variant_value}
                            </p>
                          ))}
                      </div>
                    ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap">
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
              <div className="px-3">
                <div className="text-[15px] text-lightBlack font-normal">
                  {productData?.key_features &&
                    JSON.parse(productData?.key_features)?.map(
                      (feature, index) => <p key={index}>{feature}</p>
                    )}
                </div>
              </div>
            </div>
          )}
          {activeTab === "description" && (
            <>
              <h2
                className="text-[18px] pl-3 font-bold leading-7 text-blackTxt"
                style={{ wordBreak: "break-all" }}
              >
                {productData?.name}
              </h2>
              <p className="text-[14px] leading-7 text-lightBlack break-words pl-3">
                {productData?.description}
              </p>
            </>
          )}
        </div>
      </div>

      {/* LIMITED OFFER section  */}
      {productData?.offer_start_date_for_web && (
        <div className="mt-5">
          <h1 className="text-[20px] font-semibold mb-5 relative">
            {t("LIMITED_OFFER")}
            <span className="absolute left-8 transform -translate-x-1/2 bottom-[-5px] w-[60px] h-[4px] bg-darkpink rounded-[10px]"></span>
          </h1>

          <div className="flex flex-col gap-3 mt-2 text-blackShade text-base font-normal">
            <p>
              {" "}
              {t("START_DATE")} :{" "}
              {productData?.offer_start_date_for_web.split(" - ")[0]}
            </p>
            <p>
              {t("END_DATE")} :{" "}
              {productData?.offer_end_date_for_web.split(" - ")[0]}
            </p>
          </div>
        </div>
      )}

      {/* package contain */}
      <div className="mt-5 px-3">
        {productData?.packages && productData?.packages !== "[]" && (
          <>
            <h3 className="text-[32px] font-semibold text-zblackShade mb-3">
              {t("PACKAGE")}
            </h3>
            {Array.isArray(JSON.parse(productData?.packages)) &&
              JSON.parse(productData?.packages).map((packageItem, index) => (
                <p
                  key={index}
                  className="flex text-[15px] break-words mb-[6px] text-blackShade font-normal"
                  style={{ wordBreak: "break-all" }}
                >
                  <icons.FaAngleRight
                    size={18}
                    className="mt-[4px] pr-2 text-[15px]"
                  />
                  {packageItem}
                </p>
              ))}
          </>
        )}
      </div>

      {/* offer detail section  */}
      {productData?.buyer_details && (
        <div className="mt-5">
          <h1 className="text-[20px] font-semibold mb-5 relative">
            {t("OFFER_DETAIL")}
            <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
          </h1>
          <div className="p-4 rounded-[10px] border border-[#6265ac33]">
            <div className="flex">
              <p className="text-[16px] text-slateGray font-normal mr-2">
                {t("BUYER_NAME")}
              </p>
              <span className="text-darkBlue font-bold">
                {productData?.buyer_details.buyer_name}
              </span>
            </div>
            {parseFloat(productData?.buyer_details.product_variant_price) >
              0 && (
              <div className="flex justify-between items-center">
                <div className="flex">
                  <p className="text-[16px] text-slateGray font-normal mr-2">
                    {t("PRODUCT_PRICE")}
                  </p>
                  <span className="text-darkBlue font-bold">
                    {parseInt(
                      productData?.variant_list[0]
                        ?.offer_price_with_admin_commission
                    ) != 0 &&
                    parseFloat(productData?.variant_list[0]?.discount_percent) >
                      0 &&
                    parseInt(productData?.variant_list[0]?.offer_start_end) ==
                      1 ? (
                      <>
                        {`${productData?.currency_symbol}${productData?.variant_list[0]?.offer_price_with_admin_commission}`}
                      </>
                    ) : parseInt(productData?.variant_list[0]?.offer_price) ==
                        0 &&
                      parseFloat(
                        productData?.variant_list[0]?.discount_percent
                      ) > 0 &&
                      parseInt(productData?.variant_list[0]?.offer_start_end) ==
                        1 ? (
                      <>
                        {`${productData?.currency_symbol}${productData?.variant_list[0]?.product_offer_price}`}
                      </>
                    ) : (
                      `${productData?.currency_symbol}${productData?.variant_list[0]?.selling_price}`
                    )}
                  </span>
                </div>
                {parseInt(productData?.buyer_details.quantity) !== 0 && (
                  <div className="px-[10px] py-[5px] bg-litghtViolet text-darkBlue text-[14px] font-semibold text-center rounded-[160px] ml-auto">
                    {t("QUANTITY")} {productData?.buyer_details.quantity}
                  </div>
                )}
              </div>
            )}
            {parseFloat(productData?.buyer_details.product_variant_price) >
              0 && (
              <div className="flex">
                <p className="text-[16px] text-slateGray font-normal mr-2">
                  {t("TOTAL_PRICE")}:
                </p>
                <span className="text-darkBlue font-bold">
                  {parseInt(
                    productData?.variant_list[0]
                      ?.offer_price_with_admin_commission
                  ) !== 0 &&
                  parseInt(productData?.variant_list[0]?.offer_start_end) ==
                    1 &&
                  parseFloat(productData?.variant_list[0]?.discount_percent) > 0
                    ? `${productData?.currency_symbol}${(
                        parseFloat(
                          productData?.variant_list[0]
                            ?.offer_price_with_admin_commission
                        ) *
                        parseFloat(productData?.variant_list[0]?.offer_quantity)
                      ).toFixed(2)}`
                    : `${productData?.currency_symbol}${(
                        parseFloat(
                          productData?.variant_list[0]?.selling_price
                        ) *
                        parseFloat(productData?.variant_list[0]?.offer_quantity)
                      ).toFixed(2)}`}
                </span>
              </div>
            )}
            {parseFloat(productData?.buyer_details.product_offer_price) > 0 && (
              <div className="flex">
                <p className="text-[16px] text-slateGray font-normal mr-2">
                  {t("OFFER_PRICE")}:
                </p>
                <span className="text-darkBlue font-bold">
                  {productData?.currency_symbol}
                  {parseFloat(
                    productData?.buyer_details.product_offer_price
                  ).toFixed(2)}
                </span>
              </div>
            )}
            {parseFloat(productData?.buyer_details.product_counter_price) >
              0 && (
              <div className="flex">
                <p className="text-[16px] text-slateGray font-normal mr-2">
                  {t("COUNTER_PRICE")}:
                </p>
                <span className="text-darkBlue font-bold">
                  {productData?.currency_symbol}
                  {parseFloat(
                    productData?.buyer_details.product_counter_price
                  ).toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* offer status */}
      {productData?.offer_counter_list?.map((offerStatus, index) => (
        <div key={index}>
          {offerStatus?.offer_value?.map((status, idx) => (
            <div key={idx} className="mt-10">
              {status.offerItemID === offer_id && (
                <>
                  <div className="p-4 rounded-[10px] border border-[#6265ac33] flex justify-between">
                    <p className="text-lightBlack text-[16px]">Offer Status:</p>
                    <span className="text-darkBlue">
                      {parseInt(status.status) === 0 && (
                        <b>{t("PENDING_TEXT")}</b>
                      )}
                      {parseInt(status.status) === 1 && <b>{t("ACCEPTED")}</b>}
                      {parseInt(status.status) === 2 && <b>{t("REJECTED")}</b>}
                      {parseInt(status.status) === 3 && (
                        <b>{t("CANCELLED_BUTTON")}</b>
                      )}
                      {parseInt(status.status) === 4 && (
                        <b className="text-info">{t("COUNTER")}</b>
                      )}
                    </span>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ))}

      <div className="mt-5">
        {productData?.offer_counter_list?.some((counter) =>
          counter.offer_value?.some((offer) => {
            return (
              offer.offerItemID === offer_id && parseInt(offer.status) === 0
            );
          })
        ) &&
          productData?.offer_counter_list?.map((counter) =>
            counter.offer_value?.map((offer) =>
              offer.offerItemID === offer_id && parseInt(offer.status) === 0 ? (
                <div key={offer.offerItemID}>
                  <button
                    className="btn bg-greenShade text-white text-[16px] px-4 py-2 rounded-[25px] hover:bg-greenShade transition"
                    onClick={() =>
                      handleOfferAction(
                        offer.offerItemID,
                        PRODUCT_OFFER_ACTION.ACCEPT,
                        offer.product_regular_price,
                        offer.product_offer_price
                      )
                    }
                  >
                    {t("ACCEPT_BUTTON")}
                  </button>
                  <button
                    className="btn bg-redShade text-white text-[16px] px-4 py-2 rounded-[25px] hover:bg-redShade transition mx-2"
                    onClick={() =>
                      handleOfferAction(
                        offer.offerItemID,
                        PRODUCT_OFFER_ACTION.REJECT,
                        offer.product_regular_price,
                        offer.product_offer_price
                      )
                    }
                  >
                    {t("REJECT_BUTTON")}
                  </button>
                  <button
                    className="btn bg-purpleShade text-white text-[16px] px-4 py-2 rounded-[25px] hover:bg-purpleShade transition"
                    onClick={(e) => {
                      e.stopPropagation();
                      openOfferModal(productData);
                    }}
                  >
                    {t("COUNTER")}
                  </button>
                </div>
              ) : null
            )
          )}
      </div>
      {/* question answer field */}
      {productData?.question?.length > 0 && (
        <div className="mt-5">
          <h1 className="text-[20px] text-black font-semibold mb-5 relative">
            {t("QUESTION_ANSWER")}
            <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkpink rounded-[10px]"></span>
          </h1>

          {visibleQuestions && visibleQuestions?.map((item, index) => (
            <div
              key={index}
              className="p-4 mb-4 rounded-[10px] border border-[#6265ac33]"
            >
              {item.description && (
                <div className="flex">
                  <p className="text-[16px] text-black font-semibold mr-3 pr-0 sm:pr-2 min-w-[60px] sm:min-w-[90px]">
                    {t("QUESTION")}
                  </p>
                  <span className="text-text-slateGray">
                    {item.description}
                  </span>
                </div>
              )}

              {item.answer ? (
                <div className="flex justify-between items-center mt-4">
                  <div className="flex">
                    <p className="text-[16px] text-black font-semibold mr-3">
                      {t("ANSWER")}
                    </p>
                    <span
                      className="text-[15px] text-thinGrey pr-0 sm:pr-2 min-w-[60px] sm:min-w-[90px]"
                      style={{
                        wordBreak: "break-word",
                        overflowWrap: "break-word",
                      }}
                    >
                      {item.answer.description}
                    </span>
                  </div>
                  <div className="px-[10px] mt-[-20px] py-[5px] text-black text-[14px] font-semibold text-center rounded-[160px] ml-auto">
                    {formateOfferDate(item.answer.created_date)}
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-[16px] text-black font-semibold mb-2">
                    {t("ANSWER")}
                  </p>
                  <div className="flex">
                    <input
                      type="text"
                      className="w-full px-4 py-2 border-b border-lightPurpleShade focus:outline-none"
                      placeholder="Give Answer..."
                      value={answers[index] || ""}
                      onChange={(e) => handleAnswerChange(e, index)}
                    />
                    <button
                      className="mt-2 px-4 py-2 bg-litghtViolet text-darkBlue rounded-[25px] hover:bg-litghtViolet transition"
                      onClick={() => handleSubmitAnswer(index)}
                    >
                      {t("SUBMIT")}
                    </button>
                  </div>
                  {errors[index] && (
                    <p className="text-red-500 text-[14px] mt-1">
                      {t("PLEASE_ENTER_ANSWER")}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Show More Button */}
          {productData?.question?.length > 4 && !showAll && (
            <button
              className="mt-3 px-8 py-2 bg-dashedBg text-darkBlue rounded-[8px] border-2 border-darkBlue border-dashed hover:bg-dashedBg transition"
              onClick={() => setShowAll(true)}
            >
              {t("SEE_MORE")} ({productData?.question?.length - 4})
            </button>
          )}
        </div>
      )}

      <DeleteProductModal
        isDeleteModal={isDeleteModal}
        setIsDeleteModal={setIsDeleteModal}
        productID={selectedProductID}
        fetchList={handleBackProduct}
        source="MyProducts"
      />

      <CounterOfferModal
        isOfferModalOpen={isOfferModalOpen}
        closeOfferModal={closeOfferModal}
        selectedProduct={selectedProduct}
        handleOfferAction={handleOfferAction}
        offer_id={offer_id}
      />

      <PickupAddressModal
        isPickup={isPickup}
        setPickup={setPickup}
        productData={productData}
      />
    </div>
  );
}
