"use client";
import { useLoader } from "@/app/contexts/LoaderContext";
import { walletWithdrawDetails } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLocale, useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import {
  convertToLocalTimeDetail,
  formatDialCode,
} from "../../commonComponents/formateName";
import Image from "next/image";

const WalletWithdrawDetail = ({ slug }) => {
  const t = useTranslations();
  const currentLocale = useLocale();
  const walletId = slug[0];
  const { setLoading } = useLoader();
  const [details, setDetail] = useState();

  // function for get my wallet detail
  const getWalletDetail = useCallback(
    async (walletId) => {
      try {
        setLoading(true);
        const response = await walletWithdrawDetails({ id: walletId });
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setDetail(response?.data);
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading]
  );

  useEffect(() => {
    if (walletId) {
      getWalletDetail(walletId);
    }
  }, [walletId, getWalletDetail]);

  return (
    <div>
      <div className="bg-[#f5f5f6] mb-[-20px] mt-[-20px]">
        <div className="commonPadding py-[30px] minDesktop:pt-[70px]">
          <div className="p-[20px] bg-white rounded-[10px] shadow-[0_0_40px_0_rgba(94,92,154,0.06)]">
            <div className="mb-6">
              <h5 className="text-[22px] text-darkBlack font-semibold leading-[1.2]">
                {t("WALLET_REQUEST_DETAIL")}
              </h5>
            </div>

            {/* Withdraw Request Details Section */}
            <div className="grid grid-cols-3  gap-4 mb-6">
              {details?.account_holder_name && (
                <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                  <p className="text-[16px] text-textGrey font-normal">
                    {t("NAME")}
                  </p>
                  <p className="text-[18px] font-semibold text-blackShade">
                    {details?.account_holder_name}
                  </p>
                </div>
              )}
              {details?.total_amount && (
                <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                  <p className="text-[16px] text-textGrey font-normal">
                    {t("AMOUNT")}
                  </p>
                  <p className="text-[18px] font-semibold text-blackShade">
                    {details?.currency_symbol}
                    {parseFloat(details?.total_amount).toFixed(2)}
                  </p>
                </div>
              )}
              {details?.created_date && (
                <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                  <p className="text-[16px] text-textGrey font-normal">
                    {t("DATE_AND_TIME")}
                  </p>
                  <p className="text-[18px] font-semibold text-blackShade">
                    {convertToLocalTimeDetail(
                      details.created_date,
                      currentLocale
                    )}
                  </p>
                </div>
              )}

              {details?.status && parseInt(details?.status) !== 0 && (
                <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                  <p className="text-[16px] text-textGrey font-normal">
                    {t("STATUS")}
                  </p>
                  <p
                    className="text-[18px] font-semibold text-blackShade text-green-600"
                    style={{
                      color:
                        parseInt(details?.status) === 1
                          ? "#399629"
                          : parseInt(details?.status) === 2
                          ? "#242498"
                          : parseInt(details?.status) === 3
                          ? "red"
                          : "black",
                    }}
                  >
                    {t(
                      parseInt(details?.status) === 1
                        ? "IN_PROGRESS"
                        : parseInt(details?.status) === 2
                        ? "COMPLETED_STATUS"
                        : parseInt(details?.status) === 3
                        ? "CANCELLED_BUTTON"
                        : "DEFAULT_STATUS"
                    )}
                  </p>
                </div>
              )}

              <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                <p className="text-[16px] text-textGrey font-normal">
                  {t("PROCESS_FEE")}
                </p>

                <p className="text-[18px] font-semibold text-blackShade">
                  {details?.currency_symbol}
                  {details?.admin_charges
                    ? parseFloat(details?.admin_charges).toFixed(2)
                    : "0.00"}
                </p>
              </div>

              {details?.payment_gateway && (
                <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                  <p className="text-[16px] text-textGrey font-normal">
                    {t("PAYMENT_METHODS")}
                  </p>
                  <p className="text-[18px] font-semibold text-blackShade">
                    {t(
                      {
                        1: "ZELLE",
                        2: "BANK_TRANSFER",
                        3: "WIRED_TRANSFER",
                        4: "CASH_CARD",
                        5: "CUBAN_BANK",
                      }[Number(details?.payment_gateway)] || "DEFAULT_MESSAGE"
                    )}
                  </p>
                </div>
              )}
            </div>

            {/*  Bank Account Details Section */}
            <div>
              {parseInt(details?.payment_gateway) === 1 && (
                <div className="grid grid-cols-2 gap-6 items-start border-t border-[#e5e5e5] ">
                  {/* Left Section (Proof Title + Image) */}
                  {parseInt(details?.status) === 2 &&
                    details.payment_receipt != null &&
                    details.payment_receipt_url != "" && (
                      <div className="flex flex-col w-full pr-6 border-r border-[#e5e5e5]">
                        <p className=" mt-5 text-[22px] text-darkBlack font-semibold mb-2">
                          {t("PROOF")}
                        </p>
                        <div className="w-full h-auto">
                          <Image
                            src={`${details.payment_receipt_url}${details.payment_receipt}`}
                            alt="Proof Image"
                            width={100}
                            height={100}
                            layout="responsive"
                            className="rounded-[15px] object-cover"
                          />
                        </div>
                      </div>
                    )}

                  {/* Right Section  */}
                  <div className="w-full mt-5">
                    <h5 className="text-[22px] text-darkBlack font-semibold mb-4 ">
                      {t("ZELLE_BANK_ACOUNT_DETAIL")}
                    </h5>
                    <div className="mb-5">
                      <p className="text-[16px] font-normal text-textGrey">
                        {t("CONTACT_NUMBER")}
                      </p>
                      <span className="text-[18px] font-semibold text-blackShade">
                        {formatDialCode(details?.contact_dial_code)}-
                        {details?.contact_number}
                      </span>
                    </div>

                    <div>
                      <p className="text-[16px] font-normal text-textGrey">
                        {t("EMAIL")}
                      </p>
                      <span className="text-[18px] font-semibold text-blackShade">
                        {details?.email}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {parseInt(details?.payment_gateway) === 2 && (
                <div className="grid grid-cols-2 gap-6 items-start border-t border-[#e5e5e5]">
                  {/* Left Section (Proof Title + Image) */}
                  {parseInt(details?.status) === 2 &&
                    details.payment_receipt != null &&
                    details.payment_receipt_url != "" && (
                      <div className="flex flex-col w-full pr-6 border-r border-[#e5e5e5]">
                        <p className="text-[22px] text-darkBlack font-semibold mt-5  mb-2">
                          {t("PROOF")}
                        </p>
                        <div className="w-full h-auto">
                          <Image
                            src={`${details.payment_receipt_url}${details.payment_receipt}`}
                            alt="Proof Image"
                            width={100}
                            height={100}
                            layout="responsive"
                            className="rounded-[15px] object-cover "
                          />
                        </div>
                      </div>
                    )}

                  {/* Right Section (Heading + Details in Grid) */}
                  <div className="flex flex-col w-full mt-5">
                    {/* Heading at the top */}
                    <h5 className="text-[22px] text-darkBlack font-semibold mb-4">
                      {t("ACH_ACCOUNT_DETAIL")}
                    </h5>

                    {/* Grid for details */}
                    <div className="grid grid-cols-2 gap-4">
                      {details?.bank_name && (
                        <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                          <p className="text-[16px] text-textGrey font-normal">
                            {t("BANK_NAME")}
                          </p>
                          <p className="text-[18px] font-semibold text-blackShade">
                            {details?.bank_name}
                          </p>
                        </div>
                      )}

                      {details?.account_number &&
                        parseInt(details.account_number) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ACCOUNT_NO")}
                            </p>
                            <p className="text-[18px] font-semibold text-blackShade">
                              {details.account_number}
                            </p>
                          </div>
                        )}

                      {details?.routing_number &&
                        parseInt(details.routing_number) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ENTER_ROUTING_NUMBER")}
                            </p>
                            <p className="text-[18px] font-semibold text-blackShade">
                              {details.routing_number}
                            </p>
                          </div>
                        )}

                      {details?.address && (
                        <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                          <p className="text-[16px] text-textGrey font-normal">
                            {t("ADDRESS_TEXT")}
                          </p>
                          <p className="text-[18px] font-semibold text-blackShade">
                            {details?.address}
                          </p>
                        </div>
                      )}

                      {details?.account_type &&
                        parseInt(details?.account_type) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ACCOUNT_TYPE")}
                            </p>
                            {parseInt(details?.account_type) === 1 && (
                              <p className="text-[18px] font-semibold text-blackShade">
                                {t("SAVING_ACOUNT")}
                              </p>
                            )}
                            {parseInt(details?.account_type) === 2 && (
                              <p className="text-[18px] font-semibold text-blackShade">
                                {t("CHECKING_ACCOUNT")}
                              </p>
                            )}
                          </div>
                        )}

                      {details?.card_number &&
                        parseInt(details?.card_number) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("CARD_NUMBER")}
                            </p>
                            <p className="text-[18px] font-semibold text-blackShade">
                              {details?.card_number}
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {parseInt(details?.payment_gateway) === 3 && (
                <div className="grid grid-cols-2 gap-6 items-start border-t border-[#e5e5e5]">
                  {/* Left Section (Proof Title + Image) */}
                  {parseInt(details?.status) === 2 &&
                    details.payment_receipt != null &&
                    details.payment_receipt_url != "" && (
                      <div className="flex flex-col w-full pr-6 border-r border-[#e5e5e5]">
                        <p className="text-[22px] text-darkBlack font-semibold mt-5  mb-2">
                          {t("PROOF")}
                        </p>
                        <div className="w-full h-auto">
                          <Image
                            src={`${details.payment_receipt_url}${details.payment_receipt}`}
                            alt="Proof Image"
                            width={100}
                            height={100}
                            layout="responsive"
                            className="rounded-[15px] object-cover "
                          />
                        </div>
                      </div>
                    )}

                  <div className="flex flex-col w-full mt-5">
                    {/* Heading at the top */}
                    <h5 className="text-[22px] text-darkBlack font-semibold mb-4">
                      {t("US_BANK_DETAIL")}
                    </h5>
                    <div className="grid grid-cols-2 gap-4">
                      {details?.bank_name && (
                        <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5]  rounded-md">
                          <p className="text-[16px] text-textGrey font-normal">
                            {t("BANK_NAME")}
                          </p>
                          <p className="text-[18px] font-semibold text-blackShade">
                            {details?.bank_name}
                          </p>
                        </div>
                      )}

                      {details?.account_number &&
                        parseInt(details.account_number) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ACCOUNT_NO")}
                            </p>

                            {details?.account_number &&
                              parseInt(details.account_number) !== 0 && (
                                <p className="text-[18px] font-semibold text-blackShade">
                                  {details.account_number}
                                </p>
                              )}
                          </div>
                        )}

                      {details?.routing_number &&
                        parseInt(details.routing_number) !== 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5] rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ENTER_ROUTING_NUMBER")}
                            </p>
                            {details?.routing_number &&
                              parseInt(details.routing_number) !== 0 && (
                                <p className="text-[18px] font-semibold text-blackShade">
                                  {details.routing_number}
                                </p>
                              )}
                          </div>
                        )}
                      {details?.address && (
                        <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5]  rounded-md">
                          <p className="text-[16px] text-textGrey font-normal">
                            {t("ADDRESS_TEXT")}
                          </p>
                          <p className="text-[18px] font-semibold text-blackShade">
                            {details?.address}
                          </p>
                        </div>
                      )}

                      {details?.account_type &&
                        parseInt(details?.account_type) != 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5]  rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("ACCOUNT_TYPE")}
                            </p>
                            {parseInt(details?.account_type) === 1 && (
                              <p className="text-[18px] font-semibold text-blackShade">
                                {t("SAVING_ACOUNT")}
                              </p>
                            )}
                            {parseInt(details?.account_type) === 2 && (
                              <p className="text-[18px] font-semibold text-blackShade">
                                {t("CHECKING_ACCOUNT")}
                              </p>
                            )}
                          </div>
                        )}

                      {details?.card_number &&
                        parseInt(details?.card_number) != 0 && (
                          <div className="p-4 bg-[#f8f8f861] border border-[#e5e5e5]  rounded-md">
                            <p className="text-[16px] text-textGrey font-normal">
                              {t("CARD_NUMBER")}
                            </p>
                            <p className="text-[18px] font-semibold text-blackShade">
                              {details?.card_number}
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}

              {parseInt(details?.payment_gateway) === 4 && (
                <div className="grid grid-cols-2 gap-6 items-start border-t border-[#e5e5e5]">
                  {/* Left Section (Proof Title + Image) */}
                  {parseInt(details?.status) === 2 &&
                    details.payment_receipt != null &&
                    details.payment_receipt_url != "" && (
                      <div className="flex flex-col w-full pr-6 border-r border-[#e5e5e5]">
                        <p className="text-[22px] text-darkBlack font-semibold mt-5  mb-2">
                          {t("PROOF")}
                        </p>
                        <div className="w-full h-auto">
                          <Image
                            src={`${details.payment_receipt_url}${details.payment_receipt}`}
                            alt="Proof Image"
                            width={100}
                            height={100}
                            layout="responsive"
                            className="rounded-[15px] object-cover "
                          />
                        </div>
                      </div>
                    )}

                  <div className="flex flex-col w-full mt-5">
                    {/* Heading at the top */}
                    <h5 className="text-[22px] text-darkBlack font-semibold mb-4">
                      {t("CASH_DETAIL")}
                    </h5>
                    <p className="text-[16px] font-normal text-textGrey">
                      {t("NAME_TEXT")}
                    </p>
                    <span className="text-[18px] font-semibold text-blackShade">
                      {details?.first_name} {details?.soni}
                    </span>
                    <div className="mt-5">
                      <p className="text-[16px] font-normal text-textGrey">
                        {t("PROVIENCE")}
                      </p>
                      <span className="text-[18px] font-semibold text-blackShade">
                        {details?.cash_province}
                      </span>
                    </div>
                    <div className="mt-5">
                      <p className="text-[16px] font-normal text-textGrey">
                        {t("ADDRESS")}
                      </p>
                      <span className="text-[18px] font-semibold text-blackShade">
                        {details?.address}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {parseInt(details?.payment_gateway) === 5 && (
                <div className="grid grid-cols-2 gap-6 items-start border-t border-[#e5e5e5]">
                  {/* Left Section (Proof Title + Image) */}
                  {parseInt(details?.status) === 2 &&
                    details.payment_receipt != null &&
                    details.payment_receipt_url != "" && (
                      <div className="flex flex-col w-full pr-6 border-r border-[#e5e5e5]">
                        <p className="text-[22px] text-darkBlack font-semibold mt-5  mb-2">
                          {t("PROOF")}
                        </p>
                        <div className="w-full h-auto">
                          <Image
                            src={`${details.payment_receipt_url}${details.payment_receipt}`}
                            alt="Proof Image"
                            width={100}
                            height={100}
                            layout="responsive"
                            className="rounded-[15px] object-cover "
                          />
                        </div>
                      </div>
                    )}
                  <div className="flex flex-col w-full mt-10">
                    <p className="text-[16px] font-normal text-textGrey">
                      {t("CARD_NUMBER")}
                    </p>
                    <span className="text-[18px] font-semibold text-blackShade">
                      {details?.card_number}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletWithdrawDetail;
