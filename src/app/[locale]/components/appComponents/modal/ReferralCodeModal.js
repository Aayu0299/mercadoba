"use client";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";
import { addReferral } from "@/app/services/APIClient";
import { getCookie } from "cookies-next";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useState } from "react";

//-------function for header icons-------------
export default function ReferralCodeModal({
  referralModal,
  closeReferralModal,
  userID,
  fetchCheckoutAmountData,
  fetchRefferal,
}) {
  const t = useTranslations();

  const { setLoading } = useLoader();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");
  const [referralCode, setReferralCode] = useState("");

  // Add referral code
  const handleAddReferral = async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    const postData = new FormData();
    postData.append("referral", referralCode);
    postData.append("user_id", userID);

    try {
      setLoading(true);
      const response = await addReferral(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        closeReferralModal();
        fetchCheckoutAmountData();
        fetchRefferal();
      } else if (response?.status === "fail") {
        Toster(response?.message, "error");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error submitting question:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setReferralCode(e.target.value);
  };

  return (
    <div>
      {referralModal && (
        <div className="fixed inset-0 bg-blackTrasparent bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-[0.3rem] shadow-lg  w-full max-w-[500px] self-start mt-[30px]">
            <div className="flex flex-col items-center">
              <div className="flex flex-col items-center p-4 border-b border-borderGrey ">
                <Image
                  src={images.gift}
                  alt="gift"
                  width={1000}
                  height={1000}
                  className="w-[92px] h-[90px]"
                />

                <p className="break-words text-center mb-4 px-1 text-base font-normal text-blackShade">
                  {t("REFERRAL_TEXT")}
                </p>
              </div>

              <div className="w-full border-b border-borderGrey p-4">
                <label
                  htmlFor="referralCode"
                  className="text-blackShade mb-[3px]"
                >
                  {t("REFERAL")}
                </label>
                <input
                  type="text"
                  id="referralCode"
                  placeholder={t("ENTER_REFERRAL")}
                  value={referralCode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-[.375rem] text-[14px] text-blackTxt h-[50px] border border-gray-300 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex justify-end items-center w-full p-3">
                <button
                  className="text-blackShade hover:text-blackShade m-1 px-3 py-[.375rem] transition-transform duration-300 transform hover:scale-95"
                  onClick={closeReferralModal}
                >
                  {t("DONT_HAVE_CODE")}
                </button>
                <button
                  className={`text-blackShade m-1 px-3 py-[.375rem] transition-transform duration-300 transform hover:scale-95 ${
                    referralCode.trim() === "" ? "opacity-65" : ""
                  }`}
                  onClick={handleAddReferral}
                  disabled={referralCode.trim() === ""}
                >
                  {t("CONTINUE")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
