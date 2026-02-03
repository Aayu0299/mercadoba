"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { postReview } from "@/app/services/APIClient";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import Toster from "@/app/utils/Toaster";
import { TextArea } from "../../commonComponents/InputField";
import { useForm } from "react-hook-form";
import { validationRules } from "@/app/utils/Validation";
import { icons } from "../../commonComponents/Icons";

//-------function for header icons-------------
export default function ReviewModal({
  isReviewModalOpen,
  closeReviewModal,
  orderId,
  details,
  getOrderDetail,
}) {
  const t = useTranslations();
  const sellerId = details?.seller_id;
  const { setLoading } = useLoader();
  const [reviewMsg, setReviewMsg] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);

  const {
    register,
    formState: { errors },
  } = useForm();

  const handleMessageChange = (e) => {
    setReviewMsg(e.target.value);
  };

  const handleSubmit = async () => {
    if (selectedRating === 0) {
      Toster(t("RATING_ERROR"), "error");
      return;
    }
    const postData = new FormData();
    postData.append("rating", selectedRating);
    postData.append("review", reviewMsg);
    postData.append("rating_for", sellerId);
    postData.append("order_id", orderId);
    try {
      setLoading(true);
      const response = await postReview(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        getOrderDetail(orderId);
        Toster(response?.message, "success");
        closeReviewModal();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[320px] sm:max-w-[420px] rounded-[15px] relative">
            <div className="h-[80px] relative p-4">
              <Image
                src={images.modalBg}
                alt="Modal Background"
                className="w-full h-[80px] object-cover rounded-t-[15px]"
              />
              <div className="absolute bottom-[-65px] left-[40%] bg-white p-3 rounded-[15px]">
                <Image
                  src={images.ratingThumbImage}
                  alt="Discount Icon"
                  className="max-w-[60px] animate-bounce"
                />
              </div>
            </div>
            <div className="text-center mt-10 p-4">
              <h2 className="text-[22px] font-semibold my-[5px] text-blackTxt">
                {t("WRITE_REVIEW")}
              </h2>
              <p className="text-[14px] font-normal text-slateGray">
                {t("REVIEW_PARA")}
              </p>
            </div>

            <div className="flex justify-center">
              {[...Array(5)]?.map((_, index) => {
                const starIndex = index + 1;
                return (
                  <span
                    key={index}
                    onMouseEnter={() => setHoverRating(starIndex)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setSelectedRating(starIndex)}
                    className="cursor-pointer"
                    style={{
                      fontSize: "30px",
                      cursor: "pointer",
                      text: "slateGray",
                    }}
                  >
                    {starIndex <= (hoverRating || selectedRating) ? (
                      <icons.FaStar fill="#ecb715" width={35} height={35} />
                    ) : (
                      <icons.FaRegStar fill="#ccc" width={35} height={35} />
                    )}
                  </span>
                );
              })}
            </div>

            <div className="p-5 focus:outline-none">
              <TextArea
                name="review"
                type="textarea"
                label=""
                placeholder="Write Your Review Here..."
                register={register}
                validationRules={validationRules.feedback}
                errors={errors}
                onChange={handleMessageChange}
                rows={4}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end border-t border-borderGrey p-3 ">
              <button
                className="text-white font-semibold m-1 text-[15px] py-[12px] px-[16px] bg-dimGray rounded-[25px] leading-[1] tracking-[0.05em]"
                onClick={closeReviewModal}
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
