"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import {
  updateCartCount,
  updateCartItemInfo,
  updateCartItemSelected,
} from "@/app/redux/slices/authSlice";
import {
  checkoutContinue,
  productCartList,
  removeProductCart,
  updateCartItem,
} from "@/app/services/APIClient";
import { QUANTITY_UPDATE_TYPE, ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { getCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import NoDatafound from "../../commonComponents/NoDatafound";
import { useRouter } from "@/i18n/routing";
import { icons } from "../../commonComponents/Icons";
import {
  formatCurrencyWithMinus,
  formatCurrencyWithPlus,
} from "../../commonComponents/formateName";
import EmptyAlert from "../modal/EmptyAlert";

function ProductCartList() {
  const dispatch = useDispatch();
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const isAuthenticated = getCookie("isAuthenticated");
  const [cartList, setCartList] = useState([]);
  const [amountDetails, setAmountDetails] = useState({});

  const userInfo = useSelector((state) => state.auth.userInfo);
  const authData = useSelector((state) => state?.auth);
  const cartCount = useSelector((state) => state.auth.cartCount);

  const UserId = authData?.userInfo?.user_detail?.userID;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cartData, setCartData] = useState({});

  //  function for get product cart list
  const getProductCartList = useCallback(async () => {
    try {
      const response = await productCartList();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setCartData(response?.data);
        setCartList(response?.data?.cart_list);
        if (response?.data?.amount_details) {
          setAmountDetails(response?.data?.amount_details);
        }
      }
    } catch (error) {
      console.error("Failed to fetch wishlist count:", error);
    }
  }, []);

  useEffect(() => {
    isAuthenticated && getProductCartList();
  }, [getProductCartList, isAuthenticated, userInfo]);

  // Process cartList to group products under shipping types
  const groupedCartList = cartList?.map((seller) => {
    return {
      sellerId: seller.id,
      sellerName: seller.name,
      products: [
        ...(seller.nationalshipping?.products || []),
        ...(seller.internationalshipping?.products || []),
        ...(seller.pickup?.products || []),
      ],
    };
  });

  const handleRemoveFromCart = async (cartID) => {
    if (!cartID) {
      return;
    }
    try {
      setLoading(true);
      const response = await removeProductCart(cartID);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setCartList((prevCartList) =>
          prevCartList.filter((item) => item?.cartItemID !== cartID)
        );
        if (response?.data?.amount_details) {
          setAmountDetails(response?.data?.amount_details);
        } else {
          await getProductCartList();
        }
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

  // function for view all product
  const handleShopProduct = () => {
    router.push(ROUTES.SHOP);
  };

  // function for update cart
  const handleUpdateProduct = async (item, type) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const variant = item?.productVariantID;
    const cartId = item?.cartItemID;
    if (!variant) {
      return;
    }
    item.quantity = Number(item.quantity);
    if (isNaN(item.quantity)) {
      console.error("item.quantity is not a valid number:", item.quantity);
      return;
    }
    if (
      type !== QUANTITY_UPDATE_TYPE.INCREASE &&
      type !== QUANTITY_UPDATE_TYPE.DECREASE
    ) {
      return;
    }
    if (type === QUANTITY_UPDATE_TYPE.DECREASE && item.quantity <= 1) {
      return;
    }
    const updatedQuantity =
      type === QUANTITY_UPDATE_TYPE.INCREASE
        ? item.quantity + 1
        : item.quantity - 1;

    setCartList((prevCartList) =>
      prevCartList.map((cartItem) => {
        if (cartItem.cartItemID === cartId) {
          const updatedCartItem = { ...cartItem, quantity: updatedQuantity };
          return updatedCartItem;
        }
        return cartItem;
      })
    );

    const formData = {
      product_varint_id: variant,
      product_quantity: 1,
      type: type,
    };
    try {
      setLoading(true);
      const response = await updateCartItem(cartId, formData);
      if (
        response?.status_code === STATUS_CODES.SUCCESS &&
        response?.data?.amount_details
      ) {
        dispatch(updateCartCount());
        getProductCartList();
      }
    } catch (error) {
      console.error("Error updating cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // cart confirmation api
  const getContinue = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    if (!UserId) {
      return;
    }
    if (Object.keys(cartData).length == 0) {
      return;
    }
    const params = {
      user_id: UserId,
      count: cartData?.total_records,
      type: "",
    };

    try {
      setLoading(true);
      const data = await checkoutContinue(params);

      if (data?.flag == 0) {
        setIsModalOpen(true);
      }
      return data;
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, router, UserId, cartCount, cartData, setLoading]);

  const navigateToCheckout = async () => {
    try {
      const data = await getContinue(); // Wait for API response
      if (data?.flag == 0) {
        return; // Stop navigation if flag is 0
      }
      const productDetailUrl = `/checkout/${1}`;
      if (cartList.length > 0) {
        let cardItem = cartList?.map((item) => ({
          cardItems: item.cartItemID,
          shipping_type: 1,
          shipping_address_id: 0,
        }));

        dispatch(updateCartItemSelected(cardItem));
        dispatch(
          updateCartItemInfo({
            shipping_address_id: 0,
            is_offer: 0,
            coupon_code: null,
            is_delivery: 1,
            offer_item_id: 0,
            payment_type: 7,
          })
        );
      }
      router.push(productDetailUrl);
    } catch (error) {
      console.error("Error in navigateToCheckout:", error);
    }
  };

  // function for navigate to product detail
  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  return (
    <div className="">
      {cartList?.length > 0 ? (
        <div className="commonPadding bg-darkGrey mb-[-40px] mt-[-10px]  py-5 pt-30 minDesktop:pt-[80px] tab:pt-[85px]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:mt-8 mb-10">
            <div className="h-fit lg:col-span-2 shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white p-5">
              <h3 className="text-[20px] text-blackTxt font-semibold mb-4 border-b border-greyLightShade pb-2">
                {t("SHOPING_CART")}
              </h3>
              <div className="space-y-5">
                {groupedCartList &&
                  groupedCartList?.map((seller) => (
                    <div key={seller.sellerId} className="py-2">
                      {/* Display Seller Name Once */}
                      <p className="text-[#626262] text-sm font-medium mt-[10px]">
                        {t("SELLER")} :{" "}
                        <span className="text-[#252525] font-normal">
                          {seller.sellerName}
                        </span>
                      </p>

                      {/* Display Products */}
                      {seller?.products?.map((item) => (
                        <div
                          key={item.cartItemID}
                          onClick={() => navigateToProductDetail(item)}
                          className="relative py-[15px] border-b flex flex-col sm:flex-row"
                        >
                          {/* Product Image */}
                          <div className="flex w-full">
                            <div className="mr-3 w-[120px] h-[120px] shadow-[0px_0px_10px_#5656565c] rounded-[15px] bg-white border border-greyLightShade flex-shrink-0">
                              <Image
                                // src={item.feature_image}
                                src={
                                  item.is_no_variants == 0
                                    ? item.variant_image
                                    : item.feature_image
                                }
                                alt={item.name}
                                height={120}
                                width={120}
                                className="w-[120px] h-[120px] object-cover rounded-[15px]"
                              />
                            </div>

                            {/* Product Details */}
                            <div className="pt-1 ">
                              <h4 className="w-full sm:w-[350px] font-bold text-[20px] text-blackTxt break-words overflow-hidden text-ellipsis">
                                {item.name}
                              </h4>

                              {/* Variant Details */}
                              <div className="flex items-center mb-2">
                                {item?.variant?.length > 0 &&
                                parseInt(item?.is_no_variants) != 1
                                  ? item?.variant?.map((variant, index) => (
                                      <p
                                        key={index}
                                        className="text-[13px] font-semibold text-lightGrayShade pt-2"
                                      >
                                        {variant?.variant_name} :{" "}
                                        <span className="text-darkBlackShade capitalize pr-2">
                                          {variant?.variant_value}
                                        </span>{" "}
                                        {index < item.variant.length - 1}
                                      </p>
                                    ))
                                  : null}
                              </div>

                              {/* Price */}
                              <p className="text-[18px] font-medium text-darkBlue">
                                {item.currency_symbol}
                                {item.offer_start_end == 1
                                  ? item.offer_price_with_admin_commission
                                  : item.selling_price}
                              </p>

                              <p className="text-blackTxt text-[15px] font-medium">
                                {item.shipping_applied === "3"
                                  ? t("PICKUP")
                                  : item.shipping_applied === "2"
                                  ? t("INTERNATIONAL_SHIPPING")
                                  : item.shipping_applied === "1"
                                  ? t("NATIONAL_SHIPPING")
                                  : ""}
                              </p>
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex flex-col items-start sm:items-end mt-3">
                            <div className="flex items-center bg-greyLightShade rounded-md w-fit overflow-hidden border border-gray-300 mt-3">
                              {" "}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateProduct(
                                    item,
                                    QUANTITY_UPDATE_TYPE.DECREASE
                                  );
                                }}
                                className={`px-2 py-2 text-base font-semibold bg-greyLightShade focus:outline-none ${
                                  item.quantity === 1
                                    ? "cursor-not-allowed bg-clrGray"
                                    : "hover:bg-gray-300 bg-greyShade"
                                }`}
                                disabled={item.quantity <= 1}
                                style={{
                                  cursor:
                                    item.quantity <= 1
                                      ? "not-allowed"
                                      : "pointer",
                                }}
                              >
                                <icons.IoIosRemove
                                  size={24}
                                  className={`${
                                    item.quantity <= 1
                                      ? "text-gray-400 cursor-not-allowed"
                                      : "text-black cursor-pointer"
                                  }`}
                                />
                              </button>
                              <span
                                className="px-2 py-2 bg-white text-center border-x border-gray-300 font-medium text-base"
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                              >
                                {item.quantity}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUpdateProduct(
                                    item,
                                    QUANTITY_UPDATE_TYPE.INCREASE
                                  );
                                }}
                                disabled={
                                  Number(item?.quantity) >=
                                  Number(item?.product_variant_quantity)
                                }
                                className={`px-2 py-2 text-base font-semibold ${
                                  Number(item?.quantity) >=
                                  Number(item?.product_variant_quantity)
                                    ? "bg-gray-200 cursor-not-allowed"
                                    : "bg-greyLightShade hover:bg-gray-300"
                                } focus:outline-none`}
                              >
                                <icons.IoIosAdd
                                  size={24}
                                  className="text-black"
                                />
                              </button>
                            </div>

                            {/* Remove from Cart Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFromCart(item.cartItemID);
                              }}
                              className="text-[15px] font-medium text-lightBlack pt-2"
                            >
                              {t("REMOVE_BUTTON")}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
              </div>
            </div>

            {/* Cart Total Section  */}
            <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
              <h3 className="text-[20px] text-blackTxt font-semibold p-4 ">
                {t("CART_TOTAL")}
              </h3>
              <span className="block border-b border-borderLightGray w-100"></span>
              <div className="px-5 py-1">
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-gray-300 py-2">
                  <span>{t("TOTAL_ITEMS")}</span>
                  <span className="text-blackTxt font-semibold">
                    {amountDetails.total_item}
                  </span>
                </div>
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-gray-300 py-2">
                  <span>{t("SUB_TOTAL")}</span>
                  {amountDetails.subtotals_without_shipping && (
                    <span className="text-blackTxt font-semibold">
                      {amountDetails.currency_symbol}
                      {amountDetails.subtotals_without_shipping}
                    </span>
                  )}
                </div>

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-gray-300 py-2">
                  <span>{t("SHIPPING_CHARGES")}</span>
                  {amountDetails.subtotals_of_all_shipping && (
                    <span className="text-blackTxt font-semibold">
                      {amountDetails.subtotals_of_all_shipping === 0 ||
                      amountDetails.subtotals_of_all_shipping === "0.00"
                        ? "Free"
                        : formatCurrencyWithPlus(
                            amountDetails.currency_symbol,
                            amountDetails.subtotals_of_all_shipping
                          )}
                    </span>
                  )}
                </div>

                {parseFloat(amountDetails.referral_code_amount) !== 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("REFERAL")}{" "}
                      <strong>
                        (
                        {parseFloat(
                          amountDetails?.referral_code_percentage == 0
                            ? isDiscount?.percentage
                            : amountDetails?.referral_code_percentage
                        )}
                        %)
                      </strong>
                    </span>
                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        amountDetails.currency_symbol,
                        amountDetails.referral_code_amount == 0
                          ? isDiscount.percent_amount
                          : amountDetails.referral_code_amount
                      )}
                    </span>
                  </div>
                )}

                {amountDetails?.coupon1_amount > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("COUPON_CODE")} (
                      <strong>
                        {parseFloat(amountDetails?.coupon1_percentage)}%
                      </strong>
                      )
                    </span>

                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        amountDetails.currency_symbol,
                        amountDetails.coupon1_amount
                      )}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-gray-300 py-2">
                  <span>
                    {t("TAX")} (
                    <strong>{parseFloat(amountDetails.tax_percent)}%</strong>)
                  </span>
                  {amountDetails.tax_amount && (
                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithPlus(
                        amountDetails?.currency_symbol,
                        parseFloat(amountDetails?.tax_amount) < 0
                          ? "0.00"
                          : amountDetails?.tax_amount
                      )}
                    </span>
                  )}
                </div>

                <div className="pt-3 mb-4 flex justify-between text-[20px] font-semibold text-darkpink">
                  <span>{t("GRAND_TOTAL")}</span>
                  {amountDetails.grand_total && (
                    <span>
                      {amountDetails.currency_symbol}
                      {isNaN(parseFloat(amountDetails?.grand_total)) ||
                      !amountDetails?.grand_total
                        ? "0.00"
                        : parseFloat(amountDetails?.grand_total) < 0
                        ? "0.00"
                        : parseFloat(amountDetails?.grand_total).toFixed(2)}
                    </span>
                  )}
                </div>

                <button
                  className="my-2 w-full bg-darkBlue text-white py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
                  onClick={() => navigateToCheckout()}
                >
                  {t("CHECKOUT_BUTTON")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <NoDatafound t={t} />
          <div
            className="flex items-center justify-center h-full"
            onClick={handleShopProduct}
          >
            <button className=" w-[80px] bg-darkBlue text-white py-2 px-4 rounded-[4px] transition-transform duration-500 transform hover:scale-x-95">
              {t("SHOP")}
            </button>
          </div>
        </>
      )}

      <EmptyAlert
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        onSucess={getProductCartList}
        messageKey="ALERT_CART"
      />
    </div>
  );
}

export default ProductCartList;
