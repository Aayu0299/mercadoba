"use client";

import React, { useCallback, useEffect, useState } from "react";
import NoDatafound from "../commonComponents/NoDatafound";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useTranslations } from "next-intl";
import {
  addProductCart,
  addProductWishlist,
  getAllSellerList,
  productWishlistCount,
  removeProductCart,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { icons } from "../commonComponents/Icons";
import { images } from "../commonComponents/Images";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import { CATEGORY_TYPE, LIMIT, ROUTES } from "@/app/utils/Constant";
import { getCookie } from "cookies-next";
import { useDispatch } from "react-redux";
import { setWishCount, updateCartCount } from "@/app/redux/slices/authSlice";

export default function StoreDetailPage({ slug }) {
  const sellerId = slug[0];
  const { setLoading } = useLoader();
  const dispatch = useDispatch();
  const t = useTranslations();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");
  const [sellers, setSellers] = useState([]);
  const limit = LIMIT.LIMIT_DATA;
  const [products, setProducts] = useState([]);
  const [nextOffset, setNextOffset] = useState(0);
  const [cartStatus, setCartStatus] = useState({});

  const fetchSellerProducts = useCallback(
    async (offset) => {
      const params = { limit, offset };

      try {
        setLoading(true);
        const response = await getAllSellerList(params, sellerId);

        if (response?.status_code === STATUS_CODES.SUCCESS) {
          const sellerData = response?.data?.sellerdata?.[0];

          if (sellerData) {
            setSellers(response.data.sellerdata);
            const newProducts = sellerData?.sellerProductlist || [];

            setProducts((prev) =>
              offset === 0 ? newProducts : [...prev, ...newProducts]
            );

            setNextOffset(sellerData?.nextOffset || 0);
          }
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    },
    [sellerId, setLoading]
  );

  useEffect(() => {
    fetchSellerProducts(0);
  }, [fetchSellerProducts]);

  const handleLoadMore = () => {
    if (nextOffset > 0) {
      fetchSellerProducts(nextOffset);
    }
  };

  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  // function for add product to cart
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
          [product?.productID]: {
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
  const handleRemoveProductCart = async (product) => {
    const cartID = cartStatus[product?.productID]?.cartID;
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
          [product?.productID]: {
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

  const handleAddToWishlist = async (productID) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_id", productID);

    try {
      setLoading(true);
      const response = await addProductWishlist(formData, isAuthenticated);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        const updatedProducts = products?.map((product) => {
          if (product?.productID == productID) {
            return {
              ...product,
              is_wishlist: product?.is_wishlist === "0" ? "1" : "0",
            };
          }
          return product;
        });
        setProducts(updatedProducts);
        (await isAuthenticated) && getProductWishCount();
      }
      setLoading(false);
    } catch (error) {
      console.error("Error updating wishlist:", error);
      setLoading(false);
    }
  };

  const getProductWishCount = useCallback(async () => {
    try {
      const response = await productWishlistCount();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(setWishCount(response?.data?.count));
      }
    } catch (error) {
      console.error("Failed to fetch wishlist count:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    isAuthenticated && getProductWishCount();
  }, [getProductWishCount, isAuthenticated]);

  return (
    <div className="commonPadding commonTopSpace">
      <div className="">
        {sellers?.length > 0 ? (
          sellers?.map((seller) => (
            <div key={seller.seller_id}>
              <h3 className="text-blackTxt text-2xl font-medium mb-4">
                {seller?.full_name}
              </h3>
              <div className="my-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
                {products.length > 0 &&
                  products?.map((product) => (
                    <div
                      key={product?.productID}
                      onClick={() => navigateToProductDetail(product)}
                      className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
                    >
                      <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
                        {/* Condition Tag */}
                        {product?.category_type != CATEGORY_TYPE.FOOD && (
                          <div
                            className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                              parseInt(product?.condition_id) === 2
                                ? "bg-purple"
                                : "bg-navy"
                            }`}
                          >
                            {parseInt(product?.condition_id) === 2
                              ? t("USED")
                              : t("NEW")}
                          </div>
                        )}

                        {/* Rating */}
                        {parseFloat(product?.product_rating) !== 0.0 && (
                          <div className="absolute top-4 right-4 z-10 bg-[#ffbe01] text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex flex-col items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)]">
                            <icons.IoMdStar
                              size={16}
                              className="text-white mb-[2px]"
                            />
                            <span className="text-[12px] font-semibold text-white">
                              {parseFloat(product?.product_rating).toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product Image */}
                      <div className="p-[10px]">
                        <div className="relative group">
                          <div className="overflow-hidden rounded-[15px]">
                            <Image
                              alt="product"
                              src={
                                product?.feature_image
                                  ? `${product?.feature_image_url}${product?.feature_image}`
                                  : images?.bike
                              }
                              width={244}
                              height={304}
                              layout="responsive"
                              className="rounded-[15px] object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                              priority={true}
                            />
                          </div>
                        </div>

                        <div className="absolute left-2 right-2 bottom-[115px] flex justify-between items-center mb-5 px-[15px]">
                          {parseInt(product.is_wishlist) == 1 ? (
                            <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                              <icons.IoMdHeart
                                size={24}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToWishlist(product?.productID);
                                }}
                                className="animate-blink text-[24px] m-[1px]"
                                style={{ color: "#6265ac" }}
                              />
                            </div>
                          ) : (
                            <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                              <icons.IoMdHeartEmpty
                                size={24}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddToWishlist(product?.productID);
                                }}
                                className="text-[24px] m-[1px]"
                              />
                            </div>
                          )}

                          {parseInt(product?.is_no_variants) == 1 && (
                            <Image
                              src={
                                cartStatus[product?.productID]?.is_cart || ""
                                  ? images.AddCart
                                  : images.Cart
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (cartStatus[product?.productID]?.is_cart) {
                                  handleRemoveProductCart(product);
                                } else {
                                  handleAddToCart(product);
                                }
                              }}
                              alt="product"
                              className="h-[44px] z-10 w-[44px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                              width={42}
                              height={42}
                            />
                          )}
                          {parseInt(product.delivery_in) == 1 && (
                            <Image
                              src={images.fastDelivery}
                              alt="Fast Delivery"
                              className="p-[7px] z-10 text-darkBlue text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                            />
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="px-[13px] mt-10">
                          <p className="text-[14px] mt-2 font-medium text-pink overflow-hidden whitespace-nowrap text-ellipsis">
                            {product?.category_name}
                          </p>

                          <h3 className="cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                            {product?.name}
                          </h3>

                          {/* Price and Discount */}
                          <div className="flex items-center justify-between sm:truncate">
                            <span className="text-[18px] font-bold text-darkBlue">
                              {product?.offer_selling_price &&
                              parseInt(product?.offer_selling_price) !== 0 &&
                              parseFloat(product?.discount_percent) > 0 &&
                              parseInt(product?.offer_start_end) === 1 ? (
                                <>
                                  {`${product?.currency_symbol}${product?.offer_selling_price}`}
                                  <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                                    {`${product?.currency_symbol}${product?.selling_price}`}
                                  </span>
                                </>
                              ) : (
                                `${product?.currency_symbol}${product?.selling_price}`
                              )}
                            </span>

                            {product?.discount_percent > 0 && (
                              <span className="ml-2 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap">
                                {`${t("SAVE")} ${parseFloat(
                                  product?.discount_percent
                                ).toFixed(0)}%`}
                              </span>
                            )}
                          </div>

                          {/* Stock & Delivery */}
                          <div className="flex items-center justify-between sm:truncate">
                            <div className="flex-1">
                              {product?.delivery_in > 0 ? (
                                <p className="text-[14px] font-medium text-darkBlack">
                                  {t("DELIVERY")} {product?.delivery_in}{" "}
                                  {parseInt(product?.delivery_in) === 1
                                    ? t("DAY_TEXT")
                                    : t("DAYS_TEXT")}
                                </p>
                              ) : (
                                <span></span>
                              )}
                            </div>

                            <div className="flex justify-between items-center w-full">
                              <p className="text-darkBlack text-sm font-medium">
                                {isAuthenticated
                                  ? product.delivery_type === "3"
                                    ? t("PICKUP_IN")
                                    : t("DELIVERY") + " " + product.transit_time
                                  : product.delivery_type === "3"
                                  ? t("PICKUP_IN")
                                  : t("FAST_SHIPPING")}
                              </p>

                              {parseInt(product.in_stock) === 1 && (
                                <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                                  {t("IN_STOCK")}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
              <div className="text-center">
                {nextOffset > 0 && (
                  <button
                    className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded"
                    onClick={handleLoadMore}
                  >
                    {t("LOAD_MORE")}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <NoDatafound t={t} />
        )}
      </div>
    </div>
  );
}
