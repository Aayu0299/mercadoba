"use client";
import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import { useLoader } from "@/app/contexts/LoaderContext";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { getCouponList, postCheckCoupon } from "@/app/services/APIClient";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { useCallback, useEffect, useState } from "react";
import { getCookie } from "cookies-next";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";

//-------function for header icons-------------
export default function CouponCodeModal({
  isOpen,
  closeModal,
  onCouponSelect,
}) {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");

  const [couponCode, setCouponCode] = useState("");
  const [couponList, setCouponList] = useState([]);
  const [error, setError] = useState("");

  // coupon list
  const fetchCouponList = useCallback(async () => {
    try {
      const response = await getCouponList();
      if (response) {
        setCouponList(response?.data?.coupon_list);
      }
    } catch (error) {}
  }, []);

  useEffect(() => {
    isAuthenticated && fetchCouponList();
  }, [isAuthenticated, fetchCouponList]);

  // coupon valid api
  const handleCheckCoupon = async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }

    if (!couponCode.trim()) {
      setError(t("COUPON_REQUIRED"));
      return;
    }

    setError(""); // clear error

    const postData = new FormData();
    postData.append("coupon_code", couponCode);

    try {
      setLoading(true);
      const response = await postCheckCoupon(postData);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        closeModal();
        // Apply the coupon if it's valid
        const validCoupon = couponList.find(
          (coupon) => coupon.code === couponCode
        );
        if (validCoupon) {
          handleApplyCoupon(validCoupon.couponCodeId, validCoupon);
        }
      } else {
        Toster(response.message, "error");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error submitting question:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCouponCode("");
    }
  }, [isOpen]);

  const handleApplyCoupon = (couponId, coupon) => {
    onCouponSelect(couponId, coupon);
    closeModal();
  };

  return (
    <div>
      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[500px] rounded-[15px] my-7 mx-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b  p-4 ">
              <h3 className="text-[20px] font-medium"> {t("COUPON_CODE")}</h3>
              <icons.ImCross
                onClick={closeModal}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-slateGray"
              />
            </div>
            {/* Modal Content */}
            <div className="p-4">
              <div className="flex items-center ">
                {/* Image */}
                <div className="h-[50px] flex items-center bg-[#e9ecef] rounded-tl-[10px] rounded-bl-[10px] py-[.375rem] px-3">
                  <Image
                    src={images.coupons}
                    alt="Delivery Icon"
                    className="w-[40px] h-[30px]"
                  />
                </div>

                {/* Input */}
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    if (error) setError(""); // clear error when typing
                  }}
                  placeholder={t("ENTER_COUPON")}
                  className="h-[50px] w-full rounded-[8px] rounded-tl-none rounded-bl-none border border-whitesh text-blackTxt text-sm bg-white focus:bg-[#e9ecef] outline-none focus:border-none focus:ring-0 py-2 px-3"
                />

                <div>
                  <button
                    className="py-[.375rem] px-3 text-blackShade opacity-65"
                    onClick={handleCheckCoupon}
                  >
                    {t("APPLY")}
                  </button>
                </div>
              </div>
              {error && (
                <span className="text-red-600 text-[12px] mb-3">{error}</span>
              )}
              <div
                className="max-h-[400px] overflow-auto"
                style={{ scrollbarWidth: "thin" }}
              >
                {couponList?.length > 0 ? (
                  couponList?.map((coupon) => (
                    <div
                      key={coupon.couponCodeId}
                      className="mt-[30px] border border-[#ede9e9] p-[15px] rounded-[15px]"
                    >
                      <div className="flex items-center">
                        <div className="w-[45px] h-[45px] mr-5">
                          <Image
                            src={images.offerico}
                            alt="Delivery Icon"
                            className=""
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-[18px] font-semibold text-darkBlue flex justify-start items-center mb-2">
                            {coupon.discount}% {t("DIS_OFF")}
                          </h3>
                          <p className="text-[14px] font-normal text-lightBlack flex justify-start items-center">
                            {coupon.code}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row justify-between items-center mt-[15px] pt-[10px] border-t border-topGray">
                        <p className="font-normal text-base text-blackShade pb-2">
                          {t("VALID")} :{" "}
                          <span className="font-bold">
                            {coupon.valid_to_web}
                          </span>
                        </p>
                        <button
                          className="bg-[#313356] rounded-[5px] text-base text-white px-3 py-2"
                          onClick={() =>
                            handleApplyCoupon(coupon.couponCodeId, coupon)
                          }
                        >
                          {t("APPLY")}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-base font-normal text-blackShade">
                    {t("NO_FOUND")}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
