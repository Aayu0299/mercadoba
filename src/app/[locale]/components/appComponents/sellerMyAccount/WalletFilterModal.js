"use client";

import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import styles from "../myAccount/MyAccount.module.css";
import { useCallback, useEffect, useState } from "react";
import { getCountryData } from "@/app/utils/Countries";
import { walletPaymentList } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useSelector } from "react-redux";
import { useRef } from "react";

export default function WalletFilterModal({
  walletFilterModal,
  isWalletModalClose,
  applyFilters,
  resetFilter,
}) {
  const authData = useSelector((state) => state?.auth);
  const userDetail = authData?.userInfo?.user_detail;
  const t = useTranslations();
  const { setLoading } = useLoader();
  const {
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [isOpenStatus, setIsOpenStatus] = useState(false);
  const [selectedStatusOptions, setSelectedStatusOptions] = useState([]);
  const [wallet, setWallet] = useState([]);
  const [zoomIn, setZoomIn] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    if (walletFilterModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => (document.body.style.overflow = "auto");
  }, [walletFilterModal]);

  const onSubmit = (formData) => {};

  // Zoom out effect when clicked outside the modal
  const handleClickOutside = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      setZoomIn(true);
      setTimeout(() => {
        setZoomIn(false);
      }, 1000);

      setIsOpen(false);
      setIsOpenStatus(false);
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
  }, [setLoading, userDetail?.country]);

  useEffect(() => {
    getWalletPaymentList();
  }, [getWalletPaymentList]);

  const statusOptions = [
    { value: 1, label: t("IN_PROGRESS") },
    { value: 2, label: t("COMPLTED") },
    { value: 3, label: t("CANCELLED_BUTTON") },
  ];

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    setIsOpenStatus(false);
  };

  const toggleDropdownStatus = () => {
    setIsOpenStatus(!isOpenStatus);
    setIsOpen(false);
  };

  const handleOptionChange = (paymentType) => {
    setSelectedOptions((prev) => {
      if (!Array.isArray(prev)) {
        prev = [];
      }

      if (prev.includes(paymentType)) {
        return prev.filter((type) => type !== paymentType);
      } else {
        return [...prev, paymentType];
      }
    });
  };

  const handleStatusOptionChange = (optionValue) => {
    setSelectedStatusOptions((prev) =>
      prev.includes(optionValue)
        ? prev.filter((value) => value !== optionValue)
        : [...prev, optionValue]
    );
  };

  const handleReset = () => {
    resetFilter();
    setSelectedStatusOptions([]);
    setSelectedOptions([]);
    isWalletModalClose();
    setIsOpen(false);
  };

  const handleApply = () => {
    isWalletModalClose();
    applyFilters(selectedStatusOptions, selectedOptions);
    setIsOpen(false);
    setIsOpenStatus(false);
  };

  return (
    <div className="" onClick={handleClickOutside}>
      {walletFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50 overflow-y-auto">
          <div
            ref={modalRef}
            className={`bg-white w-full max-w-[620px] rounded-[15px] p-8 self-start mt-[20px] sm:mx-auto m-3 
    transform transition-transform duration-500 ease-in-out ${
      zoomIn ? "scale-95" : "scale-90"
    }`}
          >
            <div className="flex justify-between items-center">
              <h5 className="text-[1.25rem] font-medium leading-[1.2]">
                {t("FILTER")}
              </h5>

              <icons.ImCross
                onClick={isWalletModalClose}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack cursor-pointer"
              />
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div>
                <div className="flex mt-[30px] smallmobile:flex-col">
                  <div className="relative">
                    <button
                      onClick={toggleDropdownStatus}
                      className="rounded-[.3rem] bg-white text-lightBlack font-medium text-[16px] border border-[#e8e8e8] px-2 py-2 flex items-center justify-between w-full sm:w-36"
                    >
                      {t("SELECT_STATUS")}
                      <svg
                        className={`w-4 h-4 ml-2 transition-transform duration-500 ${
                          isOpenStatus ? "rotate-0" : "rotate-0"
                        }`}
                        xmlns="https://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    <div
                      className={`absolute z-10 mt-2 w-full sm:w-36 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 overflow-hidden transition-all duration-500 ease-in-out ${
                        isOpenStatus
                          ? "max-h-40 opacity-100 py-3 px-3"
                          : "max-h-0 opacity-0 py-0 px-3"
                      }`}
                    >
                      {statusOptions?.map((option) => (
                        <label
                          key={option?.value}
                          className="mb-3 flex items-center justify-between space-x-2 py-1 cursor-pointer"
                        >
                          <span className="text-[16px] font-normal text-blackShade">
                            {option?.label}
                          </span>
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={selectedStatusOptions?.includes(
                              option?.value
                            )}
                            onChange={() =>
                              handleStatusOptionChange(option?.value)
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="relative ml-4 smallmobile:ml-0 smallmobile:mt-[15px]">
                    <button
                      onClick={toggleDropdown}
                      className="rounded-[.3rem] bg-[#fff] text-lightBlack font-medium text-[16px] border border-[#e8e8e8] px-2 py-2 flex items-center justify-between w-full sm:w-56"
                    >
                      {t("PAYMENT_METHOD")}
                      <svg
                        className={`w-4 h-4 ml-2 transition-transform duration-500 ${
                          isOpen ? "rotate-180" : "rotate-0"
                        }`}
                        xmlns="https://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    <div
                      className={`absolute z-10 mt-2 w-full sm:w-56 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 overflow-hidden transition-all duration-500 ease-in-out ${
                        isOpen
                          ? "max-h-60 opacity-100 py-5 px-6"
                          : "max-h-0 opacity-0 py-0 px-6"
                      }`}
                    >
                      {wallet?.map((option, index) => (
                        <label
                          key={index}
                          className="mb-3 flex items-center justify-between space-x-2 py-1 cursor-pointer"
                        >
                          <span className="text-[16px] font-normal text-blackShade">
                            {option?.payment_name}
                          </span>
                          <input
                            type="checkbox"
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={
                              Array.isArray(selectedOptions) &&
                              selectedOptions.includes(option.payment_type)
                            }
                            onChange={() =>
                              handleOptionChange(option.payment_type)
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end mt-[20px]">
                  <button
                    className={styles.cancelButton}
                    type="button"
                    onClick={handleReset}
                  >
                    {t("RESET")}
                  </button>
                  <button
                    className={`${styles.submitButton} ml-[5px]`}
                    type="button"
                    onClick={handleApply}
                  >
                    {t("APPLY")}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
