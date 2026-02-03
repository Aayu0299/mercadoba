"use client";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useDispatch } from "react-redux";
import { handleResendEmail, handleVerifyEmail } from "@/app/services/APIClient";
import { images } from "../../commonComponents/Images";
import { icons } from "../../commonComponents/Icons";
import Image from "next/image";

//-------function for verify email-------------
export default function EmailVerifyModal({
  emailVerifyModal,
  setEmailVerifyModal,
  userEmail,
  getUserData,
}) {
  const t = useTranslations();
  const dispatch = useDispatch();
  const { setLoading } = useLoader();

  const handleResend = async () => {
    try {
      setLoading(true);
      const response = await handleResendEmail();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleVerifyEmailStatus = async () => {
    try {
      setLoading(true);
      const response = await handleVerifyEmail();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setEmailVerifyModal(false);
        Toster(response?.message, "success");
        getUserData();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {emailVerifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50 overflow-y-auto">
          <div className="bg-white w-full max-w-[500px] p-3 rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            <div>
              <div className="flex justify-end">
                <icons.ImCross
                  onClick={() => setEmailVerifyModal(false)}
                  className="p-[12px] w-[36px] h-[36px] bg-darkBlue rounded-[50%] text-white cursor-pointer hover:opacity-[.75]"
                />
              </div>
              <div className="flex justify-center mb-2">
                <Image
                  width={1000}
                  height={1000}
                  src={images.emailVerify}
                  className="w-full max-w-[300px]"
                  alt="email"
                />
              </div>
              <h2 className="text-2xl font-medium text-center text-lightBlack mb-4">
                {t("EMAIL_VERIFICATION")}
              </h2>
              <p className="text-center mx-auto my-0 font-normal text-thinGrey mb-6 max-w-xs">
                {t("EMAIL_VERIFICATION_TEXT")}
              </p>
              <p className="text-2xl text-center font-medium text-darkBlue mb-8">
                {userEmail}
              </p>
              <div className="flex justify-center mb-8">
                <button
                  onClick={() => handleResend()}
                  className="bg-[#c5316326] text-darkpink font-bold text-[16px] px-6 py-2 rounded-md"
                >
                  {t("RESEND")}
                </button>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={() => handleVerifyEmailStatus()}
                  className="bg-darkBlue mb-[30px] text-white text-[17px] font-normal py-3 px-6 rounded-lg transition-transform duration-500 transform hover:scale-x-95 w-56"
                >
                  {t("VERIFY")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
