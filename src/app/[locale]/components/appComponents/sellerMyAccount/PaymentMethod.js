"use client";

import { useTranslations } from "next-intl";
import styles from "../myAccount/MyAccount.module.css";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { useEffect, useState } from "react";
import { PROFILE_STATUS } from "@/app/utils/Constant";
import { useLoader } from "@/app/contexts/LoaderContext";
import { updateProfileStatus } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";

//--------function for payment method---------------
export default function PaymentMethod({ userData, getUserData }) {
  const t = useTranslations();
  const [paymentOption, setPaymentOption] = useState(false);
  const { setLoading } = useLoader();

  useEffect(() => {
    if (userData) {
      setPaymentOption(userData?.is_cod == 1);
    }
  }, [userData]);

  const handleStatusChange = async (newValue) => {
    const postData = new FormData();
    postData.append("type", PROFILE_STATUS.COD);
    postData.append("value", newValue ? "1" : "0");
    try {
      setLoading(true);
      const response = await updateProfileStatus(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        getUserData();
      }
      setPaymentOption(newValue);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mainBox}>
      <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
        {t("PAYMENT_METHODS")}
      </h2>
      <p className="text-accountGray text-[clamp(14px,_3vw,_10px)] mb-[20px]">
        {t("CHHOSE_PAYMETHOD")}
      </p>

      <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7 gap-y-5">
        <div className="col-span-12 lg:col-span-6 md:col-span-8 sm:col-span-8">
          <div
            className="relative mb-[10px] md:mx-[10px] flex justify-between w-full border border-[rgba(0,0,0,.125)] p-[20px] rounded-[13px] hover:border-darkBlue"
            onClick={() => handleStatusChange(!paymentOption)}
          >
            <div className="flex items-center">
              <div className="mr-[20px] border border-[#ebebeb] p-[10px] rounded-[10px] [box-shadow:0px_0px_10px_3px_rgb(231_229_229_/_88%)]">
                <Image
                  src={images?.cod}
                  alt="cod"
                  className="w-full max-w-[50px] h-[50px]"
                />
              </div>
              <div>
                <h2 className="text-[clamp(18px,_3vw,_12px)] font-bold mb-[8px] text-blackTxt">
                  {t("COD_TEXT")}
                </h2>
              </div>
            </div>

            <div className="ml-auto">
              <input
                type="checkbox"
                name="paymentOption"
                className="custom-checkbox"
                checked={paymentOption}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => handleStatusChange(e.target.checked)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
