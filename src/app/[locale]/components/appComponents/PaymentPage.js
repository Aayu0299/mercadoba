"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { images } from "../commonComponents/Images";
import { icons } from "../commonComponents/Icons";
import Image from "next/image";
import {
  FOR_WEBSITE,
  IS_PICKUP,
  OFFER_AVAILBLE,
  RETURN,
  ROUTES,
} from "@/app/utils/Constant";
import {
  deletePaymentCard,
  getCardList,
  getCustomer,
  getPaymentType,
  getRefferalCode,
  postCardPayment,
  postNewPayment,
  postTripoPayment,
} from "@/app/services/APIClient";
import { useDispatch, useSelector } from "react-redux";
import {
  formatCurrencyWithMinus,
  formatCurrencyWithPlus,
  manageUndefined,
} from "../commonComponents/formateName";
import CardPaymentModal from "./modal/CardPaymentModal";
import {
  fetchCheckoutAmount,
  setUserInfo,
  updateCartCount,
} from "@/app/redux/slices/authSlice";
import { STATUS_CODES } from "@/app/utils/statusCode";
import StripePayModal from "./modal/StripePayModal";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Toster from "@/app/utils/Toaster";
import DeleteAlertModal from "./myAccount/DeleteAlert";
import CardVerifyModal from "./modal/CardVerifyModal";

