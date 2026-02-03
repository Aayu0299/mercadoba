import { useTranslations } from "next-intl";
import React, { useState } from "react";
import VariantModal from "./VariantModal";
import Image from "next/image";
import { icons } from "../../../commonComponents/Icons";
import Toster from "@/app/utils/Toaster";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function VariantInfo({
  activeStep,
  setActiveStep,
  steps,
  setSteps,
  varients,
  variantData,
  setVariantData,
  adminCommission,
  categoryData,
  formData,
  isMakeOffer,
  selectedVariant,
  setSelectedVariant,
}) {
  const t = useTranslations();

  const [isShowModal, setIsShowModal] = useState({
    show: false,
    isEdit: false,
    variant: {},
  });

  const [showError, setShowError] = useState("");

  const generateUniqueId = () =>
    `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const [currentVariant, setCurrentVariant] = useState({
    id: generateUniqueId(),
    price: "",
    sellingPrice: {
      price: "0",
      percentage: "0",
    },
    offerPrice: "",
    offersellingPrice: {
      price: "0",
      percentage: "0",
    },
    sku: "",
    quantity: "",
    weight: "",
    type: [],
    images: [],
  });

  const slidesToShow = 6;
  const showArrows = varients?.images?.length > slidesToShow;

  const NextArrow = ({ onClick, currentSlide, slideCount }) => {
    if (currentSlide === slideCount - slidesToShow) return null; // adjust for slidesToShow
    if (slideCount <= slidesToShow) return null; // don't show if not needed

    return (
      <icons.FaArrowAltCircleRight
        onClick={onClick}
        size={40}
        fill="#855593"
        className="slick-next bg-white rounded-full cursor-pointer"
      />
    );
  };

  const PrevArrow = ({ onClick, currentSlide, slideCount }) => {
    if (currentSlide === 0) return null;
    if (slideCount <= slidesToShow) return null; // don't show if not needed

    return (
      <icons.FaArrowAltCircleLeft
        onClick={onClick}
        size={40}
        fill="#855593"
        className="slick-prev bg-white rounded-full cursor-pointer"
      />
    );
  };

  // Slider settings
  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    swipe: false,
    draggable: false,
    touchMove: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 639,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 460,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 400,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const handlePrevious = () => {
    const index = steps.findIndex((x) => x.key === activeStep.key);
    if (index === 0) return;

    setSteps((prevStep) =>
      prevStep?.map((x) => {
        if (x.key === activeStep.key) x.isDone = false;
        return x;
      })
    );
    setActiveStep(steps[index - 1]);
  };

  const handleAddMore = () => {
    setIsShowModal({ show: true });
  };

  const handleEditVariant = (variant) => {
    setIsShowModal({ show: true, isEdit: true, variant });
  };

  const handleDeleteVariant = (id) => {
    setVariantData((pre) => pre.filter((val) => val.id !== id));
  };

  const handleNext = () => {
    let result = true;

    if (isMakeOffer && variantData?.length > 0) {
      result = !variantData.some((item) => item?.offerPrice === "0.00");
    }

    if (result == false) {
      Toster(t("SELECT_OFFER_PRICE"), "error");
      return;
    }

    if (variantData?.length == 0) {
      setShowError(t("PLEASE_SELECT_VARIANT"));
      return;
    }

    const index = steps.findIndex((x) => x.key === activeStep.key);
    setSteps((prevStep) =>
      prevStep?.map((x) => {
        if (x.key === activeStep.key) x.isDone = true;
        return x;
      })
    );
    setActiveStep(steps[index + 1]);
  };

  return (
    <div>
      <div className="flex justify-between items-center mt-4">
        <div className="text-blackTxt text-[18px] font-semibold">
          {t("ADD_VARIANT_AND_PRICE")}
        </div>
        <div>
          <button
            className="bg-[#ffe5ee] text-darkpink text-[15px] font-semibold py-2 px-4 rounded-lg "
            type="button"
            onClick={() => handleAddMore()}
          >
            {t("ADD_MORE")}
          </button>
        </div>
      </div>

      {variantData.length == 0 && showError && (
        <div className="mt-4 text-[red] text-center">{showError}</div>
      )}

      {variantData.length == 0 && (
        <div className="mt-4">{t("NO_VARIANTS_ADDED_YET")}</div>
      )}
      {variantData?.length !== 0 &&
        variantData?.map((variant, ind) => {
          return (
            <div
              className="mt-4 p-4 rounded-lg border-2 border-greyLightShade"
              key={ind}
            >
              <div
                className="flex gap-2 overflow-auto whitespace-nowrap pb-4"
                key={ind}
              >
                {variant?.type?.map((val, ind) => {
                  return (
                    <div
                      className="px-3 py-1 rounded-lg border border-[#e5e5e5] text-blackTxt text-[15px] font-semibold bg-[#e5e5f196] capitalize"
                      key={ind}
                    >
                      {val.value}
                    </div>
                  );
                })}
                <div className="px-3 py-1 rounded-lg border border-[#e5e5e5] text-blackTxt text-[15px] font-semibold bg-[#e5e5f196]">
                  {t("QUANTITY")} {variant.quantity}
                </div>
                {variant.weight && (
                  <div className="px-3 py-1 rounded-lg border border-[#e5e5e5] text-blackTxt text-[15px] font-semibold bg-[#e5e5f196]">
                    {t("PRODUCT_WEIGHT_TEXT")} : {variant.weight}
                  </div>
                )}
              </div>
              <div className="my-3">
                {t("SKU")} : {variant.sku}
              </div>
              <hr />

              <div className="flex justify-between items-center my-4">
                <div className="flex flex-col gap-1">
                  <div>
                    <span className="text-lightBlack text-[14px] font-normal">
                      {t("SELLING_PRICE")} :{" "}
                    </span>
                    <span className="text-darkBlue text-[14px] font-semibold">
                      ${variant.sellingPrice.price}
                    </span>
                  </div>
                  {isMakeOffer && (
                    <>
                      <div>
                        <span className="text-lightBlack text-[14px] font-normal">
                          {t("OFFER_PRICE")} :{" "}
                        </span>
                        <span className="text-darkBlue text-[14px] font-semibold">
                          ${variant.offerPrice}
                        </span>
                      </div>
                      <div>
                        <span className="text-lightBlack text-[14px] font-normal">
                          {t("OFFER_SELLING_PRICE")} :{" "}
                        </span>
                        <span className="text-darkBlue text-[14px] font-semibold">
                          ${variant?.offersellingPrice?.price}{" "}
                          <span className="text-[14px] text-lightBlack font-normal">
                            ({variant.offersellingPrice.percentage}%)
                          </span>
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-2">
                  <div
                    className="w-[36px] h-[36px] cursor-pointer text-[#0153b4] bg-greyLightShade rounded-full flex items-center justify-center"
                    onClick={() => handleEditVariant(variant)}
                  >
                    <icons.FaEdit className="text-[18px] text-darkBlackShade smallmobile:text-[14px]" />
                  </div>
                  <div
                    className="w-[36px] h-[36px] cursor-pointer text-[#0153b4] bg-greyLightShade rounded-full flex items-center justify-center"
                    onClick={() => handleDeleteVariant(variant.id)}
                  >
                    <icons.FaRegTrashCan className="text-[18px] text-darkpink smallmobile:text-[14px]" />
                  </div>
                </div>
              </div>
              <div className="relative w-full px-10">
                {" "}
                {/* Container for arrows */}
                <Slider {...settings} className="flex  w-full">
                  {variant.images.map((img, index) => (
                    <div
                      key={index}
                      className="px-2" // Gap between slides
                    >
                      <div className="flex flex-col min-h-[125px] w-full !max-w-[107px] items-center rounded-lg border border-gray-300 h-28 mobile:h-20 overflow-hidden">
                        <Image
                          src={`${img.gallery_image_url}${img.gallery_image}`}
                          alt=""
                          className="w-full h-full object-cover"
                          width={1000}
                          height={1000}
                        />
                      </div>
                    </div>
                  ))}
                </Slider>
              </div>
            </div>
          );
        })}

      <div className="border-b-[1px] mt-12"></div>
      <div className="flex justify-end gap-4 mt-4">
        <div className="flex justify-end gap-4">
          <div>
            <button
              className="bg-greyBackGround text-white text-[15px] font-medium py-3 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
              onClick={() => handlePrevious()}
            >
              {t("PREVIOUS")}
            </button>
          </div>
          <div>
            <button
              type="submit"
              onClick={() => handleNext()}
              className="bg-darkBlue text-white text-[15px] font-normal py-3 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
            >
              {t("NEXT")}
            </button>
          </div>
        </div>
      </div>

      <VariantModal
        isShowModal={isShowModal}
        setIsShowModal={setIsShowModal}
        currentVariant={currentVariant}
        setCurrentVariant={setCurrentVariant}
        setVariantData={setVariantData}
        adminCommission={adminCommission}
        categoryData={categoryData}
        formData={formData}
        isMakeOffer={isMakeOffer}
        varients={varients}
        selectedVariant={selectedVariant}
        setSelectedVariant={setSelectedVariant}
      />
    </div>
  );
}
