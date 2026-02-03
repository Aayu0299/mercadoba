"use client";

import React, { memo, useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { icons } from "../commonComponents/Icons";
import { useRouter } from "@/i18n/routing";
import {
  addProductCart,
  getProductDetailData,
  productComponent,
} from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import ReportModal from "./modal/ReportModal";
import { getCookie } from "cookies-next";
import { ROUTES } from "@/app/utils/Constant";
import OfferModal from "./modal/OfferModal";
import { useDispatch, useSelector } from "react-redux";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { updateCartCount } from "@/app/redux/slices/authSlice";
import Toster from "@/app/utils/Toaster";
import {
  formatCategoryName,
  manageUndefined,
} from "../commonComponents/formateName";
import QueAnsPage from "../commonComponents/detailsPage/QueAnsPage";
import UserInfo from "../commonComponents/detailsPage/UserInfo";
import ProductImages from "../commonComponents/detailsPage/ProductImages";
import ProductDetail from "../commonComponents/detailsPage/ProductDetail";

function ProductDetailPage({ slug }) {
  const isAuthenticated = getCookie("isAuthenticated");
  const authData = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const userID = authData?.userInfo?.user_detail?.userID || 0;

  const { setLoading } = useLoader();
  const productID = slug[0];
  const t = useTranslations();
  const router = useRouter();

  const [productData, setProductData] = useState({});
  const [productOrginalData, setOriginalProductData] = useState({});
  const [finalVariantData, setFinalVariantData] = useState([]);

  const [count, setCount] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState([]);

  const allVariantsSelected =
    Object.keys(selectedVariants).length ===
    productData?.variants_options?.length;

  let variantsOptionsArr = productData?.variants_options?.filter(
    (variant) => parseInt(variant.is_no_varinat) !== 1
  );

  // Functions to open modal
  const openModal = () => {
    if (isAuthenticated) {
      setIsModalOpen(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const openOfferModal = () => {
    if (isAuthenticated) {
      setIsOfferModalOpen(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const closeOfferModal = () => {
    setIsOfferModalOpen(false);
  };

  // function for get product detail
  const getProductDetail = useCallback(async () => {
    const params = { userID: userID };
    try {
      setLoading(true);
      const response = await getProductDetailData(productID, params);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        setProductData(response?.data?.product_detail);
        setOriginalProductData(response?.data?.product_detail);
      }
    } catch (error) {
      console.error("Error fetching product detail:", error);
    } finally {
      setLoading(false);
    }
  }, [setLoading, userID, productID]);

  useEffect(() => {
    if (productID) {
      getProductDetail(productID);
    }
  }, [productID, getProductDetail]);

  // Decrease count function
  const handleDecrease = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };
  // Increase count function
  const handleIncrease = () => {
    if (count < productData.total_variant) {
      setCount(count + 1);
    }
  };

  // navigate when catory click
  const handleCategoryClick = (category) => {
    const formattedCategoryName = formatCategoryName(category.name);
    const categoryUrl = `/supermarket/${formattedCategoryName}/${category.categoryID}`;
    router.push(categoryUrl);
  };

  // function for add product to cart
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    // Validate if all variants are selected
    const requiredVariants = productData?.variants_options?.filter(
      (variant) => parseInt(variant.is_no_varinat) !== 1
    );

    const isAllVariantsSelected = requiredVariants?.every(
      (variant) => selectedVariants[variant.variantID]
    );

    if (!isAllVariantsSelected) {
      Toster(t("SELECT_VARIENT"), "error");
      return;
    }

    const variant =
      finalVariantData.length > 0
        ? finalVariantData[0]
        : productData?.variant_list?.[0];

    if (!variant) {
      return;
    }

    const formData = new FormData();
    formData.append("product_varint_id", variant.productVariantID || "");
    formData.append("product_quantity", count?.toString());
    formData.append("user_province", "0");

    try {
      setLoading(true);
      const response = await addProductCart(formData, isAuthenticated);

      if (
        response?.status_code === STATUS_CODES.SUCCESS &&
        response?.data?.cartID
      ) {
        dispatch(updateCartCount());
        Toster(response?.message, "success");
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // update the object according level wise
  function updateObject(input, targetKey, newValue) {
    const output = {};
    let found = false;

    for (const key of Object.keys(input)) {
      output[key] = input[key];

      if (key === targetKey) {
        output[key] = newValue; // Update value
        found = true;
        break; // Stop and remove all keys after this
      }
    }

    if (!found) {
      // If key doesn't exist, add it at the end
      return { ...input, [targetKey]: newValue };
    }

    return output;
  }

  // ------function for get shipping charge list api--------
  const handleVariantSelect = useCallback(
    async (currentVariant, currentValue, nextVariant) => {
      let variantID = currentVariant?.variantID;
      let variantValueID = currentValue?.variantValueID;
      let product_variant_id = currentValue?.product_variant_id;

      const matchingVariant =
        !product_variant_id &&
        productData?.variant_list &&
        productData?.variant_list.length > 0 &&
        productData?.variant_list.find((variant) =>
          variant.variant_value.some((v) => v.variantValueID === variantValueID)
        );

      const productVariantID = matchingVariant
        ? matchingVariant.productVariantID
        : "";

      // Determine the first variant ID
      const firstVariantID = productData?.variants_options?.[0]?.variantID;

      if (variantID === firstVariantID) {
        if (selectedVariants[firstVariantID] === variantValueID) {
          setSelectedVariants({ [firstVariantID]: variantValueID });
          return;
        }
      } else if (
        !selectedVariants[firstVariantID] &&
        variantID !== firstVariantID
      ) {
        return;
      }

      const selectedVariantsFinal = await updateObject(
        selectedVariants,
        variantID,
        variantValueID
      );

      // const updatedSelection = {
      //   ...selectedVariants,
      //   [variantID]:
      //     selectedVariants[variantID] === variantValueID ? "" : variantValueID,
      // };
      // let updatedSelection = {
      //   ...selectedVariants,
      //   [variantID]:
      //     selectedVariants[variantID] === variantValueID ? "" : variantValueID,
      // };

      // if(variantID === firstVariantID && selectedVariants[firstVariantID] && selectedVariants[firstVariantID]!=variantValueID){
      //     updatedSelection = {
      //             [variantID]:
      //               selectedVariants[variantID] === variantValueID ? "" : variantValueID,
      //           };
      //           setCount(1);
      // }
      // console.log("updatedSelection",updatedSelection)
      // Remove undefined keys from updatedSelection
      // const cleanedSelection = Object.fromEntries(
      //   Object.entries(updatedSelection).filter(([_, value]) => value !== "")
      // );

      // If the first variant is deselected, clear all other selections
      // if (!cleanedSelection[firstVariantID]) {
      //   setSelectedVariants({ [firstVariantID]: variantValueID });
      // } else {
      //   setSelectedVariants(cleanedSelection);
      // }
      setSelectedVariants(selectedVariantsFinal);

      // const variant = productData.variant_list?.[0];
      // console.log("cleanedSelection",cleanedSelection)

      // const params = {
      //   product_id: productID,
      //   variantValueid: Object.values(cleanedSelection).join(","),
      //   varianID: Object.keys(cleanedSelection).join(","),
      //   product_variant_id: variant?.productVariantID || "",
      //   user_id: userID,
      // };
      const params = {
        product_id: productID,
        variantValueid: Object.values(selectedVariantsFinal).join(","),
        varianID:
          nextVariant && Object.keys(nextVariant).length > 0
            ? nextVariant.variantID
            : "",
        product_variant_id: product_variant_id
          ? product_variant_id
          : productVariantID,
        user_id: userID,
      };

      try {
        setLoading(true);
        const response = await productComponent(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          if (!nextVariant && response?.data.length > 0) {
            setCount(1);
            let finalVariantData = response?.data[0];
            setProductData((pre) => ({
              ...pre,
              offer_selling_price:
                finalVariantData?.offer_price_with_admin_commission,
              selling_price: finalVariantData?.selling_price,
              total_variant: Number(finalVariantData?.quantity),
              discount_percent: finalVariantData?.discount_percent,
              discount_amount: finalVariantData?.discount_amount,
              gallery_images: finalVariantData.variant_image.map((variant) => {
                return {
                  productAttachmentID: variant.productAttachmentID,
                  gallery_image: variant.variant_image,
                  gallery_image_url: variant.variant_image_url,
                };
              }),
            }));

            setFinalVariantData(response?.data);
          }
          // Flatten variant values from apiData
          const newVariantValues =
            response?.data &&
            response?.data.length > 0 &&
            response?.data?.flatMap((item) => item.variant_value);

          const uniqueByVariantValueID = Object.values(
            newVariantValues.length > 0 &&
              newVariantValues.reduce((acc, item) => {
                acc[item.variantValueID] = item; // keeps the last occurrence
                return acc;
              }, {})
          );

          if (nextVariant && Object.keys(nextVariant).length > 0) {
            setProductData((prev) => ({
              ...prev,
              variants_options: prev.variants_options.map((variant) => {
                if (variant.variantID == nextVariant.variantID) {
                  return {
                    ...variant,
                    variant_value:
                      uniqueByVariantValueID.length > 0 &&
                      uniqueByVariantValueID.map((v) => ({
                        variantValueID: v.variantValueID,
                        variant_value: v.variant_value,
                        is_no_varinat: "0",
                        product_variant_id: v.product_variant_id,
                      })),
                  };
                } else {
                  return variant;
                }
              }),
            }));
          }
        }
      } catch (error) {
        console.error("Error in API call:", error);
      } finally {
        setLoading(false);
      }
    },
    [productID, userID, selectedVariants, productData, setLoading]
  );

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
        <div
          className="col-span-12 sm:col-span-8"
          style={{ minHeight: "450px" }}
        >
          <div className="px-0 sm:px-[15px]">
            <div className="text-gray-800">
              <div className="border-b border-greyLightShade pb-[10px]">
                <div className="flex flex-wrap justify-between items-center">
                  <h2
                    className="text-[24px] font-bold leading-[30px] text-blackTxt"
                    style={{ wordBreak: "break-all" }}
                  >
                    {productData?.name}
                  </h2>
                  <div className="py-[6px] flex flex-wrap">
                    <button
                      className="text-darkBlue text-[16px] font-medium border-dashed border border-darkBlue rounded-lg bg-dashedBg px-[15px] py-[5px]"
                      onClick={openModal}
                    >
                      {t("REPORT")}
                    </button>
                  </div>
                </div>

                {/* category name */}
                <p className="text-[14px] font-medium text-darkBlue leading-[22px] mt-2">
                  {productData?.categoriesArray?.map((category, index) => (
                    <span key={category?.categoryID}>
                      <button
                        onClick={() => handleCategoryClick(category)}
                        className="text-darkBlue"
                      >
                        {category?.name}
                      </button>
                      {index < productData?.categoriesArray?.length - 1 &&
                        " > "}
                    </span>
                  ))}
                </p>
              </div>
              {/* price section */}
              <div className="flex flex-wrap justify-between items-center mt-2">
                <span className="text-[18px] font-bold text-darkBlue">
                  {productData?.offer_selling_price &&
                  parseInt(productData?.offer_selling_price) !== 0 &&
                  parseInt(productData?.discount_percent) > 0 &&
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
                    parseInt(productData?.discount_percent) > 0 &&
                    parseInt(productData?.offer_start_end) == 1 ? (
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
                    <p className="text-[18px] font-bold text-darkBlue leading-6">
                      {`${parseFloat(productData?.discount_percent).toFixed(
                        0
                      )}% ${t("OFF")}`}
                    </p>
                  )}
              </div>

              {/* detail */}
              <ProductDetail t={t} productData={productData} type="detail" />

              {/* button section */}
              {productData?.variants_options?.some(
                (variant) => parseInt(variant?.is_no_varinat) === 1
              ) || allVariantsSelected ? (
                <div>
                  <div className="flex justify-between border border-[#0000001f] rounded-lg max-w-[200px]">
                    <button
                      className={`p-2 ${
                        count === 1
                          ? "cursor-not-allowed bg-clrGray"
                          : "bg-greyShade"
                      }`}
                      onClick={handleDecrease}
                      disabled={count === 1}
                      aria-label="Decrease quantity"
                    >
                      <icons.IoIosRemove size={24} />
                    </button>
                    <span className="flex justify-center items-center p-2 text-base min-w-[30px] text-center border-l border-r border-[#0000001f] flex-1">
                      {count}
                    </span>
                    <button
                      className={`p-2 ${
                        count === productData?.total_variant
                          ? "cursor-not-allowed bg-clrGray"
                          : "bg-greyShade"
                      }`}
                      onClick={handleIncrease}
                      disabled={count === productData?.total_variant}
                      aria-label="Increase quantity"
                    >
                      <icons.IoIosAdd size={24} />
                    </button>
                  </div>
                  {productData?.total_variant <= 3 && (
                    <div className="bg-bgcolor text-pich p-[10px] rounded-[5px] mt-3 text-base font-normal">
                      <p>{t("ALERT_TEXT")}</p>
                    </div>
                  )}
                </div>
              ) : null}

              {/* varient show */}
              <>
                {productData?.variants_options
                  ?.filter((variant) => parseInt(variant.is_no_varinat) !== 1)
                  ?.map((variant, index) => {
                    if (
                      Object.keys(selectedVariants).length > 0 &&
                      index > Object.keys(selectedVariants).length
                    ) {
                      return false;
                    }

                    let nextVariant = variantsOptionsArr[index + 1];

                    return (
                      <div key={variant.variantID}>
                        <h3 className="mt-3 mb-2 text-[18px] font-semibold">
                          {t("SELECT_TEXT")} {variant.variant_name}
                        </h3>
                        <div className="flex gap-2 flex-wrap">
                          {variant?.variant_value &&
                            variant?.variant_value.length > 0 &&
                            variant?.variant_value
                              ?.filter((value) => value?.is_no_varinat !== "1")
                              ?.map((value) => {
                                return (
                                  <p
                                    key={value?.variantValueID}
                                    className={`w-fit text-[15px] font-medium text-blackTxt px-[10px] py-[6px] rounded-lg border ${
                                      selectedVariants[variant?.variantID] ===
                                      value?.variantValueID
                                        ? "border-[#c53195]"
                                        : "border-[#dddddd]"
                                    } cursor-pointer`}
                                    onClick={() =>
                                      handleVariantSelect(
                                        variant,
                                        value,
                                        nextVariant
                                      )
                                    }
                                  >
                                    {value?.variant_value}
                                  </p>
                                );
                              })}
                        </div>
                      </div>
                    );
                  })}
              </>

              <div>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    className="min-w-[160px] rounded-[10px] py-[15px] px-[16px] text-[13px] sm:text-[15px] font-normal text-white bg-darkBlue flex items-center justify-center
                    transition-transform duration-500 transform hover:scale-95"
                    onClick={() => {
                      handleAddToCart(productData);
                    }}
                  >
                    <icons.IoCart fill="white" className="mr-1" size={20} />
                    {t("ADD_CART")}
                  </button>
                  {productData?.variants_options?.some(
                    (variant) =>
                      parseInt(variant?.is_no_varinat) == 1 &&
                      parseInt(productData?.make_and_offer_option) == 1
                  ) ||
                  (allVariantsSelected &&
                    parseInt(productData?.make_and_offer_option) == 1) ? (
                    <button
                      className="m-[7px] ml-0 lg:ml-0 min-w-[160px] rounded-[10px] py-[12px] px-[16px] text-[13px] sm:text-[15px] font-semibold text-white bg-greyBackGround flex items-center justify-center transition-transform duration-500 transform hover:scale-95"
                      onClick={openOfferModal}
                    >
                      <icons.FaPercent
                        fill="white"
                        className="mr-1"
                        size={14}
                      />
                      {t("MAKE_OFFER")}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* user description */}
      <UserInfo t={t} productData={productData} />

      {/* package contain */}
      <div className="mt-5">
        {productData?.packages && productData?.packages !== "[]" && (
          <>
            <h3 className="text-xl font-normal text-zblackShade mb-3">
              {t("PACK_CONTAIN")}
            </h3>
            {Array.isArray(JSON.parse(productData?.packages)) &&
              JSON.parse(productData?.packages)?.map((packageItem, index) => (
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

      {/* Question Answer &  Similar Products Section */}
      <QueAnsPage
        t={t}
        productData={productData}
        productID={productID}
        fetchDetail={getProductDetail}
      />

      <ReportModal
        isModalOpen={isModalOpen}
        closeModal={closeModal}
        productID={productID}
      />

      <OfferModal
        isOfferModalOpen={isOfferModalOpen}
        closeOfferModal={closeOfferModal}
        productData={productData}
        count={count}
      />
    </div>
  );
}

export default memo(ProductDetailPage);