function PaymentPage({ slug }) {
  const { checkoutDetails } = useSelector((state) => state.auth);
  const { cartItemInfo } = useSelector((state) => state.auth);

  const userInfo = useSelector((state) => state.auth.userInfo);

  const { amountDetails, cartList } = checkoutDetails;
  const router = useRouter();
  const t = useTranslations();
  const dispatch = useDispatch();
  const offer_id = cartItemInfo?.offer_item_id;
  const addressID = cartItemInfo?.shipping_address_id;
  const authData = useSelector((state) => state?.auth);
  const productUserId = authData?.userInfo?.user_detail?.userID;

  const offerItem = cartItemInfo?.offer_item_id;
  const couponCode = cartItemInfo?.coupon_code;
  const deliveryOption = cartItemInfo?.is_delivery;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const { setLoading } = useLoader();
  const isAuthenticated = getCookie("isAuthenticated");
  const [paymentOptions, setPaymentOptions] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState("");
  const [shortUrl, setShortUrl] = useState("");

  const [isDiscount, setIsDiscount] = useState("");
  const [paymentData, setPaymentData] = useState("");

  const [isModal, setIsModal] = useState(false);

  const [cardList, setCardList] = useState([]);
  const [isConfirming, setIsConfirming] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [verifyModal, setVerifyModal] = useState(false);
  const [cartData, setCardData] = useState("");
  const [selectedCardID, setSelectedCardID] = useState(
    cardList.find((card) => card.is_default === "1")?.cardID || ""
  );

  const [stripeCardId, setStripeCardId] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("stripeCardId") || "";
    }
    return "";
  });

  const publishKey = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY;
  const stripePromise = loadStripe(publishKey);

  // payment Type api
  const fetchPaymentType = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    try {
      setLoading(true);
      const response = await getPaymentType();
      if (response && response.data) {
        const filteredOptions = response.data.filter(
          (option) => parseInt(option.payment_type) !== 5
        );
        setPaymentOptions(filteredOptions);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching payment types:", error);
      setLoading(false);
    }
  }, [isAuthenticated, router, setLoading]);

  useEffect(() => {
    fetchPaymentType();
  }, [fetchPaymentType]);

  // cardList api
  const fetchCardList = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    try {
      setLoading(true);
      const response = await getCardList();
      if (response) {
        setCardList(response?.data?.card_list || []);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching payment types:", error);
      setLoading(false);
    }
  }, [isAuthenticated, router, setLoading]);

  useEffect(() => {
    fetchCardList();
  }, [fetchCardList]);

  // const appendNewCard = useCallback((newCard) => {
  //   if (parseInt(newCard?.is_verified) == 0) {
  //     setCurrentItemId(newCard?.card_id || newCard?.cardID);
  //     setVerifyModal(true);
  //   }
  //   setCardList((prevList) => [newCard, ...prevList]);
  // }, []);

  // Tropipay payment api
  // const handleTropipaySelect = async (paymentType) => {
  //   const postData = new FormData();

  //   postData.append("coupon_code", couponCode ? couponCode : null);
  //   postData.append("shipping_address_id", cartItemInfo?.shipping_address_id);
  //   postData.append("payment_type", paymentType);
  //   postData.append("is_pickup", 0);
  //   postData.append("is_offer", cartItemInfo?.is_offer);
  //   postData.append("for_web", FOR_WEBSITE.FOR_WEB);
  //   postData.append("cart_items", null);
  //   postData.append("is_delivery", cartItemInfo?.is_delivery);
  //   postData.append("offer_item_id", offer_id);
  //   try {
  //     setLoading(true);
  //     const response = await postTripoPayment(postData);

  //     if (response?.status_code === STATUS_CODES.SUCCESS) {
  //       setShortUrl(response?.data?.shortUrl);
  //     }
  //     setLoading(false);
  //   } catch (error) {
  //     setLoading(false);
  //     console.error(error);
  //   }
  // };

  const handleStripeSelect = async () => {
    try {
      setLoading(true);
      const response = await getCustomer();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const customerId = response?.data?.stripe_customer_id;
        if (customerId) {
          dispatch(
            setUserInfo({
              ...userInfo,
              user_detail: {
                ...userInfo.user_detail,
                stripe_customer_id: customerId,
              },
            })
          );
          setLoading(false);
        }
      }
    } catch (error) {
      setLoading(false);
    } finally {
      // setLoading(false);
    }
  };

  const handleContinueClick = () => {
    if (parseInt(selectedPayment) === 6) {
      if (shortUrl) {
        window.location.href = shortUrl;
      } else {
        console.error("Tropipay URL not received yet. Please try again.");
      }
    } else if (parseInt(selectedPayment) === 7) {
      setIsModalOpen(true);
    }
  };

  // checkout api
  const fetchCheckoutAmountData = useCallback(
    async (paymentType = null, cardId = stripeCardId) => {
      setLoading(true);
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }
      const postData = new FormData();
      postData.append("coupon_code", couponCode || null);
      postData.append("is_offer", cartItemInfo?.is_offer);
      postData.append("is_pickup", 0);
      // postData.append("cart_items", null);
      postData.append("offer_item_id", offer_id ? offer_id : 0);
      if (paymentType) {
        postData.append("payment_type", paymentType);
      }
      if (parseInt(paymentType) === 3 && cardId) {
        postData.append("stripe_card_id", cardId);
      }
      postData.append("is_return", 0);

      try {
        setTimeout(async () => {
          await dispatch(fetchCheckoutAmount(postData)).then((res) => {
            setCardData(res?.payload);
            if (!res?.payload?.cart_list?.length) {
              router.push(ROUTES.MY_CARTLIST);
            }
          });
        }, [500]);
      } catch (error) {
        console.error("Error fetching checkout amount:", error);
      } finally {
        setLoading(false);
      }
    },
    [
      isAuthenticated,
      router,
      couponCode,
      offer_id,
      stripeCardId,
      setLoading,
      dispatch,
      cartItemInfo?.is_offer,
    ]
  );

  useEffect(() => {
    fetchCheckoutAmountData();
  }, [fetchCheckoutAmountData]);

  const fetchRefferal = useCallback(async () => {
    setLoading(true);
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const params = {
      user_id: productUserId,
      subtotal: amountDetails?.total_amount_subtotal || "",
    };
    try {
      const response = await getRefferalCode(params);
      if (response) {
        setIsDiscount(response?.data?.referral_data);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, router, productUserId, amountDetails, setLoading]);

  useEffect(() => {
    fetchRefferal();
  }, [fetchRefferal]);

  const handleChange = (option) => {
    setSelectedPayment(option.payment_type);
    fetchCheckoutAmountData(option.payment_type);

    // if (parseInt(option.payment_type) == 3) {
    //   if (userInfo?.user_detail?.stripe_customer_id) {
    //     fetchCardList();
    //   } else {
    //     handleStripeSelect();
    //   }
    // }
  };

  // bms pay api
  const onPayNow = async (card) => {
    setLoading(true);
    // if (isConfirming) return;
    // setSelectedCardID(card.cardID || card.card_id);

    const postData = new FormData();
    postData.append("coupon_code", couponCode || null);
    postData.append("shipping_address_id", addressID || 1);
    postData.append("payment_type", selectedPayment);
    postData.append("is_delivery", cartItemInfo?.is_delivery);
    postData.append("is_pickup", cartItemInfo?.is_pickup);
    postData.append(
      "cus_pickup_address_json",
      JSON.stringify(cartItemInfo?.pickupData)
    );
    postData.append(
      "is_offer",
      offer_id ? OFFER_AVAILBLE.IS_OFFER : OFFER_AVAILBLE.IS_OFFER_NOT
    );
    postData.append("for_web", FOR_WEBSITE.FOR_WEB);
    if (selectedPayment == 7) {
      postData.append("card_holder_name", card?.card_holder_name || "");
      postData.append("zip_code", "");
      postData.append("card_number", card?.card_last_4_digits || "");
      postData.append("cvn", "");
      postData.append(
        "exp_date",
        card?.card_expiry_month && card?.card_expiry_year
          ? `${card.card_expiry_month}${card.card_expiry_year}`
          : ""
      );
    }
    postData.append("stripe_card_id", card?.stripe_card_id || "");
    postData.append("is_return", RETURN.IS_NOT_RETURN);
    postData.append("offer_item_id", offerItem);

    try {
      const response = await postCardPayment(postData);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        const paymentLink = response?.data?.payment_link;
        if (paymentLink) {
          window.location.href = paymentLink;
        } else {
          setLoading(false);
        }
        setPaymentData(response?.data);
        // const clientSecretFromAPI = response?.data?.data?.client_secret;
        // if (!clientSecretFromAPI) {
        //   console.error("Missing client_secret in response:", response);
        //   return;
        // }
        // setClientSecret(clientSecretFromAPI);
        // setIsConfirming(false);
        // setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      setIsConfirming(false);
    }
  };

  // const onPayNow = async () => {
  //   if (!clientSecret || !selectedCardID) return;

  //   const selectedCard = cardList.find(
  //     (card) => String(card.cardID || card.card_id) === String(selectedCardID)
  //   );

  //   if (!selectedCard) {
  //     return;
  //   }

  //   await handleConfirmPayment(clientSecret, selectedCard.stripe_card_id);
  // };

  const handleConfirmPayment = async (clientSecret, stripeCardId) => {
    const stripe = await stripePromise;

    try {
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: stripeCardId,
      });

      if (result.error) {
        Toster(result.error.message, "error");
      } else if (result.paymentIntent.status === "succeeded") {
        await handleNewPayment(selectedPayment, result.paymentIntent);
      }
    } catch (error) {
      console.error("Stripe confirm error:", error);
    }
  };

  const handleNewPayment = async (paymentType, paymentData) => {
    setLoading(true);
    const postData = new FormData();
    postData.append("coupon_code", couponCode ? couponCode : null);
    postData.append("shipping_address_id", addressID);
    postData.append("payment_type", paymentType);
    postData.append("is_pickup", IS_PICKUP.PICKUP_NOT_AVAILBLE);
    postData.append(
      "is_offer",
      offer_id ? OFFER_AVAILBLE.IS_OFFER : OFFER_AVAILBLE.IS_OFFER_NOT
    );

    postData.append("is_delivery", 1);
    postData.append("cart_items", null);

    postData.append("transaction_response", JSON.stringify(paymentData));
    postData.append(
      "service_reference_number",
      paymentData?.ServiceReferenceNumber
    );
    postData.append("offer_item_id", offerItem);
    postData.append("is_return", RETURN.IS_NOT_RETURN);
    try {
      const response = await postNewPayment(postData);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        router.push(ROUTES.PRODUCT_CONFIRMATION);
        dispatch(updateCartCount());
        localStorage.setItem(
          "orderConfirmation",
          JSON.stringify(response.data.order_detail)
        );
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };

  useEffect(() => {
    setClientSecret(null);
    setSelectedCardID(null);
  }, [selectedPayment]);

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      const response = await deletePaymentCard(id);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");

        if (selectedCardID === id) {
          setSelectedCardID(null);
          setClientSecret(null);
        }

        fetchCardList();
        setDeleteModal(false);
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 mb-[-20px]">
      <div className="commonPadding py-5 pt-30 minDesktop:pt-[80px] tab:pt-[85px]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-fit">
            <div className=" checkoutpage-custom-card ">
              <h3 className="p-4 text-[20px] text-blackTxt font-semibold mb-4 pb-2 border-b border-borderLightGray">
                {t("PAYMENT_METHOD")}
              </h3>

              {/* payment option */}
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-[10px] sm:gap-[15px] w-full">
                {paymentOptions
                  .filter(
                    (option) =>
                      parseInt(option.payment_type) === 3 ||
                      parseInt(option.payment_type) === 7
                  )
                  .map((option) => {
                    let paymentImage;
                    if (parseInt(option.payment_type) === 1) {
                      paymentImage = images.stripe;
                    } else if (parseInt(option.payment_type) === 6) {
                      paymentImage = images.tropipay;
                    } else if (parseInt(option.payment_type) === 7) {
                      paymentImage = images.bmspay;
                    } else if (parseInt(option.payment_type) === 3) {
                      paymentImage = images.bmspay;
                    }
                    return (
                      <div
                        key={option.id}
                        className={`relative mb-[10px] flex justify-between items-center gap-0 sm:gap-20 p-4 mt-2 bg-white border border-[#f2f2f2] shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] border-l-[3px] border-l-pichy cursor-pointer transition-transform duration-300 ease-in-out hover:scale-105 ${
                          selectedPayment === option.payment_type
                            ? "border-l-blueShade"
                            : ""
                        }`}
                        onChange={() => handleChange(option)}
                      >
                        <div className="flex items-center">
                          <div className="mr-2 sm:mr-4 p-1.5 rounded-[10px] bg-transparent border border-dashed border-boldPink">
                            <Image
                              src={paymentImage}
                              alt={option.payment_name}
                              className="w-[50px] h-[50px]"
                            />
                          </div>
                          <div>
                            <h2 className="capitalize text-[15px] font-bold mb-[3px]">
                              {option.payment_name}
                            </h2>
                          </div>
                        </div>
                        <div className="ml-auto">
                          <input
                            type="radio"
                            name="paymentOption"
                            className="custom-radio"
                            checked={selectedPayment === option?.payment_type}
                            onChange={async () => {
                              setSelectedPayment(option?.payment_type);
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* {selectedPayment == 3 && (
                <div className="p-4">
                  <button
                    className="my-2 group flex items-center text-[15px] font-semibold text-blackTxt py-[7px] px-[10px] border-dashed border border-lightGrayShade rounded-[5px] hover:text-darkpink hover:border-darkpink"
                    onClick={() => setIsModal(true)}
                  >
                    <icons.IoAddCircleOutline
                      size={20}
                      className="mr-[5px] text-[#666666] group-hover:text-darkpink"
                    />
                    {t("ADD_CARD")}
                  </button>

                 
                  {cardList.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-[10px] sm:gap-[15px] w-full mt-4">
                      {cardList
                        .filter((card) => parseInt(card?.is_verified) == 1)
                        .map((card) => (
                          <div
                            key={card?.card_id || card?.cardID}
                            className={`relative mb-[10px] flex flex-col justify-between p-3 bg-white border border-[#f2f2f2] shadow-[0px_0px_1px_1px_rgb(231_229_229)] rounded-[15px] border-l-[3px] cursor-pointer ${
                              isConfirming
                                ? "pointer-events-none opacity-50"
                                : ""
                            }`}
                            onClick={() => handleCardSelection(card)}
                          >
                    
                            <div className="absolute inset-0 z-0">
                              <Image
                                src={images.background}
                                alt="Card Background"
                                fill
                                className="object-cover rounded-[12px]"
                              />
                            </div>

                            <div className="relative z-10">
                 
                              <div className="flex justify-between items-center gap-4">
                                <div className="p-1.5 rounded-[10px] bg-transparent w-[50px] h-[50px] flex items-center justify-center">
                                  <Image
                                    src={images.bmspay}
                                    alt="Payment Method"
                                  />
                                </div>
                                <icons.RiDeleteBin6Line
                                  className="text-darkRed cursor-pointer text-[24px]"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteModal(true);
                                    setCurrentItemId(
                                      card?.card_id || card?.cardID
                                    );
                                  }}
                                />
                              </div>

                         
                              <div className="flex justify-between items-center gap-4 mt-2">
                                <p className="font-medium text-base text-white">
                                  XXXX XXXX XXXX {card?.card_last_4_digits}
                                </p>
                                <input
                                  type="radio"
                                  name="defaultCard"
                                  className="custom-radio"
                                  checked={
                                    selectedCardID ===
                                    (card?.cardID || card?.card_id)
                                  }
                                  readOnly
                                  style={{
                                    transform: "scale(0.7)",
                                    width: "16px",
                                    height: "16px",
                                    borderWidth: "2px",
                                  }}
                                />
                              </div>

                         
                              <div className="flex justify-between items-center gap-4 mt-2">
                                <p className="text-[13px] font-normal text-[#B5B5B5]">
                                  {t("EXPIRES")}
                                  {"  "}
                                  <span className="font-semibold text-white pl-1">
                                    {card?.card_expiry_month}/
                                    {card?.card_expiry_year}
                                  </span>
                                </p>
                                <p className="uppercase text-[23px] font-bold text-white">
                                  {card?.card_brand_type}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 mt-2 flex justify-center font-semibold">
                      {t("NO_DATA")}
                    </p>
                  )}
                </div>
              )} */}

              {cartList?.length > 0 &&
                cartList?.map((seller, sellerIndex) => (
                  <div key={sellerIndex} className="w-full p-4">
                    {/* Seller Name */}
                    <p className="text-[#626262] text-sm font-medium">
                      {t("SELLER")} :{" "}
                      <span className="text-[#252525] font-normal">
                        {seller.name}
                      </span>
                    </p>

                    <div className="pt-[15px]">
                      {/* Function to render shipping details */}
                      {[
                        "nationalshipping",
                        "internationalshipping",
                        "pickup",
                      ].map(
                        (shippingType) =>
                          seller[shippingType]?.products.length > 0 && (
                            <div key={shippingType}>
                              {seller[shippingType].products.map(
                                (item, index) => (
                                  <div key={index} className="flex w-full mb-4">
                                    <div className="mr-[10px] rounded-[15px] bg-white shadow-md w-[120px] h-[120px] flex-shrink-0">
                                      <Image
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
                                    <div className="flex-1">
                                      <h3 className="text-[20px] font-bold text-blackTxt break-words overflow-hidden">
                                        {item.name}
                                      </h3>

                                      <div className="flex justify-between">
                                        <p className="text-[18px] font-medium text-darkBlue">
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
          </div>

          {/* Cart Total Section  */}
          <div className="shadow-[0px_0px_10px_3px_rgb(231_229_229)] rounded-[15px] bg-white h-fit">
            <h3 className="text-[20px] text-blackTxt font-semibold p-4">
              {t("CART_TOTAL")}
            </h3>
            <span className="block border-b border-borderLightGray w-100"></span>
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
                    amountDetails?.tax_amount
                  )}
                </span>
              </div>

              {manageUndefined(amountDetails?.processing_fee) > 0 && (
                <div className="flex justify-between text-[15px] text-lightBlack font-normal border-b border-dashed border-dashedBorder py-2">
                  <span>{t("PROCESS_FEE")}</span>
                  <span className="text-blackTxt font-semibold">
                    {formatCurrencyWithPlus(
                      amountDetails?.currency_symbol,
                      amountDetails?.processing_fee
                    )}
                  </span>
                </div>
              )}
              <div className="pt-3 mt-3 mb-5 flex justify-between text-[20px] font-bold text-darkpink">
                <span>{t("GRAND_TOTAL")}</span>
                <span>
                  {amountDetails?.currency_symbol}
                  {isNaN(parseFloat(amountDetails?.grand_total)) ||
                  !amountDetails?.grand_total
                    ? ""
                    : parseFloat(amountDetails?.grand_total).toFixed(2)}
                </span>
              </div>
              {selectedPayment && (
                <>
                  {parseInt(selectedPayment) === 3 ? (
                    <button
                      className="my-2 w-full bg-darkBlue text-white py-2 px-4 rounded-full transition-transform duration-300 transform hover:scale-x-95"
                      onClick={onPayNow}
                    >
                      {t("PAY")}
                    </button>
                  ) : (
                    <button
                      className="my-2 w-full bg-darkBlue text-white py-2 px-4 rounded-full transition-transform duration-300 transform hover:scale-x-95"
                      onClick={handleContinueClick}
                      disabled={parseInt(selectedPayment) === 6 && !shortUrl}
                    >
                      {t("CONTINUE")}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <CardPaymentModal
        isOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        selectedPayment={selectedPayment}
        couponCode={couponCode}
        addressID={addressID}
        offer_id={offer_id}
        deliveryOption={deliveryOption}
      />

      {/* <Elements stripe={stripePromise}>
        <StripePayModal
          isOpens={isModal}
          closedModal={() => setIsModal(false)}
          setStripeCardId={setStripeCardId}
          appendNewCard={appendNewCard}
        />
      </Elements> */}

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={currentItemId}
        handleDelete={handleDelete}
        text={t("THIS_CARD")}
        buttonText={t("OK_BUTTON")}
      />

      <CardVerifyModal
        verifyModal={verifyModal}
        onClose={() => setVerifyModal(false)}
        currentItemId={currentItemId}
        fetchCardList={fetchCardList}
      />
    </div>
  );
}

export default PaymentPage;
