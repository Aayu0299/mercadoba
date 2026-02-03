"use client";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { useForm } from "react-hook-form";
import { InputField } from "../../commonComponents/InputField";
import { useSelector } from "react-redux";
import { useLoader } from "@/app/contexts/LoaderContext";
import { applyReferralCode } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";

//-------function for header icons-------------
export default function ReferralCodeModal({ showModal, closeSuccessModal }) {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const authData = useSelector((state) => state?.auth);
  const userID = authData?.userInfo?.user_detail?.userID || 0;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  // Watch the value of the referralCode field
  const referralCodeValue = watch("referralCode");

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("referral", formdata ? formdata?.referralCode : "");
    postData.append("user_id", userID);
    try {
      setLoading(true);

      const response = await applyReferralCode(postData);
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        closeSuccessModal();
        Toster(msg, "success");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {showModal && (
        <div className="fixed inset-0 bg-blackTrasparent bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-[0.3rem] shadow-lg p-6 w-full max-w-[500px] sm:mx-auto m-3 self-start mt-[30px]">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="flex flex-col items-center">
                <Image
                  src={images.gift}
                  alt="gift"
                  width={1000}
                  height={1000}
                  className="w-full max-w-[100px] mb-4"
                />

                <p className="text-center mb-6 text-[15px] px-[25px] py-[20px] text-lightGrayShade m-0 ">
                  {t("GET_DISCOUNT")}
                </p>

                <div className="mb-4 w-full">
                  <label
                    htmlFor="referralCode"
                    className="text-blackShade mb-[3px]"
                  >
                    {t("REFERRAL_CODE")}
                  </label>
                  <InputField
                    name="referralCode"
                    type="text"
                    label=""
                    placeholder="Enter referral Code"
                    register={register}
                    validationRules={""}
                    errors={""}
                  />
                </div>

                <div className="flex justify-end items-center w-full mt-[20px]">
                  <button
                    className="text-blackShade hover:text-blackShade hover:scale-[0.95] hover:[transition:all_ease-in-out_0.3s]"
                    onClick={closeSuccessModal}
                    type="button"
                  >
                    {t("DONT_CODE")}
                  </button>
                  <button
                    className={`px-6 py-2 ${
                      referralCodeValue
                        ? "text-black font-medium"
                        : "text-blackShade"
                    } opacity-[.65] hover:scale-[0.95] hover:[transition:all_ease-in-out_0.3s]`}
                    type="submit"
                    disabled={!referralCodeValue}
                  >
                    {t("CONTINUE")}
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
