"use client";

import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import styles from "../myAccount/MyAccount.module.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import {
  addWalletRequest,
  walletPaymentList,
  walletProvienceList,
} from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  InputField,
  InputFieldAmount,
} from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import { useSelector } from "react-redux";
import { getCountryData } from "@/app/utils/Countries";
import Toster from "@/app/utils/Toaster";

export default function WalletModal({ openModal, isModalClose, amountData }) {
  const authData = useSelector((state) => state?.auth);
  const ProfileCountryCode = authData?.userInfo?.user_detail?.country_code;
  const ContactDialCode = authData?.userInfo?.user_detail?.phone_dial_code;
  const userDetail = authData?.userInfo?.user_detail;
  const t = useTranslations();
  const { setLoading } = useLoader();
  const [wallet, setWallet] = useState([]);
  const [activeTab, setActiveTab] = useState({
    wallet: wallet[0]?.walletId,
    paymentType: wallet[0]?.payment_type,
  });
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [walletProvience, setWalletProvience] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState("");
  const userCountry = userDetail?.country;
  const [zoomIn, setZoomIn] = useState(false);
  const modalRef = useRef(null);

  const {
    register,
    reset,
    handleSubmit,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm();

  const amount = watch("amount");

  // Set active tab when modal opens
  useEffect(() => {
    if (wallet.length > 0) {
      setActiveTab({
        wallet: wallet[0]?.walletId,
        paymentType: wallet[0]?.payment_type,
      });
    }
  }, [wallet]);

  const handleTabChange = (walletId, payment_type) => {
    setActiveTab({
      wallet: walletId,
      paymentType: payment_type,
    });
    reset();
  };

  //======= function for handle withdraw request======
  const onSubmit = async (formdata) => {
    const enteredAmount = parseFloat(formdata.amount);
    const availableBalance = parseFloat(amountData || 0);
    // Prevent API call if entered amount exceeds available balance
    if (enteredAmount > availableBalance) {
      Toster(t("INSUFFICENT_AMOUNT"), "error");
      return;
    }
    const postData = new FormData();
    // common for all payment method
    postData.append("amount", formdata.amount);

    // appended country for all
    if (parseInt(activeTab.paymentType) === 5) {
      postData.append("country", 3);
    } else {
      if (selectedCountry == 1) {
        postData.append("country", 1); // USA
      } else if (selectedCountry == 2) {
        postData.append("country", 2); // Europe
      } else if (userCountry == "Cuba") {
        postData.append("country", 3); // Cuba
      } else {
        postData.append("country", 4);
      }
    }

    // withdraw type key appended for all
    if (parseInt(activeTab.paymentType) === 1) {
      postData.append("withdraw_type", 1);
    } else if (parseInt(activeTab.paymentType) === 2) {
      postData.append("withdraw_type", 2);
    } else if (parseInt(activeTab.paymentType) === 3) {
      postData.append("withdraw_type", 3);
    } else if (parseInt(activeTab.paymentType) === 4) {
      postData.append("withdraw_type", 4);
    } else {
      postData.append("withdraw_type", 5);
    }

    // First tab data appended
    if (parseInt(activeTab.paymentType) == 1) {
      postData.append("name_of_recipient", formdata.recipientName);
      postData.append("email", formdata.email);
      postData.append("mobile_number", formdata.mobileNumber);
      postData.append("contact_country_code", ProfileCountryCode);
      postData.append("contact_dial_code", ContactDialCode);
    }

    // second tab data appended
    if (parseInt(activeTab.paymentType) == 2) {
      if (selectedCountry == 1) {
        postData.append("routing_number", formdata.routingNumber);
        postData.append("account_number", formdata.accountNumber);
      } else if (selectedCountry == 2) {
        postData.append("IBAN", formdata.IbanNumber);
      }
      postData.append("bank_name", formdata.bankName);
      postData.append("name_of_recipient", formdata.recipientName);
      postData.append("address", formdata.fullAddress);
      postData.append("account_type", formdata.accountType);
    }

    // Third tab data appended
    if (parseInt(activeTab.paymentType) == 3) {
      postData.append("bank_name", formdata.bankName);
      postData.append("name_of_recipient", formdata.recipientName);
      postData.append("address", formdata.fullAddress);
      postData.append("account_type", formdata.accountType);
      postData.append("routing_number", formdata.routingNumber);
      postData.append("address", formdata.fullAddress);
      postData.append("bank_name", formdata.bankName);
      postData.append("account_number", formdata.accountNumber);
    }

    // Fourth tab data appended
    if (parseInt(activeTab.paymentType) == 4) {
      postData.append("province", selectedProvince);
      postData.append("first_name", formdata.firstName);
      postData.append("last_name", formdata.lastName);
      postData.append("address", formdata.fullAddress);
    }

    // Fifth tab data appended
    if (parseInt(activeTab.paymentType) == 5) {
      postData.append("card_number", formdata.cardNumber);
      postData.append("currency", "CUP");
    }
    try {
      // setLoading(true);
      const response = await addWalletRequest(postData);
      if (response?.status === "success") {
      }
    } catch (error) {
      // setLoading(false);
    }
  };

  // function for getpaymentlist api
  const getWalletPaymentList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await walletPaymentList();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        const wallets = response?.data;
        const usaCountry = getCountryData("USA");
        const eurCountry = getCountryData("EUROPEAN");

        const usaCountryFilter = usaCountry.filter(
          (val) =>
            val.country.trim().toLowerCase() ==
            userDetail?.country.trim().toLowerCase()
        );
        const eurCountryFilter = eurCountry.filter(
          (val) =>
            val.country.trim().toLowerCase() ==
            userDetail?.country.trim().toLowerCase()
        );

        let filteredWallets = [];
        let countryValue = null;

        if (usaCountryFilter.length > 0) {
          countryValue = 1; // USA
        } else if (eurCountryFilter.length > 0) {
          countryValue = 2; // Europe
        } else if (userDetail?.country.trim().toLowerCase() === "cuba") {
          countryValue = 3; // Cuba
        } else {
          countryValue = 4;
        }

        wallets?.forEach((wallet) => {
          if (parseInt(wallet.payment_type) == 2) {
            if (usaCountryFilter.length > 0 && wallet.country == "US") {
              filteredWallets.push(wallet);
            }
            if (eurCountryFilter.length > 0 && wallet.country == "EUR") {
              filteredWallets.push(wallet);
            }
            if (
              eurCountryFilter.length == 0 &&
              usaCountryFilter.length == 0 &&
              wallet.country == "US"
            ) {
              filteredWallets.push(wallet);
            }
          } else {
            filteredWallets.push(wallet);
          }
        });

        setWallet(filteredWallets);
        setSelectedCountry(countryValue);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [userDetail?.country, setLoading]);

  useEffect(() => {
    getWalletPaymentList();
  }, []);

  const handleCancelButton = () => {
    isModalClose();
    reset();
  };

  // function for walllet amount data
  const getWalletProvience = useCallback(async () => {
    try {
      setLoading(true);
      const response = await walletProvienceList();
      if (response?.status === "success") {
        setWalletProvience(response?.data);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getWalletProvience();
  }, [getWalletProvience]);

  const handleProvinceChange = (event) => {
    const value = event.target.value;
    setSelectedProvince(value);

    // Clear error when a valid selection is made
    if (value) {
      clearErrors("province");
    }
  };

  const getProcessingFee = (data) => {
    if (!amount || isNaN(amount)) {
      return 0;
    }
    const percent = amount * (Number(data?.fee_percentage || 0) / 100);
    const percentWithFee = percent + Number(data?.fee_flat || 0);
    return percentWithFee;
  };

  // Zoom out effect when clicked outside the modal
  const handleClickOutside = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setZoomIn(true);
      setTimeout(() => {
        setZoomIn(false);
      }, 1000);
    }
  };

  useEffect(() => {
    if (openModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => (document.body.style.overflow = "auto");
  }, [openModal]);

  return (
    <div className="" onClick={handleClickOutside}>
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50 overflow-y-auto">
          <div
            ref={modalRef}
            className={`bg-white w-full max-w-[620px] rounded-[15px] p-6 self-start mt-[30px] sm:mx-auto m-3   transform transition-transform duration-500 ease-in-out ${
              zoomIn ? "scale-95" : "scale-90"
            }`}
          >
            <div className="flex justify-between border-b border-[#e2e2e2] mb-[25px] pb-[15px]">
              <div className="flex items-center">
                <div className="bg-lightPastelBlue inline-block rounded-[50%] w-[75px] h-[75px] p-[15px]">
                  <Image
                    src={images?.wallet}
                    alt="user"
                    width={1000}
                    height={1000}
                    className="w-full"
                  />
                </div>
                <div className="ml-4">
                  <p className="text-[20px] text-purpleShade mb-[.5rem]">
                    ${amountData}
                  </p>
                  <h5 className="text-[1.25rem] text-blackShade font-medium leading-[1.2]">
                    {t("WALLET_AMOUNT")}
                  </h5>
                </div>
              </div>
              <icons.ImCross
                onClick={isModalClose}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack cursor-pointer m-[-13px]"
              />
            </div>
            <div>
              <h4 className="text-[18px] font-semibold text-blackShade mb-[.5rem]">
                {t("SELECT_PAYMENT")}
              </h4>
              <div className="tabs-container ">
                {/* Tab Buttons  */}
                {wallet?.map((tab) => (
                  <button
                    key={tab?.walletId}
                    onClick={() =>
                      handleTabChange(tab?.walletId, tab?.payment_type)
                    }
                    className={`relative overflow-hidden li-ripple m-[5px] text-[15px] rounded-[8px] bg-white border border-[#eceeef] font-semibold [box-shadow:0px_2px_8px_0px_rgb(234_234_234)] px-[20px] py-[10px] text-[#666666] transition-all duration-300 ease-in-out ${
                      activeTab.wallet === tab?.walletId
                        ? "text-darkpink border-borderGrey "
                        : ""
                    }`}
                  >
                    {tab?.payment_name}
                  </button>
                ))}
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* Tab Content */}
                  {wallet
                    .filter((tab) => activeTab.wallet === tab?.walletId)
                    .map((tab, index) => (
                      <div key={tab?.walletId || index}>
                        <div className="mt-4">
                          {parseInt(tab.payment_type) === 1 &&
                          activeTab.wallet === tab?.walletId &&
                          selectedCountry == 1 ? (
                            <div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="recipientName"
                                    type="text"
                                    label={t("RECIPIENT_NAME")}
                                    placeholder={t("ENTER_RECIPIENT")}
                                    register={register}
                                    validationRules={
                                      validationRules?.recipientName
                                    }
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="mobileNumber"
                                    type="number"
                                    label={t("MOBILE_NUMBER")}
                                    placeholder={t("ENTER_MOBILE_NUMBER")}
                                    register={register}
                                    validationRules={
                                      validationRules?.mobileNumber
                                    }
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="email"
                                    type="text"
                                    label={t("EMAIL")}
                                    placeholder={t("ENTER_EMAIL")}
                                    register={register}
                                    validationRules={validationRules?.email}
                                    errors={errors}
                                    disabled={false}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputFieldAmount
                                    name="amount"
                                    type="text"
                                    label={t("AMOUNT")}
                                    placeholder={t("ENTER_AMOUNT")}
                                    register={register}
                                    maxLength={7}
                                    validationRules={{
                                      ...validationRules?.amount,
                                    }}
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                <h3>{t("WITHDRAW_AMOUNT")}</h3>
                                <p>${Number(amount || 0).toFixed(2)}</p>
                              </div>

                              {/* Conditionally render Processing Fee and Total Amount */}
                              {Number(amount) > 0 ? (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>${getProcessingFee(tab).toFixed(2)}</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>
                                      $
                                      {(
                                        Number(amount || 0) +
                                        getProcessingFee(tab)
                                      ).toFixed(2)}
                                    </p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>$0.00</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>$0.00</p>
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (
                            parseInt(tab.payment_type) === 1 &&
                            activeTab.wallet === tab?.walletId && (
                              <p className="text-[#939393] text-[18px] font-medium text-center mt-[40px] mb-[20px]">
                                {t("SERVICE_UNAVAILBLE")}
                              </p>
                            )
                          )}

                          {parseInt(tab.payment_type) === 2 &&
                          (selectedCountry == 1 || selectedCountry == 2) ? (
                            <div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputFieldAmount
                                    name="amount"
                                    type="text"
                                    label={t("AMOUNT")}
                                    placeholder={t("ENTER_AMOUNT")}
                                    register={register}
                                    maxLength={7}
                                    validationRules={{
                                      ...validationRules?.amount,
                                    }}
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="bankName"
                                    type="text"
                                    label={t("BANK_NAME")}
                                    placeholder={t("ENTER_BANK")}
                                    register={register}
                                    validationRules={validationRules?.bankName}
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="recipientName"
                                    type="text"
                                    label={t("RECIPIENT_NAME")}
                                    placeholder={t("ENTER_RECIPIENT")}
                                    register={register}
                                    validationRules={
                                      validationRules?.recipientName
                                    }
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="fullAddress"
                                    type="text"
                                    label={t("ADDRESS_TEXT")}
                                    placeholder={t("ENTER_ADDRESS")}
                                    register={register}
                                    validationRules={
                                      validationRules.fullAddress
                                    }
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              {selectedCountry == 2 ? (
                                <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                  <div className="col-span-12 md:col-span-6">
                                    <InputField
                                      name="IbanNumber"
                                      type="text"
                                      label={t("IBAN_NUMBER")}
                                      placeholder={t("PLZ_ENTER_IBAN")}
                                      register={register}
                                      validationRules={
                                        validationRules?.ibanNumber
                                      }
                                      errors={errors}
                                    />
                                  </div>
                                  <div className="col-span-12 md:col-span-6">
                                    <div className="relative w-full">
                                      <label className="block text-[14px] font-medium text-lightBlack">
                                        {t("ACCOUNT_TYPE")}
                                      </label>
                                      <select
                                        className="w-full h-[50px] rounded-[8px] text-grey text-[14px] bg-white appearance-none pl-[10px] pr-[40px] border border-whitesh focus:outline-none appearance-none;"
                                        {...register("accountType")}
                                      >
                                        <option value="">
                                          {t("SELECT_ACCOUNT_TYPE")}
                                        </option>
                                        <option value={2}>
                                          {t("CHECKING_ACCOUNT")}
                                        </option>
                                        <option value={1}>
                                          {t("SAVING_ACCOUNT")}
                                        </option>
                                      </select>
                                      <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                    <div className="col-span-12 md:col-span-6">
                                      <InputField
                                        name="routingNumber"
                                        type="text"
                                        label={t("ENTER_ROUTING_NUMBER")}
                                        placeholder={t("ENTER_ROUTING_NO")}
                                        register={register}
                                        validationRules={
                                          validationRules?.routingNumber
                                        }
                                        errors={errors}
                                        numberOnly={true}
                                      />
                                    </div>
                                    <div className="col-span-12 md:col-span-6">
                                      <div className="relative w-full">
                                        <label className="block text-[14px] font-medium text-lightBlack">
                                          {t("ACCOUNT_TYPE")}
                                        </label>
                                        <select
                                          className="w-full h-[50px] rounded-[8px] text-grey text-[14px] bg-white appearance-none pl-[10px] pr-[40px] border border-whitesh focus:outline-none appearance-none;"
                                          {...register("accountType")}
                                        >
                                          <option value="">
                                            {t("SELECT_ACCOUNT_TYPE")}
                                          </option>
                                          <option value={2}>
                                            {t("CHECKING_ACCOUNT")}
                                          </option>
                                          <option value={1}>
                                            {t("SAVING_ACCOUNT")}
                                          </option>
                                        </select>
                                        <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
                                      </div>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                    <div className="col-span-12 md:col-span-6">
                                      <InputField
                                        name="accountNumber"
                                        type="text"
                                        label={t("ACCOUNT_NO")}
                                        placeholder={t("ENTER_ACCOUNT_NO")}
                                        register={register}
                                        maxLength={16}
                                        validationRules={
                                          validationRules?.accountNumber
                                        }
                                        errors={errors}
                                        numberOnly={true}
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                <h3>{t("WITHDRAW_AMOUNT")}</h3>
                                <p>${Number(amount || 0).toFixed(2)}</p>
                              </div>

                              {/* Conditionally render Processing Fee and Total Amount */}
                              {Number(amount) > 0 ? (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>${getProcessingFee(tab).toFixed(2)}</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>
                                      $
                                      {(
                                        Number(amount || 0) +
                                        getProcessingFee(tab)
                                      ).toFixed(2)}
                                    </p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>$0.00</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>$0.00</p>
                                  </div>
                                </>
                              )}
                            </div>
                          ) : (
                            parseInt(tab.payment_type) === 2 &&
                            activeTab.wallet === tab?.walletId && (
                              <p className="text-[#939393] text-[18px] font-medium text-center mt-[40px] mb-[20px] ">
                                {t("SERVICE_UNAVAILBLE")}
                              </p>
                            )
                          )}

                          {parseInt(tab.payment_type) === 3 && (
                            <div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="bankName"
                                    type="text"
                                    label={t("BANK_NAME")}
                                    placeholder={t("ENTER_BANK")}
                                    register={register}
                                    validationRules={validationRules?.bankName}
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="recipientName"
                                    type="text"
                                    label={t("RECIPIENT_NAME")}
                                    placeholder={t("ENTER_RECIPIENT")}
                                    register={register}
                                    validationRules={
                                      validationRules?.recipientName
                                    }
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  {" "}
                                  <InputField
                                    name="fullAddress"
                                    type="text"
                                    label={t("ADDRESS_TEXT")}
                                    placeholder={t("ENTER_ADDRESS")}
                                    register={register}
                                    validationRules={
                                      validationRules.fullAddress
                                    }
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <div className="relative w-full">
                                    <label className="block text-[14px] font-medium text-lightBlack mb-1">
                                      {t("ACCOUNT_TYPE")}
                                    </label>
                                    <select
                                      className="w-full h-[50px] rounded-[8px] text-grey text-[14px] bg-white appearance-none pl-[10px] pr-[40px] border border-whitesh focus:outline-none appearance-none;"
                                      {...register("accountType")}
                                    >
                                      <option value="">
                                        {t("SELECT_ACCOUNT_TYPE")}
                                      </option>
                                      <option value={2}>
                                        {t("CHECKING_ACCOUNT")}
                                      </option>
                                      <option value={1}>
                                        {t("SAVING_ACCOUNT")}
                                      </option>
                                    </select>
                                    <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
                                  </div>
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputFieldAmount
                                    name="amount"
                                    type="text"
                                    label={t("AMOUNT")}
                                    placeholder={t("ENTER_AMOUNT")}
                                    register={register}
                                    maxLength={7}
                                    validationRules={{
                                      ...validationRules?.amount,
                                    }}
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="accountNumber"
                                    type="text"
                                    label={t("ACCOUNT_NO")}
                                    placeholder={t("ENTER_ACCOUNT_NO")}
                                    register={register}
                                    maxLength={16}
                                    validationRules={
                                      validationRules?.accountNumber
                                    }
                                    errors={errors}
                                    numberOnly={true}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="routingNumber"
                                    type="text"
                                    label={t("ENTER_ROUTING_NUMBER")}
                                    placeholder={t("ENTER_ROUTING_NO")}
                                    register={register}
                                    validationRules={
                                      validationRules?.routingNumber
                                    }
                                    errors={errors}
                                    numberOnly={true}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                <h3>{t("WITHDRAW_AMOUNT")}</h3>
                                <p>${Number(amount || 0).toFixed(2)}</p>
                              </div>
                              {/* Conditionally render Processing Fee and Total Amount */}
                              {Number(amount) > 0 ? (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>${getProcessingFee(tab).toFixed(2)}</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>
                                      $
                                      {(
                                        Number(amount || 0) +
                                        getProcessingFee(tab)
                                      ).toFixed(2)}
                                    </p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>$0.00</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>$0.00</p>
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          {parseInt(tab.payment_type) === 4 && (
                            <div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <div className="col-span-12 md:col-span-6">
                                    <label className="block text-[14px] font-medium text-slateGray mb-1">
                                      {t("PROVINCE")}
                                    </label>
                                    <div className="relative w-full">
                                      <select
                                        className="appearance-none w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] bg-white"
                                        {...register("province", {
                                          required: t("PROVINCE_SELECT"),
                                        })}
                                        value={selectedProvince}
                                        onChange={handleProvinceChange}
                                      >
                                        <option key={0} value="">
                                          {t("SELECT_PROVINCE")}
                                        </option>
                                        {walletProvience?.province_name
                                          ?.length > 0 &&
                                          walletProvience?.province_name?.map(
                                            (item, index) => (
                                              <option
                                                key={index + 1}
                                                value={item}
                                              >
                                                {item}
                                              </option>
                                            )
                                          )}
                                      </select>
                                      <icons.IoMdArrowDropdown
                                        size={24}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
                                      />
                                    </div>
                                    {errors.province && (
                                      <p className="text-red-500 text-[12px] mt-1">
                                        {errors.province.message}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputFieldAmount
                                    name="amount"
                                    type="text"
                                    label={t("AMOUNT")}
                                    placeholder={t("ENTER_AMOUNT")}
                                    register={register}
                                    maxLength={7}
                                    validationRules={{
                                      ...validationRules?.amount,
                                    }}
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="firstName"
                                    type="text"
                                    label={t("FIRST_NAME")}
                                    placeholder={t("ENTER_FIRSTNAME")}
                                    register={register}
                                    validationRules={validationRules?.firstName}
                                    errors={errors}
                                  />
                                </div>
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="lastName"
                                    type="text"
                                    label={t("LAST_NAME")}
                                    placeholder={t("ENTER_LASTNAME")}
                                    register={register}
                                    validationRules={validationRules?.lastName}
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                <div className="col-span-12 md:col-span-6">
                                  <InputField
                                    name="fullAddress"
                                    type="text"
                                    label={t("ADDRESS_TEXT")}
                                    placeholder={t("ENTER_ADDRESS")}
                                    register={register}
                                    validationRules={
                                      validationRules.fullAddress
                                    }
                                    errors={errors}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                <h3>{t("WITHDRAW_AMOUNT")}</h3>
                                <p>${Number(amount || 0).toFixed(2)}</p>
                              </div>
                              {/* Conditionally render Processing Fee and Total Amount */}
                              {Number(amount) > 0 ? (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>${getProcessingFee(tab).toFixed(2)}</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>
                                      $
                                      {(
                                        Number(amount || 0) +
                                        getProcessingFee(tab)
                                      ).toFixed(2)}
                                    </p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("PROCESS_FEE")}</h3>
                                    <p>$0.00</p>
                                  </div>

                                  <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                    <h3>{t("TOTAL_AMOUNT")}</h3>
                                    <p>$0.00</p>
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          {parseInt(tab.payment_type) === 5 && (
                            <div>
                              {userDetail?.country?.toLowerCase() === "cuba" ? (
                                <>
                                  <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
                                    <div className="col-span-12 md:col-span-6">
                                      <InputField
                                        name="cardNumber"
                                        type="number"
                                        maxLength={16}
                                        label={t("CARD_NUM")}
                                        placeholder={t("ENTER_CARD")}
                                        register={register}
                                        validationRules={
                                          validationRules?.cardNumber
                                        }
                                        errors={errors}
                                      />
                                    </div>
                                    <div className="col-span-12 md:col-span-6">
                                      <InputFieldAmount
                                        name="amount"
                                        type="text"
                                        label={t("AMOUNT")}
                                        placeholder={t("ENTER_AMOUNT")}
                                        register={register}
                                        maxLength={7}
                                        validationRules={
                                          validationRules?.amount
                                        }
                                        errors={errors}
                                      />
                                    </div>
                                  </div>
                                  <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                    <h3>{t("WITHDRAW_AMOUNT")}</h3>
                                    <p>${Number(amount || 0).toFixed(2)}</p>
                                  </div>
                                  {/* Conditionally render Processing Fee and Total Amount */}
                                  {Number(amount) > 0 ? (
                                    <>
                                      <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                        <h3>{t("PROCESS_FEE")}</h3>
                                        <p>
                                          ${getProcessingFee(tab).toFixed(2)}
                                        </p>
                                      </div>

                                      <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                        <h3>{t("TOTAL_AMOUNT")}</h3>
                                        <p>
                                          $
                                          {(
                                            Number(amount || 0) +
                                            getProcessingFee(tab)
                                          ).toFixed(2)}
                                        </p>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex justify-between items-center text-[17px] text-slateGray mb-[12px] font-medium">
                                        <h3>{t("PROCESS_FEE")}</h3>
                                        <p>$0.00</p>
                                      </div>

                                      <div className="flex justify-between items-center text-[17px] text-darkpink mb-[12px] font-medium">
                                        <h3>{t("TOTAL_AMOUNT")}</h3>
                                        <p>$0.00</p>
                                      </div>
                                    </>
                                  )}
                                </>
                              ) : (
                                <p className="text-[#939393] text-[18px] font-medium text-center mt-[40px]  mb-[20px]">
                                  {t("SERVICE_UNAVAILBLE")}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                  {/* Hide buttons when service is unavailable */}
                  {wallet?.some(
                    (tab) =>
                      activeTab.wallet === tab?.walletId &&
                      !(
                        (parseInt(tab.payment_type) === 1 &&
                          activeTab.wallet === tab?.walletId &&
                          selectedCountry != 1) ||
                        (parseInt(tab.payment_type) === 2 &&
                          activeTab.wallet === tab?.walletId &&
                          !(selectedCountry == 1 || selectedCountry == 2)) ||
                        (parseInt(tab.payment_type) === 5 &&
                          userDetail?.country?.toLowerCase() !== "cuba")
                      )
                  ) && (
                    <div className="flex justify-end space-x-3 my-[15px]">
                      <button
                        className={styles.cancelButton}
                        type="button"
                        onClick={handleCancelButton}
                      >
                        {t("CLOSE")}
                      </button>
                      <button className={styles.submitButton} type="submit">
                        {t("WITHDRAW")}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
