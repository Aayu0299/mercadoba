"use client";

import React, { useEffect, useState } from "react";
import { images } from "../commonComponents/Images";
import { icons } from "../commonComponents/Icons";
import Image from "next/image";
import { sellerInfo } from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import { getCookie } from "cookies-next";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";
import { useLoader } from "@/app/contexts/LoaderContext";

export default function Review({ slug }) {
  const sellerId = slug[0] ?? null;

  const isAuthenticated = getCookie("isAuthenticated");
  const router = useRouter();
  const { setLoading } = useLoader();

  const t = useTranslations();

  const [rating, setRating] = useState({
    sellerInfo: {},
    reviews: [],
    ratingCounts: {},
  });

  useEffect(() => {
    if (!sellerId) return;

    const getReviewDetail = async () => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }
      try {
        setLoading(true);
        const response = await sellerInfo({ seller_id: sellerId });
        if (response) {
          setRating(response?.data);
        }
      } catch (error) {
        // handle error
      } finally {
        setLoading(false);
      }
    };

    getReviewDetail();
  }, [sellerId, isAuthenticated, router, setLoading]);

  const productsellerInfo = rating?.seller_info || {};
  const ratingData = rating?.rating || {};
  const reviews = ratingData?.rating_review || [];
  const ratingCounts = ratingData.rating_count || {};

  return (
    <div className="commonPadding bg-darkGrey pt-[40px] mb-[-18px]">
      <div className="grid grid-cols-12 gap-4 pb-2 mt-5">
        <div className="col-span-12 md:col-span-4 ">
          <div className="p-5 rounded-[15px] bg-white">
            <div className="border-b border-[#e8e8e8] pb-5 mb-5">
              <div className="flex items-center mt-[8px]">
                <Image
                  src={productsellerInfo?.avatar || images?.profile}
                  alt="user"
                  className="w-[45px] h-[45px] object-cover rounded-[50%]"
                  width={45}
                  height={45}
                />
                <div className="ml-2">
                  <h3 className="flex gap-1 text-[16px] font-semibold text-blackTxt mb-1">
                    {" "}
                    {productsellerInfo.full_name}
                    {parseInt(productsellerInfo.is_verified) === 1 && (
                      <Image
                        src={images.verify}
                        alt="Verified"
                        className="!w-[22px] !h-[22px]"
                      />
                    )}
                  </h3>
                  {parseInt(productsellerInfo.is_email_show) === 1 && (
                    <h3 className="text-[16px] font-semibold text-blackTxt mb-1">
                      {productsellerInfo.email}
                    </h3>
                  )}
                  {parseInt(productsellerInfo.is_phone_show) === 1 && (
                    <h3 className="text-[16px] font-semibold text-blackTxt mb-1">
                      {" "}
                      {`${productsellerInfo.phone_dial_code}-${productsellerInfo.mobile_number}`}
                    </h3>
                  )}
                </div>
              </div>
              <h1 className="text-xl font-semibold text-purpleShade mt-1">
                {productsellerInfo.business_name}
              </h1>
            </div>
            <div>
              <h4 className="text-[18px] font-semibold text-lightBlack mb-5">
                {t("OVERALL_RATING")}
              </h4>
              <div>
                <h1 className="font-bold text-blackTxt text-[35px] mb-1">
                  {" "}
                  {ratingCounts.average_rating || "0"}
                </h1>
                <div className="flex">
                  {[...Array(5)]?.map((_, index) => {
                    const averageRating = parseFloat(
                      ratingCounts.average_rating || 0
                    );
                    return (
                      <React.Fragment key={index}>
                        {index + 1 <= Math.floor(averageRating) ? (
                          <icons.FaStar fill="#ecb715" />
                        ) : index < averageRating ? (
                          <icons.FaStarHalfAlt fill="#ecb715" />
                        ) : (
                          <icons.FaRegStar fill="#ecb715" />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
                <p className="text-[14px] font-normal text-lightBlack pt-1">
                  {" "}
                  {ratingCounts.total_review} {t("RATING_AND")}{" "}
                  {ratingCounts.total_rating} {t("REVIEW")}.
                </p>
              </div>
            </div>
            <div className="pt-[30px]">
              {Object.entries(ratingCounts)
                .filter(([key]) => key.includes("_star")) // Include only rating keys like "one_star", "two_star", etc.
                .map(([key, count]) => {
                  // Map star string to number
                  const starMapping = {
                    one: 1,
                    two: 2,
                    three: 3,
                    four: 4,
                    five: 5,
                  };
                  const star = starMapping[key.split("_")[0]] || 0; // Convert to number
                  const percentage =
                    ratingCounts.total_rating > 0
                      ? `${((count / ratingCounts.total_rating) * 100).toFixed(
                          1
                        )}%`
                      : "0%";

                  return { star, count, percentage };
                })
                .sort((a, b) => b.star - a.star) // Sort by star number descending
                .map(({ star, count, percentage }) => (
                  <div className="flex items-center mb-2" key={star}>
                    <span className="text-[16px] text-[#ababab]">{star}</span>
                    <icons.IoIosStar
                      fill="#ababab"
                      className="text-base ml-1"
                    />
                    <div className="flex-1 h-[12px] bg-[#e9ecef] rounded-[.25em] mx-3">
                      <div
                        className="h-full bg-[#868686] rounded-[.25em]"
                        style={{ width: percentage }}
                      ></div>
                    </div>
                    <span className="text-[14px] w-[65px] text-blackTxt">
                      {count}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
        {/* Right Panel */}
        <div className="col-span-12 md:col-span-8 px-[15px]">
          <div className="h-full">
            <h1 className="text-xl font-semibold text-blackTxt mb-[15px]">
              {t("REVIEW")} ({reviews?.length || 0})
            </h1>
            {reviews?.length > 0 ? (
              reviews?.map((review, index) => (
                <div
                  className="px-5 py-3 bg-white rounded-[5px] border border-[#e8e8e8] mb-3"
                  key={index}
                >
                  <div className="flex items-center mt-[15px]">
                    <Image
                      src={review?.buyer_image || images?.profile}
                      alt="Reviewer"
                      className="w-[40px] h-[40px] object-cover rounded-[50%] mr-1"
                      width={40}
                      height={40}
                    />
                    <div className="w-full">
                      <div className="flex justify-between items-center w-full">
                        <h3 className="text-[15px] font-semibold text-blackTxt">
                          {review.full_name}
                        </h3>
                        <span className="text-[13px] text-slateGray">
                          {review.review_date}
                        </span>
                      </div>
                      <span className="flex text-[14px]">
                        {[...Array(5)].map((_, index) => {
                          const userRating = parseFloat(review.rating || 0);
                          return (
                            <React.Fragment key={index}>
                              {index + 1 <= Math.floor(userRating) ? (
                                <icons.FaStar fill="#ecb715" />
                              ) : index < userRating ? (
                                <icons.FaStarHalfAlt fill="#ecb715" />
                              ) : (
                                <icons.FaRegStar fill="#e0e0e0" />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </span>
                    </div>
                  </div>
                  <p className="text-[14px] font-normal text-lightBlack break-words mt-1">
                    {review.review}
                  </p>
                </div>
              ))
            ) : (
              <div className="flex justify-center items-center h-full">
                <p className="text-[20px] text-grish font-semibold  my-[70px]">
                  {t("NO_REVIEW")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
