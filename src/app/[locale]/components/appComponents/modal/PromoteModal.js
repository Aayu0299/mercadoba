"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { images } from "../../commonComponents/Images";
import { icons } from "../../commonComponents/Icons";
import Image from "next/image";
import Toster from "@/app/utils/Toaster";
import { promoteList, promoteProduct } from "@/app/services/APIClient";

export default function PromoteModal({
  isPromoteOpen,
  setIsPromoteOpen,
  productID,
  fetchList,
}) {
  const t = useTranslations();
  const { setLoading } = useLoader();

  const [isWalletSelected, setIsWalletSelected] = useState(false);
  const [promoteData, setPromoteData] = useState([]);
  const [selectedPromoteID, setSelectedPromoteID] = useState(null);

  const handleRadioChange = (e) => {
    setIsWalletSelected(e.target.checked);
  };

  const getPromoteList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await promoteList();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setPromoteData(response.data || []); // Assume `response.data` contains the promote list array.
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Failed to fetch promote list:", error);
    }
  }, [setLoading]);

  useEffect(() => {
    if (isPromoteOpen) {
      getPromoteList();
    }
  }, [getPromoteList, isPromoteOpen]);

  const handleSelectPromotion = (id) => {
    setSelectedPromoteID(id);
  };

  const handleSubmit = async () => {
    if (!selectedPromoteID) {
      Toster(t("SELECT_DURATION_ERR"), "error");
      return;
    }

    if (!isWalletSelected) {
      Toster(t("SELECT_CARD_ERR"), "error");
      return;
    }

    const selectedPromotion = promoteData.find(
      (item) => item.promoteID === selectedPromoteID
    );

    const postData = new FormData();
    postData.append("product_id", productID);
    postData.append("payment_type", 2);
    postData.append("price", selectedPromotion.amount);
    postData.append("duration", selectedPromotion.duration);
    postData.append("duration_type", selectedPromotion.duration_type);
    postData.append("stripe_card_id", "");

    try {
      setLoading(true);
      const response = await promoteProduct(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        setIsPromoteOpen(false);
        setIsWalletSelected(false);
        setSelectedPromoteID(null);
        fetchList();
      }
    } catch (error) {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {isPromoteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[500px] rounded-[15px] relative">
            {/* Modal Header */}
            <div className="h-[80px] relative p-4">
              <Image
                src={images.modalBg}
                alt="Modal Background"
                className="w-full h-[80px] object-cover rounded-t-[15px]"
              />
              <div className="absolute bottom-[-65px] left-[40%] bg-white p-3 rounded-[15px] ">
                <Image
                  src={images.Plan}
                  alt="Discount Icon"
                  className="max-w-[50px] animate-bounce mt-2"
                  style={{ animationDuration: "2s" }}
                />
              </div>
            </div>

            {/* Modal Content */}
            <div className="text-center mt-10 p-4">
              <h2 className="text-[22px] font-semibold my-[5px] text-blackTxt">
                {t("PRO_PRODUCT")}
              </h2>
              <p className="text-[14px] font-normal text-slateGray">
                {t("PROMOTE_TEXT")}
              </p>
            </div>

            {/* Promote List */}
            <div className="h-[185px] overflow-auto p-4">
              {promoteData?.length > 0 ? (
                promoteData?.map((item) => (
                  <div
                    key={item.promoteID}
                    onClick={() => handleSelectPromotion(item.promoteID)}
                    className={`flex-1 rounded-[10px] p-[15px] shadow-[0px_0px_8px_#0000001a] mb-4 relative ${
                      selectedPromoteID === item.promoteID
                        ? "border-l-[5px] border-darkpink"
                        : "border-l-[5px] border-transparent"
                    }`}
                  >
                    {selectedPromoteID === item.promoteID && (
                      <icons.IoMdCheckmarkCircleOutline className="absolute top-2 right-2 text-darkpink text-[20px]" />
                    )}
                    <h1 className="flex text-[18px] font-bold text-blackTxt mb-2">
                      {t("PAY")} {item.currency_symbol}
                      {item.amount}
                      <span className="text-darkBlue text-[15px] ml-3">
                        {t("FOR")} {item.duration} {item.duration_type}
                      </span>
                    </h1>
                    <p className="text-lightGrayShade text-[14px] font-normal">
                      {t("PAY")} {item.currency_symbol}
                      {item.amount} {t("PROMOTE_FOR")} {item.duration}{" "}
                      {item.duration_type}.
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500">
                  {t("NO_PROMOTE_OPTIONS")}
                </p>
              )}
            </div>

            {/* Payment Type Selection */}
            <div className="border-t border-[#0000001a] mt-2 px-4 py-2">
              <h4 className="text-base font-bold mb-1">
                {t("SELECT_PAY_TYPE")}
              </h4>
              <div className="flex items-center mt-2">
                <label
                  htmlFor="wallet"
                  className="text-base font-bold text-lightBlack mr-2"
                >
                  {t("WALLET")}
                </label>
                <input
                  type="radio"
                  id="wallet"
                  name="paymentType"
                  className="mr-2 h-5 accent-darkBlue"
                  value="wallet"
                  onChange={handleRadioChange}
                />
              </div>
              {isWalletSelected ? (
                <div className="flex mt-2">
                  <Image
                    src={images.wallet}
                    alt="Modal Background"
                    className="bg-[#ecf2f780] w-[65px] h-[65px] p-3 object-cover rounded-[50%]"
                  />
                  <div className="ml-2">
                    <h4 className="text-lg font-bold mt-1 text-blackTxt">
                      {t("WALLET_AMOUNT")}
                    </h4>
                    <p className="text-darkBlue text-base font-medium">$0.00</p>
                  </div>
                </div>
              ) : (
                <p className="text-lg font-bold mt-5 text-blackTxt">
                  {t("PLZ_ADD_CARD")}
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-end border-t border-borderGrey p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-dimGray rounded-[25px] leading-[1] tracking-[0.05em]"
                onClick={() => setIsPromoteOpen(false)}
              >
                {t("CLOSE")}
              </button>
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-darkBlue rounded-[25px] leading-[1] "
                onClick={handleSubmit}
              >
                {t("SUBMIT")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
