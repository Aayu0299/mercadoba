import React, { memo, useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { useTranslations } from "next-intl";
import { addProductCart, removeProductCart } from "@/app/services/APIClient";
import { getCookie } from "cookies-next";
import { CATEGORY_TYPE, PRODUCT_VIEW_ALL, ROUTES } from "@/app/utils/Constant";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useRouter } from "@/i18n/routing";
import { updateCartCount } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { icons } from "../../commonComponents/Icons";

function VisitFeaturedProduct({
  title,
  heading,
  featuredProductList,
  showViewAllButton,
  handleViewFeaturedClick,
}) {
  const slidesToShow = PRODUCT_VIEW_ALL.SLIDE_TO_SHOW;
  const isAuthenticated = getCookie("isAuthenticated");
  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();
  const [categorySlideIndex, setCategorySlideIndex] = useState(0);
  const { setLoading } = useLoader();
  const [cartStatus, setCartStatus] = useState({});

  // handle category left and right scroller
  const handleCategoryBeforeChange = (oldIndex, newIndex) => {
    setCategorySlideIndex(newIndex);
  };

  // Custom Arrow for Featured item
  const FeaturedProductCategory = ({ onClick, direction, disabled }) => (
    <div
      onClick={disabled ? null : onClick}
      className={`custom-arrow ${direction === "left" ? "left-0" : "right-0"}
        block ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      style={{
        height: "40px",
        width: "40px",
        position: "absolute",
        top: "50%",
        background: "rgb(255, 255, 255)",
        color: "#c53163",
        fontSize: "26px",
        padding: 0,
        margin: -15,
        textAlign: "center",
        transform: "translateY(-50%)",
        borderRadius: "50%",
        boxShadow: "0 3px 10px rgb(147, 147, 147)",
        cursor: disabled ? "not-allowed" : "pointer",
        zIndex: 10,
      }}
    >
      <span>{direction === "left" ? "‹" : "›"}</span>
    </div>
  );

  // FeaturedProductSlider settings
  const FeaturedProductSlider = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    arrows: true,
    draggable: true,
    beforeChange: handleCategoryBeforeChange,
    nextArrow: (
      <FeaturedProductCategory
        direction="right"
        disabled={
          categorySlideIndex >= featuredProductList?.length - slidesToShow
        }
      />
    ),
    prevArrow: (
      <FeaturedProductCategory
        direction="left"
        disabled={categorySlideIndex === 0}
      />
    ),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          nextArrow: (
            <FeaturedProductCategory
              direction="right"
              disabled={categorySlideIndex >= featuredProductList?.length - 4}
            />
          ),
          prevArrow: (
            <FeaturedProductCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          nextArrow: (
            <FeaturedProductCategory
              direction="right"
              disabled={categorySlideIndex >= featuredProductList?.length - 3}
            />
          ),
          prevArrow: (
            <FeaturedProductCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },

      {
        breakpoint: 620,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          nextArrow: (
            <FeaturedProductCategory
              direction="right"
              disabled={categorySlideIndex >= featuredProductList?.length - 2}
            />
          ),
          prevArrow: (
            <FeaturedProductCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },

      {
        breakpoint: 420,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          nextArrow: (
            <FeaturedProductCategory
              direction="right"
              disabled={categorySlideIndex >= featuredProductList?.length - 1}
            />
          ),
          prevArrow: (
            <FeaturedProductCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          nextArrow: (
            <FeaturedProductCategory
              direction="right"
              disabled={categorySlideIndex >= featuredProductList?.length - 2}
            />
          ),
          prevArrow: (
            <FeaturedProductCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
    ],
  };

  useEffect(() => {
    const initialStatus = {};
    featuredProductList?.forEach((product) => {
      initialStatus[product.productID] = {
        is_cart: product.is_cart === "1",
        cartID: product.cartItemID || null,
      };
    });
    setCartStatus(initialStatus);
  }, [featuredProductList]);

  // function for add product to cart
  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_varint_id", product.productVariantID || "");
    formData.append("product_quantity", product.in_stock || "0");
    formData.append("user_province", "0");
    try {
      setLoading(true);
      const response = await addProductCart(formData, isAuthenticated);
      if (
        response?.status_code === STATUS_CODES.SUCCESS &&
        response?.data?.cartID
      ) {
        setCartStatus((prev) => ({
          ...prev,
          [product.productID]: {
            is_cart: true,
            cartID: response?.data?.cartID,
          },
        }));
        dispatch(updateCartCount());
      } else {
        console.error("Failed to add to cart:", response?.message);
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a product from the cart
  const handleRemoveFromCart = async (product) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const cartID = cartStatus[product.productID]?.cartID;
    if (!cartID) {
      console.error("No cartID found to remove the product");
      return;
    }
    try {
      setLoading(true);
      const response = await removeProductCart(cartID);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setCartStatus((prev) => ({
          ...prev,
          [product.productID]: {
            is_cart: false,
            cartID: null,
          },
        }));
        dispatch(updateCartCount());
      } else {
        console.error("Failed to remove from cart:", response?.message);
      }
    } catch (error) {
      console.error(
        "Error removing from cart:",
        error.response || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // function for redirect to product detail page
  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  return (
    <>
      <div className="mt-[20px]">
        {title && (
          <div className="flex flex-col items-center text-center">
            <div className="text-[18px] md:text-[22px] text-darkpink font-semibold mb-[3px] md:mb-[5px]">
              <h1>{heading}</h1>
            </div>
            {title && (
              <span className="w-[20px] md:w-[30px] h-[3px] md:h-[4px] bg-darkBlue rounded-[10px]"></span>
            )}
            <h3 className="text-[24px] md:text-[32px] font-semibold text-zblackShade capitalize mt-2 md:mt-0">
              {title}
            </h3>
            {showViewAllButton &&
              featuredProductList?.length >= slidesToShow && (
                <button
                  onClick={handleViewFeaturedClick}
                  className="mt-2 text-white bg-darkBlue text-[15px] py-2 px-4 rounded-full font-medium transition-transform duration-500 transform hover:scale-x-95 cursor-pointer"
                  style={{ fontWeight: 500 }}
                >
                  {t("VIEW_ALL")}
                </button>
              )}
          </div>
        )}

        {featuredProductList?.length > 4 ? (
          <div className="mt-[25px]">
            <Slider
              {...FeaturedProductSlider}
              className="custom-sliderFeatured"
            >
              {featuredProductList?.map((item, index) => (
                <div
                  key={index}
                  onClick={() => navigateToProductDetail(item)}
                  className="relative cursor-pointer rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group mr-[20px]  h-auto"
                >
                  <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
                    {item?.category_type != CATEGORY_TYPE.FOOD && (
                      <div
                        className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                          parseInt(item?.condition_id) === 2
                            ? "bg-purple"
                            : "bg-navy"
                        }`}
                      >
                        {parseInt(item?.condition_id) === 2
                          ? t("USED")
                          : t("NEW")}
                      </div>
                    )}
                    {parseFloat(item?.product_rating) !== 0.0 && (
                      <div className="absolute top-4 right-4 z-10 bg-[#ffbe01] text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex flex-col items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)]">
                        <icons.IoMdStar
                          size={16}
                          className="text-white mb-[2px]"
                        />
                        <span className="text-[12px] font-semibold text-white">
                          {parseFloat(item?.product_rating).toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-[10px]">
                    <div className="relative group">
                      <div className="overflow-hidden rounded-[15px]">
                        <Image
                          src={`${item?.feature_image_url}${item?.feature_image}`}
                          alt={item?.name}
                          width={244}
                          height={304}
                          layout="responsive"
                          loading="lazy"
                          className="rounded-[15px] h-full w-full transition-transform duration-500 ease-in-out group-hover:scale-110"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
                      {parseInt(item?.is_no_variants) === 1 ? (
                        <div className="h-[42px] flex items-center">
                          <Image
                            src={
                              cartStatus[item?.productID]?.is_cart || ""
                                ? images?.AddCart
                                : images?.Cart
                            }
                            alt={"product"}
                            className="mt-[-25px] h-[42px] z-10 w-[42px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                            width={30}
                            height={30}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (cartStatus[item?.productID]?.is_cart) {
                                handleRemoveFromCart(item);
                              } else {
                                handleAddToCart(item);
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex justify-between items-center mt-[20px] mb-3 sm:mb-5 px-[10px] sm:px-[15px]"></div>
                      )}
                      {parseInt(item?.delivery_in) === 1 && (
                        <Image
                          src={images?.fastDelivery}
                          alt="Fast Delivery"
                          className="mt-[-25px] p-[6px] z-10 text-darkBlue text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                        />
                      )}
                    </div>

                    <h3 className="px-[15px] cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                      {item?.name}
                    </h3>

                    <div
                      className="px-[15px] flex items-center justify-between sm:truncate"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <span className="text-[18px] font-bold text-darkBlue">
                        {item?.offer_selling_price &&
                        parseInt(item?.offer_selling_price) !== 0 &&
                        parseFloat(item?.discount_percent) > 0 &&
                        parseInt(item?.offer_start_end) === 1 ? (
                          <>
                            {`${item?.currency_symbol}${item?.offer_selling_price}`}
                            <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                              {`${item?.currency_symbol}${item?.selling_price}`}
                            </span>
                          </>
                        ) : parseInt(item?.offer_selling_price) == 0 &&
                          parseFloat(item?.discount_percent) > 0 &&
                          parseInt(item?.offer_start_end) === 1 ? (
                          <>
                            {`${item?.currency_symbol}${item?.offer_price}`}
                            <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                              {`${item?.currency_symbol}${item?.selling_price}`}
                            </span>
                          </>
                        ) : (
                          `${item?.currency_symbol}${item?.selling_price}`
                        )}
                      </span>
                      {item.discount_percent > 0 && (
                        <span
                          className="ml-2 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          {`${t("SAVE")} ${parseFloat(
                            item?.discount_percent
                          ).toFixed(0)}%`}
                        </span>
                      )}
                    </div>
                    <div
                      className="px-[15px] flex items-center justify-between sm:truncate"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <div className="flex justify-between items-center w-full">
                        <p className="text-darkBlack text-sm font-medium">
                          {isAuthenticated
                            ? item?.delivery_type === "3"
                              ? t("PICKUP_IN")
                              : t("DELIVERY") + " " + item?.transit_time
                            : item?.delivery_type === "3"
                            ? t("PICKUP_IN")
                            : t("FAST_SHIPPING")}
                        </p>

                        {parseInt(item?.in_stock) === 1 && (
                          <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                            {t("IN_STOCK")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        ) : (
          <div className="mt-[25px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProductList?.map((item, index) => (
              <div
                key={index}
                onClick={() => navigateToProductDetail(item)}
                className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group  h-auto cursor-pointer"
              >
                <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
                  {item?.category_type != CATEGORY_TYPE.FOOD && (
                    <div
                      className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                        parseInt(item?.condition_id) === 2
                          ? "bg-purple"
                          : "bg-navy"
                      }`}
                    >
                      {parseInt(item?.condition_id) === 2
                        ? t("USED")
                        : t("NEW")}
                    </div>
                  )}

                  {parseFloat(item?.product_rating) !== 0.0 && (
                    <div className="absolute top-4 right-4 z-10 bg-[#ffbe01] text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex flex-col items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)]">
                      <icons.IoMdStar
                        size={16}
                        className="text-white mb-[2px]"
                      />
                      <span className="text-[12px] font-semibold text-white">
                        {parseFloat(item?.product_rating).toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-[10px]">
                  <div className="relative group">
                    <div className="overflow-hidden rounded-[15px]">
                      <Image
                        src={`${item?.feature_image_url}${item?.feature_image}`}
                        alt={item.name}
                        width={244}
                        height={304}
                        layout="responsive"
                        loading="lazy"
                        className="rounded-[15px] h-full w-full transition-transform duration-500 ease-in-out group-hover:scale-110"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
                    {parseInt(item?.is_no_variants) === 1 ? (
                      <div className="h-[42px] flex items-center">
                        <Image
                          src={
                            cartStatus[item?.productID]?.is_cart || ""
                              ? images?.AddCart
                              : images?.Cart
                          }
                          alt={"product"}
                          className="mt-[-25px] h-[42px] z-10 w-[42px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                          width={30}
                          height={30}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (cartStatus[item?.productID]?.is_cart) {
                              handleRemoveFromCart(item);
                            } else {
                              handleAddToCart(item);
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex justify-between items-center mt-[20px] mb-3 sm:mb-5 px-[10px] sm:px-[15px]"></div>
                    )}
                    {parseInt(item?.delivery_in) === 1 && (
                      <Image
                        src={images?.fastDelivery}
                        alt="Fast Delivery"
                        className="mt-[-25px] p-[6px] z-10 text-darkBlue text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                      />
                    )}
                  </div>

                  <h3 className="px-[15px] cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                    {item?.name}
                  </h3>

                  <div
                    className="px-[15px] flex items-center justify-between sm:truncate"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <span className="text-[18px] font-bold text-darkBlue">
                      {item?.offer_selling_price &&
                      parseInt(item?.offer_selling_price) !== 0 &&
                      parseFloat(item?.discount_percent) > 0 &&
                      parseInt(item?.offer_start_end) === 1 ? (
                        <>
                          {`${item?.currency_symbol}${item?.offer_selling_price}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${item?.currency_symbol}${item?.selling_price}`}
                          </span>
                        </>
                      ) : parseInt(item?.offer_selling_price) == 0 &&
                        parseFloat(item?.discount_percent) > 0 &&
                        parseInt(item?.offer_start_end) === 1 ? (
                        <>
                          {`${item?.currency_symbol}${item?.offer_price}`}
                          <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                            {`${item?.currency_symbol}${item?.selling_price}`}
                          </span>
                        </>
                      ) : (
                        `${item?.currency_symbol}${item?.selling_price}`
                      )}
                    </span>
                    {item?.discount_percent > 0 && (
                      <span
                        className="ml-2 px-2 py-1 bg-darkpink text-white text-[12px] md:text-[11px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        {`${t("SAVE")} ${parseFloat(
                          item?.discount_percent
                        ).toFixed(0)}%`}
                      </span>
                    )}
                  </div>

                  <div
                    className="px-[15px] flex items-center justify-between sm:truncate"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <div className="flex justify-between items-center w-full">
                      <p className="text-darkBlack text-sm font-medium">
                        {isAuthenticated
                          ? item?.delivery_type === "3"
                            ? t("PICKUP_IN")
                            : t("DELIVERY") + " " + item?.transit_time
                          : item?.delivery_type === "3"
                          ? t("PICKUP_IN")
                          : t("FAST_SHIPPING")}
                      </p>
                      {parseInt(item?.in_stock) === 1 && (
                        <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                          {t("IN_STOCK")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default memo(VisitFeaturedProduct);
