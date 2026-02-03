"use client";

import { useTranslations } from "next-intl";
import styles from "../myAccount/MyAccount.module.css";
import { useCallback, useEffect, useState } from "react";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { commissionList } from "@/app/services/APIClient";

//--------function for commission---------------
export default function Commission() {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const [commission, setCommission] = useState([]);

  const gadminCommisionList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await commissionList();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setCommission(response?.data);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    gadminCommisionList();
  }, [gadminCommisionList]);

  return (
    <div>
      <div className={styles.mainBox}>
        <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
          {t("COMMISSION_SUMMARY")}
        </h2>
        <p className="text-accountGray text-[clamp(14px,_3vw,_10px)] mb-[20px]">
          {t("COMMISSION_TEXT")}
        </p>

        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7 gap-y-4 items-end">
          <div className="col-span-12 md:col-span-4">
            <div className="[box-shadow:0_0_10px_rgba(0,_0,_0,_0.1)] border border-greyLightShade mb-3">
              <div className="bg-skyBlue p-[10px] text-[14px] text-white rounded-tl-[.25rem] rounded-tr-[.25rem]">
                {t("TOTAL_COMMISSION")}
              </div>
              <div className="px-[10px] py-[15px]">
                <h2 className="text-[25px] font-semibold text-blackTxt m-0 leading-[1.2]">
                  {commission?.currency_symbol}
                  {commission?.commission_data?.total_commission}
                </h2>
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="[box-shadow:0_0_10px_rgba(0,_0,_0,_0.1)] border border-greyLightShade mb-3">
              <div className="bg-[#ffc107] p-[10px] text-[14px] text-white rounded-tl-[.25rem] rounded-tr-[.25rem]">
                {t("REMAIN_COMMISSION")}
              </div>
              <div className="px-[10px] py-[15px]">
                <h2 className="text-[25px] font-semibold text-blackTxt m-0 leading-[1.2]">
                  {commission?.currency_symbol}
                  {commission?.commission_data?.remaining_commission}
                </h2>
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-4">
            <div className="[box-shadow:0_0_10px_rgba(0,_0,_0,_0.1)] border border-greyLightShade mb-3">
              <div className="bg-green p-[10px] text-[14px] text-white rounded-tl-[.25rem] rounded-tr-[.25rem]">
                {t("PAID_COMMISSION")}
              </div>
              <div className="px-[10px] py-[15px]">
                <h2 className="text-[25px] font-semibold text-blackTxt m-0 leading-[1.2]">
                  {commission?.currency_symbol}
                  {commission?.commission_data?.paid_commission}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${styles.mainBox} mt-[20px]`}>
        <h2 className="font-bold mb-[20px] text-[clamp(20px,_3vw,_17px)] text-black">
          {t("COMMISSION_RANGE")}
        </h2>
        {commission?.commission_range?.length &&
          commission?.commission_range?.map((item, index) => (
            <div
              key={index}
              className="flex justify-between px-[10px] py-[15px] [box-shadow:0_0_10px_rgba(0,_0,_0,_0.1)] border border-greyLightShade mb-[.5rem] rounded-[.25rem]"
            >
              <p>
                {item.minimum && item.maximum
                  ? `${commission?.currency_symbol || ""}${item.minimum} - ${
                      commission?.currency_symbol || ""
                    }${item.maximum}`
                  : item.minimum
                  ? `${commission?.currency_symbol || ""}${item.minimum}`
                  : item.maximum
                  ? `${commission?.currency_symbol || ""}${item.maximum}`
                  : ""}
              </p>
              {item?.commission_rate && <span>{item?.commission_rate}%</span>}
            </div>
          ))}
      </div>
    </div>
  );
}
