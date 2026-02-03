"use client";

import React, { useCallback, useRef, useState } from "react";
import { memo } from "react";
import { icons } from "../Icons";
import Image from "next/image";
import { images } from "../Images";
import {
  addProductWishlist,
  productWishlistCount,
} from "@/app/services/APIClient";
import { CATEGORY_TYPE, ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { getCookie } from "cookies-next";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useDispatch } from "react-redux";
import { setWishCount } from "@/app/redux/slices/authSlice";
import LightGallery from "lightgallery/react";
import lgZoom from "lightgallery/plugins/zoom";
import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";

function ProductImages({
  t,
  productData,
  setProductData,
  showWishList,
  showNew,
}) {
  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();
  const router = useRouter();
  const dispatch = useDispatch();
  const mainSliderRef = useRef(null);
  const thumbnailSliderRef = useRef(null);

  const NextArrow = ({ onClick, currentSlide, slideCount }) => {
    if (currentSlide === slideCount - 1) return null;
    return (
      <icons.FaArrowAltCircleRight
        onClick={onClick}
        size={40}
        fill="#855593"
        className="slick-next bg-white rounded-[50%]"
      />
    );
  };

  const PrevArrow = ({ onClick, currentSlide }) => {
    if (currentSlide === 0) return null;
    return (
      <icons.FaArrowAltCircleLeft
        onClick={onClick}
        size={40}
        fill="#855593"
        className="slick-prev bg-white rounded-[50%]"
      />
    );
  };

  // Main Image Slider settings
  const mainImageSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    draggable: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    arrows: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const thumbnailSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    draggable: false,
    swipe: false,
    initialSlide: 0,
    centerMode: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 639,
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
    ],
  };

  // Handle thumbnail click to update main image slider
  const handleThumbnailClick = (index) => {
    mainSliderRef?.current?.slickGoTo(index);
  };

  // function for updated wishlist count
  const getProductWishCount = useCallback(async () => {
    try {
      const response = await productWishlistCount();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(setWishCount(response?.data?.count));
      }
    } catch (error) {
      console.error("Failed to fetch wishlist count:", error);
    }
  }, [dispatch]);

  // function for add product to wishlist
  const handleAddToWishlist = async (productID) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_id", productID);
    try {
      setLoading(true);
      const response = await addProductWishlist(formData, isAuthenticated);
      if (response.status_code == STATUS_CODES.SUCCESS) {
        setProductData((prevProductData) => ({
          ...prevProductData,
          is_wishlist: prevProductData?.is_wishlist === "0" ? "1" : "0",
        }));

        await getProductWishCount();
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
    } finally {
      setLoading(false);
    }
  };

  const image = productData?.gallery_images?.[0];

  if (!image) return null;

  const imageUrl = `${image.gallery_image_url}${image.gallery_image}`;
  const images = productData?.gallery_images || [];

  return (
    <div className="col-span-12 sm:col-span-4">
      <div className="lg:h-[640px] md:h-auto">
        <div className="relative lg:h-[70%] md:h-[75%] rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group">
          {showNew && productData?.category_type != CATEGORY_TYPE.FOOD && (
            <div
              className={`absolute top-[2.5%] left-[6%] z-10 w-[55px] h-[55px] text-white text-[15px] font-medium text-center rounded-full border border-white flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                parseInt(productData?.condition_id) == 2
                  ? "bg-purple"
                  : "bg-navy"
              }`}
            >
              {parseInt(productData?.condition_id) == 2 ? t("USED") : t("NEW")}
            </div>
          )}

          {showWishList && (
            <div className="absolute top-[2%] right-1 px-3 py-1 z-10">
              {parseInt(productData?.is_wishlist) === 1 ? (
                <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                  <icons.IoMdHeart
                    size={24}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToWishlist(productData?.productID);
                    }}
                    className="animate-blink text-[24px] m-[1px]"
                    style={{ color: "#6265ac" }}
                  />
                </div>
              ) : (
                <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                  <icons.IoMdHeartEmpty
                    size={24}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToWishlist(productData?.productID);
                    }}
                    className="text-[24px] m-[1px]"
                  />
                </div>
              )}
            </div>
          )}

          <div className="relative !h-[100%]">
            {/* Main Image Slider */}
            {productData?.gallery_images &&
            productData?.gallery_images?.length > 1 ? (
              <div className="relative w-full h-full">
                <LightGallery
                  plugins={[lgZoom]}
                  download={false}
                  speed={500}
                  selector=".lg-item"
                >
                  <Slider
                    {...mainImageSliderSettings}
                    className="custom-slider w-full !h-full"
                  >
                    {images?.map((item, index) => {
                      const imageUrl = `${item.gallery_image_url}${item.gallery_image}`;
                      const key =
                        item.productAttachmentID ||
                        item.temp_id ||
                        `${item.product_id}-${item.gallery_image}-${index}`;

                      return (
                        <div
                          key={key}
                          className="relative w-full h-full lg:max-w-[425px] lg:max-h-[531.25px]"
                        >
                          <a
                            href={imageUrl}
                            className={`lg-item block w-full h-full`}
                            onClick={(e) => e.stopPropagation()} // Prevent slick from sliding
                          >
                            <Image
                              src={imageUrl}
                              alt=""
                              width={800}
                              height={600}
                              className="rounded-[15px] w-full object-cover "
                              unoptimized
                            />
                          </a>
                        </div>
                      );
                    })}
                  </Slider>
                </LightGallery>
              </div>
            ) : (
              <LightGallery speed={500} plugins={[lgZoom]} download={false}>
                <a href={imageUrl}>
                  <div className="h-full cursor-pointer w-full lg:max-w-[425px] lg:max-h-[531.25px]">
                    <Image
                      src={imageUrl}
                      alt=""
                      layout="intrinsic"
                      height={200}
                      width={200}
                      className="rounded-[15px] w-full object-cover"
                    />
                  </div>
                </a>
              </LightGallery>
            )}
          </div>
          <div className="absolute bottom-[2%] right-1 px-3 py-1 z-10">
            {parseInt(productData?.delivery_in) == 1 && (
              <Image
                src={images?.fastDelivery}
                alt="Fast Delivery"
                className="p-[6px] z-10 object-cover text-darkBlue text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
              />
            )}
          </div>
        </div>

        {/* Display the thumbnails */}
        <div className="flex mt-[10px]">
          {productData?.gallery_images &&
          productData?.gallery_images?.length > 3 ? (
            <Slider
              {...thumbnailSliderSettings}
              className="custom-sliderthumbnails w-full gap-1"
              ref={thumbnailSliderRef}
            >
              {productData?.gallery_images?.map((image, index) => (
                <div
                  key={
                    image.productAttachmentID ||
                    image.temp_id ||
                    `${image.product_id}-${image.gallery_image}-${index}`
                  }
                  className="relative rounded-[10px] min-h-[125px] h-auto !w-[107px] border border-[#dddddd]"
                  onClick={() => handleThumbnailClick(index)}
                >
                  <Image
                    src={`${image.gallery_image_url}${image.gallery_image}`}
                    alt=""
                    height={100}
                    width={100}
                    className="bg-cover w-[107px] rounded-[10px] object-cover"
                  />
                </div>
              ))}
            </Slider>
          ) : (
            // Display thumbnails statically without centering
            <div className="flex gap-[7px]">
              {productData?.gallery_images &&
                productData?.gallery_images?.map((image, index) => (
                  <div
                    key={
                      image.productAttachmentID ||
                      image.temp_id ||
                      `${image.product_id}-${image.gallery_image}-${index}`
                    }
                    className="relative rounded-[10px] h-auto w-[100px] border border-[#dddddd]"
                    onClick={() => handleThumbnailClick(index)}
                  >
                    <Image
                      src={`${image.gallery_image_url}${image.gallery_image}`}
                      alt={`thumbnail-${index}`}
                      height={100}
                      width={100}
                      className="bg-cover w-[100px] rounded-[10px] object-cover"
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(ProductImages);
