"use client";

import Image from "next/image";
import React, { memo, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { images } from "../../commonComponents/Images";
import { useRouter } from "@/i18n/routing";
import { PRODUCT_VIEW_ALL, ROUTES } from "@/app/utils/Constant";
import { getCookie } from "cookies-next";
import { addProductCart, removeProductCart } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { updateCartCount } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";

function SuperMarketList({
  supermarketListData,
  title,
  productListData,
  route,
}) {
  const category_image = supermarketListData?.category_image || "";
  const image = supermarketListData?.image || "";
  const imageUrl = category_image && image ? `${category_image}${image}` : "";

  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();
  const [cartStatus, setCartStatus] = useState({});

  // function for view all product
  const handleViewAllClick = () => {
    router.push(route);
  };

  // function for redirect to product detail page
  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  useEffect(() => {
    const initialStatus = {};
    productListData?.data?.forEach((product) => {
      initialStatus[product?.productID] = {
        is_cart: product?.is_cart === "1",
        cartID: product?.cartItemID || null,
      };
    });
    setCartStatus(initialStatus);
  }, [productListData]);

  // Handle adding a product to the cart
  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_varint_id", product?.productVariantID || "");
    formData.append("product_quantity", product?.in_stock || "0");
    formData.append("user_province", "0");
    try {
      setLoading(true);
      const response = await addProductCart(formData, isAuthenticated);
      if (
        response?.status_code === STATUS_CODES.SUCCESS &&
        response?.data?.cartID
      ) {
        setCartStatus((prev) => ({
          ...prev,
          [product.productID]: {
            is_cart: true,
            cartID: response?.data?.cartID,
          },
        }));
        dispatch(updateCartCount());
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a product from the cart
  const handleRemoveFromCart = async (product) => {
    const cartID = cartStatus[product.productID]?.cartID;
    if (!cartID) {
      console.error("No cartID found to remove the product");
      return;
    }
    try {
      setLoading(true);
      const response = await removeProductCart(cartID);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setCartStatus((prev) => ({
          ...prev,
          [product.productID]: {
            is_cart: false,
            cartID: null,
          },
        }));
        dispatch(updateCartCount());
      } else {
        console.error("Failed to remove from cart:", response?.message);
      }
    } catch (error) {
      console.error(
        "Error removing from cart:",
        error.response || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {productListData?.totalRecord > 0 ? (
        <div>
          {supermarketListData && (
            <div className="px-4 md:px-8 lg:px-0">
              <div className="mt-7 flex flex-col items-center text-center">
                <div className="text-[22px] text-darkpink font-medium mb-[5px]">
                  <h1>{t("FOR_YOU")}</h1>
                </div>
                <span className="w-[30px] h-[4px] bg-darkBlue rounded-[10px]"></span>
                <h3 className="text-[32px] font-medium text-zblackShade capitalize">
                  {title}
                </h3>

                {productListData?.totalRecord >
                  PRODUCT_VIEW_ALL.PRODUCT_LIMIT && (
                  <button
                    onClick={handleViewAllClick}
                    className="mt-2 text-white bg-darkBlue text-[15px] py-2 px-4 rounded-full font-medium transition-transform duration-500 transform hover:scale-x-95 cursor-pointer"
                    style={{ fontWeight: 500 }}
                  >
                    {t("VIEW_ALL")}
                  </button>
                )}
              </div>

              <div className="mt-8 flex flex-col lg:flex-row gap-6">
                <div className="w-full lg:w-1/3 h-fit bg-white border-2 border-[#ebebeb] overflow-hidden rounded-[15px]">
                  {imageUrl && (
                    <Image
                      src={imageUrl}
                      alt="category image"
                      className="w-full h-full object-cover rounded-[15px]"
                      width={150}
                      height={150}
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="w-full lg:w-2/3 mb-[40px]">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-7 md:gap-8">
                    {productListData &&
                      productListData?.data?.map((item, index) => (
                        <div
                          key={index}
                          onClick={() => navigateToProductDetail(item)}
                          className="bg-white border-2 border-[#ebebeb] rounded-[15px] relative"
                        >
                          <Image
                            src={`${item?.feature_image_url}${item?.feature_image}`}
                            alt="category image"
                            width={180}
                            height={200}
                            loading="lazy"
                            className="w-full h-full object-cover rounded-[15px]"
                          />

                          {parseInt(item?.is_no_variants) === 1 && (
                            <div
                              className="absolute bottom-[-20px] left-3 md:left-5 z-20 cursor-pointer bg-white  rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(98,101,172,0.37)] transition-all duration-400"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (cartStatus[item?.productID]?.is_cart) {
                                  handleRemoveFromCart(item);
                                } else {
                                  handleAddToCart(item);
                                }
                              }}
                            >
                              <Image
                                src={
                                  cartStatus[item?.productID]?.is_cart || ""
                                    ? images?.AddCart
                                    : images?.Cart
                                }
                                alt="product"
                                className="h-[42px] z-10 w-[42px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                                width={42}
                                height={42}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        ""
      )}
    </>
  );
}

export default memo(SuperMarketList);
