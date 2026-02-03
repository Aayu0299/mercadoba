import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import { useLoader } from "@/app/contexts/LoaderContext";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { postCardPayment, postNewPayment } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { InputField } from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import { useDispatch, useSelector } from "react-redux";
import Toster from "@/app/utils/Toaster";
import {
  DELIVERY_OPTION,
  FOR_WEBSITE,
  IS_PICKUP,
  OFFER_AVAILBLE,
  RETURN,
  ROUTES,
} from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { updateCartCount } from "@/app/redux/slices/authSlice";

//-------function for header icons-------------
export default function CardPaymentModal({
  isOpen,
  closeModal,
  selectedPayment,
  couponCode,
  addressID,
  offer_id,
  deliveryOption,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const { setLoading } = useLoader();
  const { checkoutDetails } = useSelector((state) => state.auth);
  const { cartItemInfo } = useSelector((state) => state.auth);
  const { cartList } = checkoutDetails;
  const router = useRouter();
  const dispatch = useDispatch();

  const offerItem = cartItemInfo?.offer_item_id;

  const shippingAddressId =
    cartList?.length > 0 ? cartList[0]?.warehouseAddress?.id : null;

  const [cardNumber, setCardNumber] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("");
  const [expiryYear, setExpiryYear] = useState("");
  const [cvv, setCvv] = useState("");

  const handleCardNumberChange = (e) => {
    let value = e.target.value?.replace(/\D/g, ""); // Remove non-numeric characters
    if (value.length > 16) value = value.slice(0, 16);

    const formattedValue = value.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formattedValue.trim());
  };

  const handleExpiryMonthChange = (e) => {
    let value = e.target.value.replace(/\D/g, ""); // Remove non-numeric characters
    if (value.length > 2) value = value.slice(0, 2);
    if (parseInt(value) > 12) value = "12"; // Ensure MM is valid (1-12)

    setExpiryMonth(value);

    // Auto-focus YY field when MM is complete
    if (value.length === 2) {
      document.getElementById("expiryYear").focus();
    }
  };

  const handleExpiryYearChange = (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 2) value = value.slice(0, 2);

    setExpiryYear(value);
  };

  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setCvv(value);
  };

  // bms pay api
  const onSubmit = async (formdata) => {
    const shippingType =
      parseInt(deliveryOption) === "1"
        ? DELIVERY_OPTION.DELIVER
        : DELIVERY_OPTION.PICKUP;
    const cart_items = [
      {
        shipping_address_id: shippingAddressId ? shippingAddressId : 0,
        cartItemID: offer_id,
        shipping_type: shippingType ? shippingType : DELIVERY_OPTION.DELIVER,
      },
    ];

    const postData = new FormData();
    postData.append("coupon_code", couponCode ? couponCode : null);
    postData.append("shipping_address_id", addressID ? addressID : "");
    postData.append("payment_type", selectedPayment);
    // postData.append("cart_items", JSON.stringify(cart_items));
    postData.append("cart_items", null);
    postData.append("is_delivery", cartItemInfo?.is_delivery);
    postData.append("is_pickup", IS_PICKUP.PICKUP_NOT_AVAILBLE);
    postData.append(
      "is_offer",
      offer_id ? OFFER_AVAILBLE.IS_OFFER : OFFER_AVAILBLE.IS_OFFER_NOT
    );
    postData.append("for_web", FOR_WEBSITE.FOR_WEB);
    postData.append("card_holder_name", formdata.cardholder);
    postData.append("zip_code", formdata.zipCode);

    const formattedCardNumber = cardNumber.replace(/\s+/g, "");
    postData.append("card_number", formattedCardNumber);

    postData.append("cvn", cvv);

    const formattedExpiryDate = `${expiryMonth}${expiryYear}`;
    postData.append("exp_date", formattedExpiryDate);

    postData.append("offer_item_id", offerItem);

    try {
      setLoading(true);
      const response = await postCardPayment(postData);
      if (response) {
        const verbiage = response?.data?.verbiage;

        if (verbiage === "BAD CID") {
          Toster(verbiage, "error");
        } else if (verbiage === "APPROVED") {
          reset();
          setCardNumber("");
          setCvv("");
          closeModal();
          await handleNewPayment(selectedPayment, response?.data);
        } else {
          Toster(response?.data?.verbiage, "error");
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };

  // new payment confirm api
  const handleNewPayment = async (paymentType, paymentData) => {
    const shippingType =
      deliveryOption === "1" ? DELIVERY_OPTION.DELIVER : DELIVERY_OPTION.PICKUP;
    const cart_items = [
      {
        shipping_address_id: shippingAddressId ? shippingAddressId : 0,
        cartItemID: offer_id,
        shipping_type: shippingType ? shippingType : DELIVERY_OPTION.DELIVER,
      },
    ];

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
    // postData.append("cart_items", JSON.stringify(cart_items));
    postData.append("cart_items", null);

    postData.append("transaction_response", JSON.stringify(paymentData));
    postData.append(
      "service_reference_number",
      paymentData?.ServiceReferenceNumber
    );
    postData.append("offer_item_id", offerItem);
    postData.append("is_return", RETURN.IS_NOT_RETURN);
    try {
      setLoading(true);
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

  return (
    <div>
      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[500px] rounded-[15px] my-7 mx-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b  p-4 ">
              <h3 className="text-[20px] font-semibold text-blackTxt">
                {" "}
                {t("ADD_CARD")}
              </h3>
              <icons.ImCross
                onClick={closeModal}
                className="p-3 text-[40px]  text-blackShade"
              />
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-3 p-5">
                <div className="mb-3">
                  <InputField
                    name="cardholder"
                    type="text"
                    placeholder={t("CARD_HOLDER")}
                    register={register}
                    maxLength={30}
                    validationRules={validationRules.cardholder}
                    errors={errors}
                  />
                </div>

                <div className="mb-3">
                  <InputField
                    name="zipCode"
                    type="text"
                    placeholder={t("ZIP_CODE")}
                    register={register}
                    maxLength={10}
                    validationRules={validationRules.zipCode}
                    errors={errors}
                  />
                </div>

                <div className="mb-3">
                  <div className="flex items-center p-3 border rounded-md">
                    {/* Card Number */}
                    <input
                      type="text"
                      name="cardNo"
                      placeholder={t("CARD_NUM")}
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-3/4 focus-visible:outline-none"
                    />

                    {/* Expiry Date (MM / YY) */}
                    <div className="w-1/4 flex items-center justify-between">
                      <input
                        type="text"
                        id="expiryMonth"
                        name="expiryMonth"
                        placeholder="MM"
                        value={expiryMonth}
                        onChange={handleExpiryMonthChange}
                        maxLength={2}
                        className="w-[40%] text-center focus-visible:outline-none"
                      />
                      <span className="text-lightGrayShade font-semibold">
                        /
                      </span>{" "}
                      <input
                        type="text"
                        id="expiryYear"
                        name="expiryYear"
                        placeholder="YY"
                        value={expiryYear}
                        onChange={handleExpiryYearChange}
                        maxLength={2}
                        className="w-[40%] text-center focus-visible:outline-none"
                      />
                    </div>

                    {/* CVV */}
                    <input
                      type="text"
                      name="cvv"
                      placeholder="CVN"
                      value={cvv}
                      onChange={handleCvvChange}
                      maxLength={4}
                      className="w-1/5 focus-visible:outline-none ml-5"
                    />
                  </div>
                </div>

                <div className="">
                  <Image
                    src={images.cards}
                    alt=""
                    className="max-w-[270px] mb-[10px]"
                  />
                  <p className="text-base text-black font-medium">
                    {t("PAYMENT_INFO")}
                  </p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-3 text-end flex flex-wrap justify-center items-center border-t border-borderGrey">
                <button
                  className="text-[15px] font-semibold text-white bg-darkBlue rounded-[25px] px-4 py-2 m-1"
                  type="submit"
                >
                  {t("PAY")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
