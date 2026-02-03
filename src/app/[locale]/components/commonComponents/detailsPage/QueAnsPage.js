"use client";

import React, { useState, useCallback, memo } from "react";
import { icons } from "../Icons";
import moment from "moment";
import { getCookie } from "cookies-next";
import { useLoader } from "@/app/contexts/LoaderContext";
import ProductSlider from "../ProductSlider";
import { addProductWishlist, postQueAns } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { COUNT_STATUS, ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { updateWishlistCount } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";

const QueAnsPage = ({ t, productData, productID, fetchDetail }) => {
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm();

  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();
  const [products, setProducts] = useState([]);
  const router = useRouter();
  const dispatch = useDispatch();

  const [question, setQuestion] = useState("");
  const [visibleQuestions, setVisibleQuestions] = useState(4);

  // Handle submitting a question
  const handleQue = useCallback(
    async (data) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }

      const postData = new FormData();
      postData.append("product_id", productID);
      postData.append("description", data.question);

      try {
        setLoading(true);
        const response = await postQueAns(postData);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          Toster(response?.message, "success");
          setQuestion("");
          setValue("question", "");
          if (productID) {
            fetchDetail();
          }
        }
        setLoading(false);
      } catch (error) {
        console.error("Error submitting question:", error);
        setLoading(false);
      }
    },
    [isAuthenticated, productID, router, fetchDetail, setLoading, setValue]
  );

  // Load more questions
  const handleLoadMore = useCallback(() => {
    setVisibleQuestions((prev) => prev + 4);
  }, []);

  // Add product to wishlist
  const handleAddToWishlist = useCallback(
    async (productID) => {
      if (!isAuthenticated) {
        router.push(ROUTES.LOGIN);
        return;
      }

      const formData = new FormData();
      formData.append("product_id", productID);
      try {
        setLoading(true);
        const response = await addProductWishlist(formData, isAuthenticated);
        if (response.status_code === STATUS_CODES.SUCCESS) {
          const updatedProducts = products?.map((product) => {
            if (product?.productID === productID) {
              return {
                ...product,
                is_wishlist:
                  parseInt(product.is_wishlist) === COUNT_STATUS.ZERO
                    ? COUNT_STATUS.ONE
                    : COUNT_STATUS.ZERO,
              };
            }
            return product;
          });
          setProducts(updatedProducts);
          dispatch(updateWishlistCount());
        }
        setLoading(false);
      } catch (error) {
        console.error("Error updating wishlist:", error);
        setLoading(false);
      }
    },
    [products, isAuthenticated, router, setLoading, dispatch]
  );

  return (
    <>
      {/* Question & Answer Section */}
      <div className="pt-1 mt-6">
        <h1 className="text-[20px] font-normal text-zblackShade mb-2">
          {t("QUE_ANS")}
        </h1>
        <div
          className="p-5 bg-white rounded-[15px] break-words"
          style={{ boxShadow: "0 0 10px rgb(0 0 0 / 15%)" }}
        >
          <form onSubmit={handleSubmit(handleQue)}>
            <div className="flex items-start  mb-3 gap-1 sm:gap-3">
              <div className="w-auto flex items-center mt-[6px]">
                <div className="w-10 h-10 bg-litghtViolet rounded-full flex items-center justify-center text-darkBlue text-[22px] mr-2">
                  <icons.FaUser />
                </div>
              </div>

              <div className="sm:w-[50%] w-full">
                <input
                  type="text"
                  {...register("question", {
                    required: t("ENTER_QUESTION"),
                  })}
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    setValue("question", e.target.value);
                    clearErrors("question");
                  }}
                  placeholder={t("ASK_QUE_PLACEHOLDER")}
                  className="h-[50px] rounded-[25px] px-3 py-2 w-full font-normal text-sm leading-[1.5] text-blackTxt border border-[#ced4da] focus:outline-none"
                />
                {errors.question && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.question.message}
                  </p>
                )}
              </div>

              <div className="w-full sm:w-auto flex justify-end sm:justify-start mt-1">
                <button className="px-4 py-3 bg-pink text-white rounded-[25px] text-[12px] sm:text-[15px] font-medium hover:opacity-90">
                  {t("ASK_QUE")}
                </button>
              </div>
            </div>
          </form>

          {/* Render question list */}
          {productData?.question?.length > 0 && (
            <>
              <div className="border border-[#ebebeb] rounded-[15px] my-5 bg-[#f8f8fa7a] overflow-hidden sm:p-5 p-2">
                <div className="p-[5px] pt-[2px]">
                  {productData?.question
                    ?.slice(0, visibleQuestions)
                    .map((item, index) => (
                      <div
                        key={item.questionanswerID}
                        className={`flex justify-between items-center py-[8px] ${
                          index !== productData.length - 1
                            ? "border-b border-greyShade"
                            : ""
                        }`}
                      >
                        <div className="mb-4 flex flex-col sm:flex-row justify-between w-full">
                          <div className="flex flex-col">
                            <div className="flex">
                              <span className="text-[15px] font-semibold text-grey pr-0 sm:pr-2 min-w-[60px] sm:min-w-[90px]">
                                {t("QUESTION")} :
                              </span>
                              <h4 className="text-[16px] font-semibold text-lightBlack pl-[10px]">
                                {item.description}
                              </h4>
                            </div>
                            {item?.answer && (
                              <div className="flex mt-3">
                                <span className="text-[15px] font-semibold text-grey pr-0 sm:pr-2 min-w-[60px] sm:min-w-[90px]">
                                  {t("ANSWER")} :
                                </span>
                                <h4 className="text-[16px] font-semibold text-lightBlack pl-[10px]">
                                  {item?.answer?.description}
                                </h4>
                              </div>
                            )}
                          </div>

                          <div className="text-[15px] font-semibold text-darkBlue min-w-[90px] flex justify-end">
                            {moment(item.update_at).format("DD MMM YYYY")}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Conditionally render "LOADMORE_QUE" button  */}
              {productData?.question?.length > visibleQuestions && (
                <button
                  className="text-darkBlue text-[16px] font-medium border-dashed border border-darkBlue rounded-lg bg-dashedBg px-[15px] py-[5px]"
                  onClick={handleLoadMore}
                >
                  {t("LOADMORE_QUE")} (
                  {productData?.question?.length - visibleQuestions})
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Similar Products Section  */}
      <div className="pt-10">
        {productData?.similar_products &&
          productData.similar_products.length > 0 && (
            <>
              <h1 className="text-[22px] font-medium text-darkpink mb-5 relative">
                {t("SIMILAR_PRODUCT")}
                <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkBlue rounded-[10px]"></span>
              </h1>
              <ProductSlider
                products={productData.similar_products}
                t={t}
                handleAddToWishlist={handleAddToWishlist}
              />
            </>
          )}
      </div>

      {/* same_seller_product Products Section  */}
      <div className="pt-10">
        {productData?.same_seller_product &&
          productData.same_seller_product.length > 0 && (
            <>
              <h1 className="text-[22px] font-medium text-darkpink mb-5 relative">
                {t("SAME_STORE_PRODUCT")}
                <span className="absolute left-4 transform -translate-x-1/2 bottom-[-11px] w-[30px] h-[4px] bg-darkBlue rounded-[10px]"></span>
              </h1>
              <ProductSlider
                products={productData.same_seller_product}
                t={t}
                handleAddToWishlist={handleAddToWishlist}
              />
            </>
          )}
      </div>
    </>
  );
};

export default memo(QueAnsPage);
