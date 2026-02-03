"use client";

import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import WalletModal from "./WalletModal";
import WalletFilterModal from "./WalletFilterModal";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { walletAmountData, walletRequestList } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { icons } from "../../commonComponents/Icons";
import WithDrawCancelModal from "../modal/WithdrawCancelModal";
import { useRouter } from "@/i18n/routing";
import WalletPagination from "./WalletPagination";
import { convertToLocalTimeAndFormat } from "../../commonComponents/formateName";
import { LIMIT } from "@/app/utils/Constant";

export default function SellerWallet() {
  const t = useTranslations();
  const router = useRouter();
  const currentLocale = useLocale();
  const { setLoading } = useLoader();
  const [openModal, setOpenModal] = useState(false);
  const [walletFilterModal, setWalletFilterModal] = useState(false);
  const [sellerWalletData, setSellerWalletData] = useState(false);
  const [walletAmount, setWalletAmountData] = useState([]);
  const limit = LIMIT.LIMIT_DATA;
  const [offset, setOffset] = useState(0);
  const [cancelModal, setCancelModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [totalRecords, setTotalRecords] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState([]);
  const [paymentModeFilter, setPaymentModeFilter] = useState([]);
  const [amount, setAmount] = useState("");

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const openCancelModal = (requestId) => {
    setCancelModal(true);
    setSelectedRequestId(requestId);
  };

  const closeCancelModal = () => {
    setCancelModal(false);
    setSelectedRequestId(null);
  };

  // function for navigate to detail
  const navigateToWalletDetail = (walletId) => {
    const orderDetailUrl = `/seller/wallet-detail/${walletId.id}`;
    router.push(orderDetailUrl);
  };

  // function for walllet amount data
  const getWalletAmountData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await walletAmountData();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setWalletAmountData(response?.data);
        setAmount(response?.data?.amount);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getWalletAmountData();
  }, [getWalletAmountData]);

  // Function for fetching wallet list
  const fetchWalletList = useCallback(
    async (
      offsetValue = offset,
      status = statusFilter,
      paymentMode = paymentModeFilter
    ) => {
      const params = {
        limit,
        offset: offsetValue,
        status: status.join(","),
        payment_mode: paymentMode.join(","),
      };
      try {
        setLoading(true);
        const response = await walletRequestList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setSellerWalletData(response?.data);
          setTotalRecords(response?.total_records);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    },
    [limit, offset, statusFilter, paymentModeFilter, setLoading]
  );

  useEffect(() => {
    fetchWalletList(offset);
  }, [offset, fetchWalletList]);

  // function for apply filter
  const applyFilters = (selectedStatus, selectedPaymentMode) => {
    setStatusFilter(selectedStatus);
    setPaymentModeFilter(selectedPaymentMode);
    setOffset(0);
    fetchWalletList(
      0,
      selectedStatus,
      Array.isArray(selectedPaymentMode) ? selectedPaymentMode : []
    );

    setWalletFilterModal(false);
  };

  // function for reset filter
  const resetFilter = () => {
    setOffset(0);
    setStatusFilter([]);
    setPaymentModeFilter([]);
    fetchWalletList(0, [], []);
    setWalletFilterModal(false);
  };

  return (
    <div className="bg-[#f5f5f6] mb-[-20px] mt-[-20px]">
      <div className="commonPadding py-[40px] minDesktop:pt-[70px]">
        <div className="p-[20px] bg-white rounded-[10px] [box-shadow:0_0_40px_0_rgb(94_92_154_/_6%)]">
          <div className="flex items-center justify-between border-b border-[#e2e2e2] pb-[15px] mb-[25px] smallmobile:flex-col smallmobile:items-baseline">
            <div className="flex items-center">
              <div className="bg-lightPastelBlue inline-block rounded-[50%] w-full max-w-[75px] p-[15px]">
                <Image
                  src={images?.wallet}
                  alt="user"
                  width={1000}
                  height={1000}
                  className="w-full"
                />
              </div>
              <div className="ml-4">
                <p className="text-[clamp(20px,_3vw,_15px)] text-purpleShade mb-[.5rem]">
                  ${walletAmount.amount}
                </p>
                <h5 className="text-[1.25rem] text-blackShade font-medium leading-[1.2]">
                  {t("WALLET_AMOUNT")}
                </h5>
              </div>
            </div>
            <div className="flex items-center smallmobile:mt-[20px]">
              <div className="w-[40px] h-[40px] rounded-[50%] bg-[#f0f0f5] mr-[15px] cursor-pointer">
                <icons.FaFilter
                  fill="#686baf"
                  className="m-[12px] text-[17px]"
                  onClick={() => setWalletFilterModal(true)}
                />
              </div>
              <button
                className="sm:px-[20px] px-[5px] py-[10px] border border-purpleShade bg-purpleShade rounded-[5px] font-semibold text-[clamp(15px,_3vw,_10px)] text-white"
                onClick={() => setOpenModal(true)}
              >
                {t("ADD_NEW")}
              </button>
            </div>
          </div>
          <div>
            <h2 className="text-[24px] font-semibold text-darkBlack mb-6">
              {t("WITHDRAW_REQUEST")}
            </h2>
            <div className="overflow-x-auto">
              <div className="overflow-y-auto">
                <table className="w-full">
                  <thead className="text-white bg-blueDark border-[#454d55] text-left sticky top-0 z-10">
                    <tr>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("AMOUNT")}
                      </th>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("DATE")}&nbsp;&&nbsp;{t("TIME")}
                      </th>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("STATUS")}
                      </th>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("PROCESSING_FEE")}
                      </th>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("PAYMENT")}&nbsp;{t("METHOD")}
                      </th>
                      <th className="p-[.75rem] text-[1rem] leading-normal">
                        {t("ACTION")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sellerWalletData?.length > 0 ? (
                      sellerWalletData?.map((item, index) => (
                        <tr
                          key={index}
                          className={
                            index === sellerWalletData.length - 1
                              ? ""
                              : "border-b border-borderGrey"
                          }
                        >
                          <td className="p-[.75rem] text-blackShade font-semibold text-[1rem]">
                            ${item.amount}
                          </td>
                          <td className="p-[.75rem]  text-blackShade font-normal text-[1rem]">
                            {convertToLocalTimeAndFormat(
                              item.created_at,
                              currentLocale
                            )}
                          </td>
                          <td
                            className="p-[.75rem] font-normal text-[1rem]"
                            style={{
                              color:
                                parseInt(item.status) === 1
                                  ? "#399629"
                                  : parseInt(item.status) === 2
                                  ? "#242498"
                                  : parseInt(item.status) === 3
                                  ? "red"
                                  : "black",
                            }}
                          >
                            {t(
                              parseInt(item.status) === 1
                                ? "IN_PROGRESS"
                                : parseInt(item.status) === 2
                                ? "COMPLETED_STATUS"
                                : parseInt(item.status) === 3
                                ? "CANCELLED_BUTTON"
                                : "DEFAULT_STATUS"
                            )}
                          </td>

                          <td className="p-[.75rem] text-greenText  font-normal text-[1rem]">
                            ${item.admin_charges}
                          </td>

                          <td className="p-[.75rem] text-blackShade font-normal text-[1rem]">
                            {t(
                              {
                                1: "ZELLE",
                                2: "BANK_TRANSFER",
                                3: "WIRED_TRANSFER",
                                4: "CASH_CARD",
                                5: "CUBAN_BANK",
                              }[Number(item.payment_gateway)] ||
                                "DEFAULT_MESSAGE"
                            )}
                          </td>

                          <td className="flex gap-2 p-[.75rem] text-blackShade font-normal text-[1rem]">
                            <icons.FaRegEye
                              className="text-darkpink bg-[#c531631f] p-[10px] rounded-[5px] max-h-[40px] h-[40px] w-[40px] flex items-center justify-center text-[16px] leading-[20px] cursor-pointer"
                              size={20}
                              onClick={() => navigateToWalletDetail(item)}
                            />
                            {parseInt(item.status) == 1 && (
                              <icons.IoClose
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openCancelModal(item.request_id);
                                }}
                                className="text-darkpink bg-[#c531631f] p-[10px] rounded-[5px] max-h-[40px] h-[40px] w-[40px] flex items-center justify-center text-[16px] leading-[20px] cursor-pointer"
                                size={20}
                              />
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="12">
                          <div className="mt-10 mb-[70px] flex flex-col justify-center items-center">
                            <Image
                              src={images.notFoundItem}
                              alt="No record"
                              className="mb-[10px] max-w-[75px]"
                            />
                            <h2 className="text-[20px] text-grish font-semibold">
                              {t("NO_DATA")}
                            </h2>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {sellerWalletData?.length > 0 && (
            <div className="flex justify-between mt-[10px]">
              <p className="text-blackShade mt-[21px] font-normal text-[16px]">
                {t("PAGE")} {currentPage} {t("OF")} {totalRecords}
              </p>
              <div className="flex items-center gap-2">
                <WalletPagination
                  totalRecords={totalRecords}
                  limit={limit}
                  offset={offset}
                  setOffset={setOffset}
                  onPageChange={handlePageChange}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <WalletModal
        openModal={openModal}
        isModalClose={() => setOpenModal(false)}
        amountData={amount}
      />

      <WalletFilterModal
        walletFilterModal={walletFilterModal}
        isWalletModalClose={() => setWalletFilterModal(false)}
        applyFilters={applyFilters}
        fetchWalletList={fetchWalletList}
        resetFilter={resetFilter}
      />

      <WithDrawCancelModal
        isCancelModalOpen={cancelModal}
        closeCancelModal={closeCancelModal}
        fetchWalletList={fetchWalletList}
        requestId={selectedRequestId}
        getWalletAmountData={getWalletAmountData}
      />
    </div>
  );
}
