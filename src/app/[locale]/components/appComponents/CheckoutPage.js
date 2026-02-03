"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { images } from "../commonComponents/Images";
import Image from "next/image";
import { icons } from "../commonComponents/Icons";
import { OFFER_AVAILBLE, ROUTES } from "@/app/utils/Constant";
import {
  checkoutContinue,
  getRefferalCode,
  getSellerAddress,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import CouponCodeModal from "./modal/CuponCodeModal";
import ReferralCodeModal from "./modal/ReferralCodeModal";
import UserAddressModal from "./modal/UserAddressModal";
import { useDispatch, useSelector } from "react-redux";
import Toster from "@/app/utils/Toaster";
import {
  formatCurrencyWithMinus,
  formatCurrencyWithPlus,
  formatMobileNumber,
  manageUndefined,
} from "../commonComponents/formateName";
import {
  fetchCheckoutAmount,
  fetchUserAddress,
  updateCartItemInfo,
} from "@/app/redux/slices/authSlice";
import PickupInfoModal from "./modal/PickupInfoModal";
import { managePlusSign } from "@/app/utils/manageConstant";

function CheckoutPage({ slug }) {
  const sellerId = slug?.[0] ?? null;
  const offer_id = slug?.[1] ?? null;

  const router = useRouter();
  const t = useTranslations();
  const dispatch = useDispatch();
  const isUserAddress = useSelector((state) => state?.auth?.userAddres);
  const cartCount = useSelector((state) => state.auth.cartCount);
  const { checkoutDetails = {} } = useSelector((state) => state.auth);

  const { amountDetails = {}, cartList = [], sellId = null } = checkoutDetails;
  const authData = useSelector((state) => state?.auth);
  const productUserId = authData?.userInfo?.user_detail?.userID;

  const { setLoading } = useLoader();
  const isAuthenticated = getCookie("isAuthenticated");
  const [sellerData, setSellerData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [referralModal, setReferralModal] = useState(false);
  const [isAddress, setIsAddress] = useState(false);
  const [selectedAddressID, setSelectedAddressID] = useState(null);
  const [couponCodeId, setCouponCodeId] = useState(null);
  const [couponData, setCouponData] = useState(null);
  const [cartData, setCartData] = useState({});
  const [isDiscount, setIsDiscount] = useState(1);
  const [isPickupInfo, setIsPickupInfo] = useState(false);
  const [pickupData, setPickupData] = useState(null);

  let hasShippingTemplate = 0;

  const { cartItemSelected } = useSelector((state) => state.auth);

  cartList?.forEach((item) => {
    if (item?.internationalshipping?.products?.length > 0) {
      hasShippingTemplate = 1;
    }
    if (item?.nationalshipping?.products?.length > 0) {
      hasShippingTemplate = 1;
    }
  });

  let isPickup = 0;
  cartList?.forEach((item) => {
    if (item?.pickup?.products?.length > 0) {
      isPickup = 1;
    }
  });

  // cart confirmation api
  const getContinue = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    if (!productUserId) {
      return;
    }
    if (!offer_id && Object.keys(cartData)?.length == 0) {
      return;
    }

    const params = {
      user_id: productUserId,
      count: offer_id ? OFFER_AVAILBLE.OFFER_ITEM : cartData?.total_records,
      type: offer_id ? OFFER_AVAILBLE.OFFER_ITEM : "",
    };

    try {
      setLoading(true);
      const data = await checkoutContinue(params);

      if (data?.status_code === STATUS_CODES.SUCCESS) {
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [
    isAuthenticated,
    router,
    productUserId,
    cartCount,
    offer_id,
    setLoading,
    cartData,
  ]);

  useEffect(() => {
    if (cartList.length > 0) {
      getContinue();
    }
  }, [getContinue, cartList]);

  // selected address save in local storage
  const handleAddressChange = (addressID) => {
    setSelectedAddressID(addressID);
    localStorage.setItem("selectedAddressID", addressID);
  };

  // store the address id
  useEffect(() => {
    const savedAddressID = localStorage.getItem("selectedAddressID");
    if (savedAddressID) {
      setSelectedAddressID(savedAddressID);
    }
  }, []);

  // coupon select function
  const handleCouponSelect = (couponId, coupon) => {
    setCouponCodeId(couponId);
    setCouponData(coupon);
  };

  // checkout api
  const fetchCheckoutAmountData = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const postData = new FormData();
    postData.append("coupon_code", couponCodeId ? couponCodeId : "");
    postData.append("is_pickup", 0);
    postData.append(
      "is_offer",
      offer_id ? OFFER_AVAILBLE.IS_OFFER : OFFER_AVAILBLE.IS_OFFER_NOT
    );
    postData.append("offer_item_id", offer_id ? offer_id : 0);
    try {
      setLoading(true);
      await dispatch(fetchCheckoutAmount(postData)).then(async (res) => {
        await setCartData(res.payload);
        if (!res?.payload?.cart_list?.length) {
          router.push(ROUTES.MY_CARTLIST);
        }
      });
    } catch (error) {
      console.error("Error fetching checkout amount:", error);
    } finally {
      setLoading(false);
    }
  }, [setLoading, isAuthenticated, router, couponCodeId, offer_id, dispatch]);

  useEffect(() => {
    fetchCheckoutAmountData(cartItemSelected);
  }, [cartItemSelected, couponCodeId, fetchCheckoutAmountData]);

  const handleCouponCodeReset = () => {
    setCouponCodeId(null);
    setCouponData(null);
  };

  // selller address api
  const fetchSellerAdd = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const params = {
      seller_id: sellId,
    };
    try {
      setLoading(true);
      const response = await getSellerAddress(params);

      if (response) {
        setSellerData(response.data.seller_address_info);
      }
    } catch (error) {
      console.error("Error fetching product detail:", error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, router, sellId, setLoading]);

  useEffect(() => {
    if (sellId) {
      fetchSellerAdd();
    }
  }, [sellId, fetchSellerAdd]);

  // function for get address key api
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUserAddress());
    } else {
      router.push(ROUTES.LOGIN);
    }
  }, [dispatch, isAuthenticated, router]);

  // navigation to payment page
  const navigateToPayment = () => {
    dispatch(
      updateCartItemInfo({
        shipping_address_id: selectedAddressID,
        is_offer: parseInt(offer_id) > 0 ? 1 : 0,
        coupon_code: couponCodeId,
        is_delivery: hasShippingTemplate,
        is_pickup: isPickup,
        offer_item_id: offer_id,
        payment_type: 7,
        pickupData: pickupData,
      })
    );

    let productDetailUrl;
    if (offer_id) {
      productDetailUrl = couponCodeId
        ? `/payment-option/offer/${offer_id}`
        : `/payment-option/offer/${offer_id}`;
    } else {
      productDetailUrl = `/payment-option/${sellerId}`;
    }
    router.push(productDetailUrl);
  };

  useEffect(() => {
    if (isUserAddress && isUserAddress.length > 0) {
      setSelectedAddressID(isUserAddress[0].addressID);
    }
  }, [isUserAddress]);

  const fetchRefferal = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const params = {
      user_id: productUserId,
      subtotal: amountDetails?.total_amount_subtotal || "",
    };
    try {
      setLoading(true);
      const response = await getRefferalCode(params);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        let referralData = response?.data?.referral_data;
        if (Object.keys(response?.data?.referral_data).length > 0) {
          setIsDiscount(referralData?.is_used);
        } else {
          setIsDiscount(response?.data?.is_used);
        }
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, router, productUserId, amountDetails, setLoading]);

  useEffect(() => {
    fetchRefferal();
  }, []);

  return (
    <div className="bg-gray-100 mb-[-20px]">
      <div className="commonPadding py-5 pt-30 minDesktop:pt-[80px] tab:pt-[85px]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-fit checkoutpage-custom-card ">
            {/* coupon code */}
            <div className="flex justify-between items-center p-5 border-b border-greyLightShade">
              {/* selected address option  */}
              <h3 className="text-[20px] text-blackTxt font-semibold">
                {t("SHOPING_CART")}
              </h3>
              <div className="flex justify-end">
                {couponCodeId === null && (
                  <button
                    className="flex px-3 py-2 rounded-md border border-pichy text-[15px] text-black font-semibold bg-white"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <Image
                      src={images.offerIcon}
                      alt=""
                      className="mr-[8px] w-[20px]"
                    />
                    {t("APPLY_COUPON")}
                  </button>
                )}
              </div>
            </div>

            {/* product list */}
            <div className="flex flex-wrap border-b border-borderLightGray pb-3 p-5">
              {cartList?.length > 0 &&
                cartList?.map((seller, sellerIndex) => (
                  <div key={sellerIndex} className="w-full mb-6">
                    {/* Seller Name */}
                    <p className="text-[#626262] text-sm font-medium">
                      {t("SELLER")} :{" "}
                      <span className="text-[#252525] font-normal">
                        {seller?.name}
                      </span>
                    </p>

                    <div className="pt-[15px]">
                      {/* Function to render shipping details */}
                      {[
                        "nationalshipping",
                        "internationalshipping",
                        "pickup",
                      ]?.map(
                        (shippingType) =>
                          seller[shippingType]?.products.length > 0 && (
                            <div key={shippingType}>
                              {seller[shippingType].products?.map(
                                (item, index) => (
                                  <div key={index} className="flex w-full mb-4">
                                    <div className="mr-[10px] rounded-[15px] bg-white shadow-[0px_0px_10px_#5656565c] w-[120px] h-[120px] flex-shrink-0">
                                      <Image
                                        // src={item.feature_image}
                                        src={
                                          item.is_no_variants == 0
                                            ? item.variant_image
                                            : item.feature_image
                                        }
                                        alt="Product Image"
                                        width={120}
                                        height={120}
                                        className="!w-[120px] !h-[120px] object-cover rounded-[15px]"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h3 className="text-[20px] font-bold text-blackTxt break-words overflow-hidden">
                                        {item.name}
                                      </h3>

                                      <div className="flex justify-between">
                                        <p className="text-[18px] font-semibold text-darkBlue py-1">
                                          {item.currency_symbol}
                                          {item.offer_start_end == 1
                                            ? item.offer_price_with_admin_commission
                                            : item.selling_price}
                                        </p>
                                        {parseInt(item?.quantity) != 0 && (
                                          <div>
                                            {t("QUANTITY")} {item?.quantity}
                                          </div>
                                        )}
                                      </div>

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
                                )
                              )}

                              {/* Shipping, Subtotal, and Total Details */}
                              <div className="p-5 bg-[#f4f4f4] rounded-[15px] my-4">
                                <p className="flex justify-between items-center text-[15px] font-normal text-lightBlack py-[10px] border-b border-dashed border-dashedBorder">
                                  {t("SUB_TOTAL")}
                                  <span className="text-blackTxt font-semibold">
                                    {
                                      seller[shippingType].products[0]
                                        .currency_symbol
                                    }
                                    {seller[shippingType].subtotal}
                                  </span>
                                </p>
                                <p className="flex justify-between items-center text-[15px] font-normal text-lightBlack py-[10px] border-b border-dashed border-dashedBorder">
                                  {t("SHIPPING_CHARGE")}
                                  <span className="text-blackTxt font-semibold">
                                    {parseInt(
                                      seller[shippingType].shippingPrice
                                    ) === 0
                                      ? t("FREE")
                                      : formatCurrencyWithPlus(
                                          seller[shippingType].products[0]
                                            .currency_symbol,
                                          seller[shippingType].shippingPrice
                                        )}
                                  </span>
                                </p>
                                <p className="flex justify-between items-center text-xl font-semibold text-[#252525] py-[10px]">
                                  {t("TOTAL")}
                                  <span>
                                    {
                                      seller[shippingType].products[0]
                                        .currency_symbol
                                    }
                                    {seller[shippingType].total}
                                  </span>
                                </p>
                              </div>
                            </div>
                          )
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {/* Address Sections */}
            {hasShippingTemplate && Array.isArray(cartList) ? (
              <div className="px-5">
                <h3 className="text-[20px] font-semibold text-blackTxt pt-4">
                  {isUserAddress ? t("SELECT_ADDRESS") : t("NEW_ADDRESS")}
                </h3>
                <div
                  className={`grid sm:grid-cols-2 gap-8 grid-cols-1 max-h-[420px] overflow-auto pl-1 p-4`}
                  style={{ scrollbarWidth: "thin" }}
                >
                  {isUserAddress && isUserAddress?.length > 0
                    ? isUserAddress?.map((address) => (
                        <div
                          key={address.addressID}
                          className={`relative overflow-hidden li-ripple flex justify-between border border-[#e8e8e8] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[10px] p-[20px] cursor-pointer transition-effect ${
                            selectedAddressID === address.addressID
                              ? "checked"
                              : ""
                          } `}
                          onClick={() => handleAddressChange(address.addressID)}
                        >
                          <div className="flex-shrink-0 h-fit mr-4 p-[5px] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[10px]">
                            <Image
                              src={images.sellerlocation}
                              alt="Delivery Icon"
                              className="w-[50px] h-[50px] p-[2px]"
                            />
                          </div>
                          <div className="flex-grow">
                            <h3 className="text-[16px] font-bold text-blackTxt mb-1.5">
                              {address.name}
                            </h3>
                            <p
                              className="text-[13px] text-lightBlack mb-1.5"
                              style={{ wordBreak: "break-all" }}
                            >
                              {address.house_number}, {address.city},{" "}
                              {address.country}
                            </p>
                            <p className="text-[14px] font-semibold text-darkBlue">
                              {address.phone_dial_code}-
                              {formatMobileNumber(address)}
                            </p>
                          </div>
                          <div className="ml-auto">
                            <input
                              type="radio"
                              name="addressOption"
                              className="custom-radio"
                              checked={selectedAddressID === address?.addressID}
                              onChange={() =>
                                handleAddressChange(address?.addressID)
                              }
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                          <div className="effect-overlay"></div>
                        </div>
                      ))
                    : ""}
                </div>
                <div className="my-4  mt-5" onClick={() => setIsAddress(true)}>
                  <button className="group flex items-center text-[15px] font-semibold text-blackTxt py-[7px] px-[10px] border-dashed border border-lightGrayShade rounded-[5px] hover:text-darkpink hover:border-darkpink">
                    <icons.IoAddCircleOutline
                      size={20}
                      className="mr-[5px] text-[#666666] group-hover:text-darkpink"
                    />
                    {t("ADD_ADDRESS")}
                  </button>
                </div>
              </div>
            ) : (
              ""
            )}

            {isPickup && Array.isArray(cartList) ? (
              <div className="px-5 border-t border-borderLightGray ">
                <div
                  className="my-4 mt-5 "
                  onClick={() => setIsPickupInfo(true)}
                >
                  <button className="group flex items-center text-[15px] font-semibold text-blackTxt py-[7px] px-[10px] border-dashed border border-lightGrayShade rounded-[5px] hover:text-darkpink hover:border-darkpink">
                    <icons.IoAddCircleOutline
                      size={20}
                      className="mr-[5px] text-[#666666] group-hover:text-darkpink"
                    />
                    {t("ADD_PICKUP_INFO")}
                  </button>
                </div>
                {pickupData && (
                  <div className="mb-4">
                    <h2 className="font-bold text-[18px] text-darkpink mt-5">
                      {t("ADD_PICKUP_INFO")}
                    </h2>
                    <p className="text-[15px] font-bold text-blackTxt mt-2">
                      {t("FULLNAME")} :{" "}
                      <span className="text-darkBlue font-normal">
                        {pickupData ? pickupData?.name : ""}
                      </span>
                    </p>
                    <p className="text-[15px] font-bold text-blackTxt mt-2">
                      {t("MOBILE_NUMBER")} :{" "}
                      <span className="text-darkBlue font-normal">
                        {pickupData?.phone_number
                          ? managePlusSign(pickupData?.dail_code)
                          : " "}{" "}
                        {pickupData ? pickupData?.phone_number : ""}
                      </span>
                    </p>
                    <p className="text-[15px] font-bold text-blackTxt mt-2">
                      {t("IDENTITY_NO")} :{" "}
                      <span className="text-darkBlue font-normal">
                        {pickupData ? pickupData?.identity_number : ""}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            ) : (
              ""
            )}

            {/* coupon code  */}
            {couponData && (
              <div className="flex justify-between border border-[#ede9e9] my-[30px] m-4 p-[15px] rounded-[15px]">
                <div className="flex items-center">
                  <div className="w-[45px] h-[45px] mr-5">
                    <Image
                      src={images.offerico}
                      alt="Delivery Icon"
                      className=""
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[18px] font-semibold text-darkBlue flex justify-start items-center mb-2">
                      {couponData?.discount}% {t("APPLUED")}
                    </h3>
                    <p className="text-[14px] font-normal text-lightBlack flex justify-start items-center">
                      {couponData?.code}
                    </p>
                  </div>
                </div>
                <icons.ImCross
                  className="p-[4px] w-[20px] h-[20px] bg-[#666664] rounded-[50%] text-white"
                  onClick={handleCouponCodeReset}
                />
              </div>
            )}
          </div>

          {/* Cart Total Section  */}
          <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
            <h3 className="text-[20px] text-blackTxt font-semibold p-4">
              {t("CART_TOTAL")}
            </h3>
            <span className="block border-b border-borderLightGray w-100"></span>
            {amountDetails && (
              <div className="px-5 py-2">
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("TOTAL_ITEMS")}</span>
                  <span className="text-blackTxt font-semibold">
                    {amountDetails?.total_item}
                  </span>
                </div>

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("SUB_TOTAL")}</span>
                  <span className="text-blackTxt font-semibold">
                    {amountDetails?.currency_symbol}
                    {manageUndefined(amountDetails?.total_amount_subtotal)}
                  </span>
                </div>

                {parseFloat(amountDetails?.referral_code_amount) == 0 &&
                  parseInt(isDiscount) == 0 && (
                    <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                      <span>{t("REFERAL")}</span>
                      <button
                        className="text-[15px] font-normal bg-darkBlue text-white py-[5px] px-[20px] rounded-full transition-transform duration-300 transform hover:scale-x-95"
                        onClick={() => setReferralModal(true)}
                      >
                        {t("APPLY")}
                      </button>
                    </div>
                  )}
                {parseFloat(amountDetails?.referral_code_amount) !== 0 && (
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
                        amountDetails?.currency_symbol,
                        amountDetails?.referral_code_amount == 0
                          ? isDiscount.percent_amount
                          : amountDetails?.referral_code_amount
                      )}
                    </span>
                  </div>
                )}

                {amountDetails?.coupon1_amount > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("COUPON_CODE")}{" "}
                      {amountDetails?.coupon2_amount > 0 ? "1" : ""} (
                      <strong>
                        {parseFloat(amountDetails?.coupon1_percentage)}%
                      </strong>
                      )
                    </span>

                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        amountDetails?.currency_symbol,
                        amountDetails?.coupon1_amount
                      )}
                    </span>
                  </div>
                )}

                {amountDetails?.coupon2_percentage > 0 && (
                  <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                    <span>
                      {t("COUPON_CODE")}{" "}
                      {amountDetails?.coupon1_amount > 0 ? "2" : ""} (
                      <strong>
                        {parseFloat(amountDetails?.coupon2_percentage)}%
                      </strong>
                      )
                    </span>

                    <span className="text-blackTxt font-semibold">
                      {formatCurrencyWithMinus(
                        amountDetails?.currency_symbol,
                        amountDetails?.coupon2_amount
                      )}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>
                    {t("TAX")} (
                    <strong>{parseFloat(amountDetails?.tax_percent)}%</strong>)
                  </span>

                  <span className="text-blackTxt font-semibold">
                    {formatCurrencyWithPlus(
                      amountDetails?.currency_symbol,
                      parseFloat(amountDetails?.tax_amount) < 0
                        ? "0.00"
                        : amountDetails?.tax_amount
                    )}
                  </span>
                </div>

                <div className="pt-3 mt-3 mb-5 flex justify-between text-[20px] font-bold text-darkpink">
                  <span>{t("GRAND_TOTAL")}</span>
                  <span>
                    {amountDetails?.currency_symbol}
                    {isNaN(parseFloat(amountDetails?.grand_total)) ||
                    !amountDetails?.grand_total
                      ? "0.00"
                      : parseFloat(amountDetails?.grand_total) < 0
                      ? "0.00"
                      : parseFloat(amountDetails?.grand_total).toFixed(2)}
                  </span>
                </div>

                <button
                  className="my-2 w-full bg-darkBlue text-white py-2 px-4 rounded-full transition-transform duration-300 transform hover:scale-x-95"
                  onClick={async () => {
                    if (hasShippingTemplate && !selectedAddressID) {
                      Toster(t("ADDRESS_ERROR"), "error");
                      return;
                    }
                    if (
                      isPickup &&
                      (!pickupData ||
                        !pickupData.name ||
                        !pickupData.phone_number ||
                        !pickupData.identity_number)
                    ) {
                      Toster(t("PICKUP_ERROR"), "error");
                      return;
                    }

                    const grandTotal = parseFloat(amountDetails?.grand_total);

                    if (isNaN(grandTotal) || grandTotal < 0.5) {
                      Toster(t("TOTAL_AMOUNT_ERROR"), "error"); // Show toast message
                      return;
                    }

                    try {
                      await getContinue();
                      navigateToPayment();
                    } catch (error) {}
                  }}
                >
                  {t("CONTINUE")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <CouponCodeModal
        isOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        onCouponSelect={handleCouponSelect}
      />

      <ReferralCodeModal
        referralModal={referralModal}
        closeReferralModal={() => setReferralModal(false)}
        userID={productUserId}
        fetchCheckoutAmountData={fetchCheckoutAmountData}
        fetchRefferal={fetchRefferal}
      />

      <UserAddressModal
        isModalOpen={isAddress}
        isModalClose={() => setIsAddress(false)}
        buttonText={t("DONE")}
        getaddress={null}
        callGetApi={false}
      />

      <PickupInfoModal
        isModalOpen={isPickupInfo}
        isModalClose={() => setIsPickupInfo(false)}
        buttonText={t("DONE")}
        setPickupData={setPickupData}
      />
    </div>
  );
}

export default CheckoutPage;
