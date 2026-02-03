"use client";

import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  addProductCart,
  addProductWishlist,
  fetchCategory,
  getStoreSellerList,
  productWishlistCount,
  removeProductCart,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import Image from "next/image";
import debounce from "lodash.debounce";
import NoDatafound from "../commonComponents/NoDatafound";
import { useRouter } from "@/i18n/routing";
import Slider from "react-slick";
import { icons } from "../commonComponents/Icons";
import { images } from "../commonComponents/Images";
import { getCookie } from "cookies-next";
import { CATEGORY_TYPE, ROUTES } from "@/app/utils/Constant";
import { useDispatch } from "react-redux";
import { setWishCount, updateCartCount } from "@/app/redux/slices/authSlice";
import HomeCategory from "./homePage/HomeCategory";

export default function StorePage() {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const router = useRouter();
  const dispatch = useDispatch();
  const isAuthenticated = getCookie("isAuthenticated");
  const [categories, setCategories] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deliveryOption, setDeliveryOption] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slider, setSlider] = useState(null);
  const [offset, setOffset] = useState(0);
  const limit = 8;

  const [cartStatus, setCartStatus] = useState({});

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        const response = await fetchCategory();
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setCategories(response?.data?.category);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
      }
    };

    fetchCategoryData();
  }, []);

  const fetchSellerList = useCallback(
    async (offset, search = "", category = "", deliveryOption = "") => {
      const params = {
        limit: limit,
        offset: offset,
        search: search,
        delivery_option: deliveryOption,
        category: category,
      };
      try {
        setLoading(true);
        const response = await getStoreSellerList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setSellers(response?.data?.sellerdata);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, limit]
  );

  useEffect(() => {
    setOffset(0);
    fetchSellerList(0);
  }, [fetchSellerList]);

  useEffect(() => {
    if (offset > 0) {
      fetchSellerList(offset);
    }
  }, [offset, fetchSellerList]);

  const handleSearchChange = (event) => {
    let value = event.target.value;

    // Prevent leading space
    if (value.length === 1 && value === " ") {
      return;
    }

    setSearchQuery(value);

    // Prevent API call if it starts with a space
    if (value.startsWith(" ")) {
      return;
    }

    debouncedFetchSearchResults(value);
  };

  const deliveryOptionValue = useCallback(() => {
    switch (deliveryOption) {
      case "national":
        return 1;
      case "international":
        return 2;
      case "pickup in store":
        return 3;
      default:
        return "";
    }
  }, [deliveryOption]);

  const debouncedFetchSearchResults = useMemo(() => {
    return debounce((searchQuery) => {
      fetchSellerList(0, searchQuery, selectedCategory, deliveryOptionValue());
    }, 300);
  }, [fetchSellerList, selectedCategory, deliveryOptionValue]);

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
  };

  const handleDeliveryOptionChange = (event) => {
    setDeliveryOption(event.target.value);
  };

  const handleApplyFilters = () => {
    fetchSellerList(0, searchQuery, selectedCategory, deliveryOptionValue());
  };

  const handleClearFilters = () => {
    fetchSellerList(0);
    setSearchQuery("");
    setSelectedCategory("");
    setDeliveryOption("");
  };

  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  // Custom Arrow
  const CustomArrow = ({ onClick, direction, disabled }) => (
    <div
      onClick={onClick}
      className={`custom-arrow ${direction === "left" ? "left-0" : "right-0"}`}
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
        opacity: disabled ? 0.5 : 1, // Add opacity for disabled state
      }}
    >
      <span>{direction === "left" ? "‹" : "›"}</span>
    </div>
  );

  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: (
      <CustomArrow
        direction="right"
        disabled={currentSlide === sellers?.length - 1}
      />
    ),
    prevArrow: <CustomArrow direction="left" disabled={currentSlide === 0} />,
    afterChange: (index) => setCurrentSlide(index),
    beforeChange: (current, next) => setCurrentSlide(next),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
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
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const navigateToDetail = (sellerId) => {
    const productDetailUrl = `/store-detail/${sellerId}`;
    router.push(productDetailUrl);
  };

  useEffect(() => {
    const initialStatus = {};

    sellers?.forEach((seller) => {
      seller?.sellerProductlist?.forEach((product) => {
        initialStatus[product?.productID] = {
          is_cart: product?.is_cart === "1",
          cartID: product?.cartItemID || null,
        };
      });
    });

    setCartStatus(initialStatus);
  }, [sellers]);

  // function for add product to cart
  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_varint_id", product?.productVariantID || "");
    formData.append("product_quantity", product?.in_stock || "0");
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
          [product?.productID]: {
            is_cart: true,
            cartID: response?.data?.cartID,
          },
        }));
        dispatch(updateCartCount());
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a product from the cart
  const handleRemoveProductCart = async (product) => {
    const cartID = cartStatus[product?.productID]?.cartID;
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
          [product?.productID]: {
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
        const updatedSellers =
          sellers &&
          sellers?.map((seller) => {
            const updatedProductList = seller?.sellerProductlist?.map(
              (product) => {
                if (product?.productID === productID) {
                  return {
                    ...product,
                    is_wishlist: product?.is_wishlist == "0" ? "1" : "0",
                  };
                }
                return product;
              }
            );

            return {
              ...seller,
              sellerProductlist: updatedProductList,
            };
          });

        setSellers(updatedSellers); // Update the full sellers state
        (await isAuthenticated) && getProductWishCount();
      }
      setLoading(false);
    } catch (error) {
      console.error("Error updating wishlist:", error);
      setLoading(false);
    }
  };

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

  useEffect(() => {
    isAuthenticated && getProductWishCount();
  }, [getProductWishCount, isAuthenticated]);

  return (
    <div className="commonPadding commonTopSpace">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {/* Search Input */}
        <div className="relative flex flex-col">
          <label className="text-blackShade text-base font-normal mb-2">
            {t("SEARCH")}
          </label>
          <input
            type="text"
            placeholder={t("SEARCH")}
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-[15px] pr-[45px] h-[50px] rounded-[8px] focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-blackTxt placeholder:font-normal border border-whitesh"
          />
          <icons.IoIosSearch className="text-[24px] text-greyish absolute bottom-[13px] right-3" />
        </div>

        {/* Category Dropdown */}
        {/* <div className="flex flex-col">
          <label className="text-blackShade text-base font-normal mb-2">
            {t("FILTER_CATEGORY")}
          </label>
          <select
            className="w-full bg-white pl-[15px] pr-[45px] h-[50px] text-sm rounded-[8px] focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-blackTxt placeholder:font-normal border border-whitesh"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="">{t("SELECT_CATEGORY")}</option>
            {categories.map((category) => (
              <option key={category.categoryID} value={category.categoryID}>
                {category.name}
              </option>
            ))}
          </select>
        </div> */}

        {/* Delivery Options Dropdown */}
        <div className="flex flex-col">
          <label className="text-blackShade text-base font-normal mb-2">
            {t("DELIVERY_OPTIONS")}
          </label>
          <select
            className="w-full bg-white pl-[15px] pr-[45px] h-[50px] text-sm rounded-[8px] focus:outline-none placeholder:pt-1 placeholder:text-[14px] placeholder:text-blackTxt placeholder:text-font-normal border border-whitesh"
            value={deliveryOption}
            onChange={handleDeliveryOptionChange}
          >
            <option value="" disabled>
              {t("SELECT_DELIVERY_OPTION")}
            </option>
            <option value="national">{t("NATIONAL")}</option>
            <option value="international">{t("INTERNATIONAL")}</option>
            <option value="pickup in store">{t("PICKUP_IN")}</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-4 mt-5">
        <button
          className="bg-darkBlue text-white text-[15px] w-[140px] h-[40px] font-normal py-2 px-4 rounded-sm transition-transform duration-500 transform hover:scale-x-95"
          onClick={handleApplyFilters}
        >
          {t("APPLY")}
        </button>
        <button
          className="bg-[#d5d5ec73] text-darkBlue text-[15px] w-[140px] h-[40px] font-normal py-2 px-4 rounded-sm transition-transform duration-500 transform hover:scale-x-95"
          onClick={handleClearFilters}
        >
          {t("CLEAR_BUTTON")}
        </button>
      </div>

      <HomeCategory />
      <div className="mt-6 pt-8">
        {sellers?.length > 0 ? (
          sellers?.map((seller) => (
            <div
              key={seller?.seller_id}
              className="flex gap-6 items-start smallmobile:block "
            >
              {/* Seller Information */}
              <div className="flex flex-col items-start w-[130px] lg:w-[250px]">
                <p className="text-blackTxt text-lg font-medium mb-4">
                  {seller?.full_name}
                </p>
                <Image
                  src={seller?.seller_image}
                  alt={seller?.full_name}
                  className="min-w-[50px] min-h-[50px] w-auto h-auto rounded-sm"
                  width={200}
                  height={200}
                />
              </div>

              {/* Product Slider or Regular List */}
              <div className="flex-1 w-[200px] mb-12 relative smallmobile:mt-4">
                {seller?.sellerProductlist?.length > 3 && (
                  <div className="flex justify-end">
                    <button
                      className="mb-2 text-white bg-darkBlue text-[15px] py-2 px-4 rounded-full font-medium transition-transform duration-500 transform hover:scale-x-95 cursor-pointer"
                      onClick={() => navigateToDetail(seller?.seller_id)}
                    >
                      {t("VIEW_ALL")}
                    </button>
                  </div>
                )}

                {/* Render Slider if more than 3 products, otherwise render product list */}
                {seller?.sellerProductlist?.length > 3 ? (
                  <Slider
                    {...settings}
                    className="sliderStore"
                    ref={(sliderRef) => setSlider(sliderRef)}
                  >
                    {seller?.sellerProductlist?.map((product) => (
                      <div key={product?.productID} className="px-2">
                        {/* Product Card */}
                        <div className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group">
                          {parseInt(product?.delivery_in) === 1 && (
                            <Image
                              src={images.fastDelivery}
                              alt="Fast Delivery"
                              className="absolute top-4 left-4 z-10 text-darkBlue text-[24px] cursor-pointer h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                            />
                          )}

                          {product?.category_type != CATEGORY_TYPE.FOOD && (
                            <div
                              className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                                parseInt(product?.condition_id) === 2
                                  ? "bg-purple"
                                  : "bg-navy"
                              }`}
                            >
                              {parseInt(product?.condition_id) === 2
                                ? t("USED")
                                : t("NEW")}
                            </div>
                          )}

                          {/* Product Image */}
                          <div
                            className="w-full relative overflow-hidden rounded-[15px] cursor-pointer"
                            onClick={() => navigateToProductDetail(product)}
                          >
                            <Image
                              src={`${product?.feature_image_url}${product?.feature_image}`}
                              alt="product"
                              width={244}
                              height={304}
                              layout="responsive"
                              className="rounded-[15px] h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                            />
                          </div>
                          <div className="absolute left-0 right-0.5 bottom-[140px] flex justify-between items-center mb-5 px-[15px]">
                            {parseInt(product?.is_wishlist) == 1 ? (
                              <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                                <icons.IoMdHeart
                                  size={24}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToWishlist(product?.productID);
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
                                    handleAddToWishlist(product?.productID);
                                  }}
                                  className="text-[24px] m-[1px]"
                                />
                              </div>
                            )}
                            {parseInt(product?.is_no_variants) === 1 && (
                              <Image
                                src={
                                  cartStatus[product?.productID]?.is_cart || ""
                                    ? images?.AddCart
                                    : images?.Cart
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (cartStatus[product?.productID]?.is_cart) {
                                    handleRemoveProductCart(product);
                                  } else {
                                    handleAddToCart(product);
                                  }
                                }}
                                alt="product"
                                className="h-[44px] z-10 w-[44px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                                width={42}
                                height={42}
                              />
                            )}
                          </div>

                          {/* Product Info */}
                          <div className="py-4">
                            <div className="flex justify-between items-center">
                              <p className="text-[14px] mt-2 font-medium text-pink px-[15px] overflow-hidden whitespace-nowrap text-ellipsis">
                                {product?.category_name}
                              </p>
                            </div>

                            <h3
                              className="cursor-pointer text-[19px] px-[15px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis"
                              onClick={() => navigateToProductDetail(product)}
                            >
                              {product?.name}
                            </h3>
                            <div
                              className=" flex items-center justify-between sm:truncate px-[15px]"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <span className="text-[18px] font-bold text-darkBlue">
                                {product?.offer_selling_price &&
                                parseInt(product?.offer_selling_price) !== 0 &&
                                parseFloat(product?.discount_percent) > 0 &&
                                parseInt(product?.offer_start_end) === 1 ? (
                                  <>
                                    {`${product?.currency_symbol}${product?.offer_selling_price}`}
                                    <span className="text-[14px] text-grayishBlue line-through ml-2">
                                      {`${product?.currency_symbol}${product?.selling_price}`}
                                    </span>
                                  </>
                                ) : (
                                  `${product?.currency_symbol}${product?.selling_price}`
                                )}
                              </span>
                              {product?.discount_percent > 0 && (
                                <span className="ml-0.5 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap">
                                  {`${t("SAVE")} ${parseFloat(
                                    product?.discount_percent
                                  ).toFixed(0)}%`}
                                </span>
                              )}
                            </div>

                            <div
                              className=" flex items-center justify-between sm:truncate px-[15px] py-2"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <div className="flex-1">
                                {product.delivery_in > 0 ? (
                                  <p className="text-[14px] font-medium text-darkBlack">
                                    {t("DELIVERY")} {product.delivery_in}{" "}
                                    {parseInt(product.delivery_in) === 1
                                      ? t("DAY_TEXT")
                                      : t("DAYS_TEXT")}
                                  </p>
                                ) : (
                                  <span></span>
                                )}
                              </div>

                              <div className="flex justify-between items-center w-full">
                                <p className="text-darkBlack text-sm font-medium">
                                  {isAuthenticated
                                    ? product.delivery_type === "3"
                                      ? t("PICKUP_IN")
                                      : t("DELIVERY") +
                                        " " +
                                        product.transit_time
                                    : product.delivery_type === "3"
                                    ? t("PICKUP_IN")
                                    : t("FAST_SHIPPING")}
                                </p>

                                {parseInt(product.in_stock) === 1 && (
                                  <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                                    {t("IN_STOCK")}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </Slider>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {seller?.sellerProductlist?.map((product) => (
                      <div key={product?.productID}>
                        <div className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group">
                          {parseInt(product.delivery_in) === 1 && (
                            <Image
                              src={images.fastDelivery}
                              alt="Fast Delivery"
                              className="absolute top-4 left-4 z-10 text-darkBlue text-[24px] cursor-pointer h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                            />
                          )}

                          {product?.category_type != CATEGORY_TYPE.FOOD && (
                            <div
                              className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                                parseInt(product.condition_id) === 2
                                  ? "bg-purple"
                                  : "bg-navy"
                              }`}
                            >
                              {parseInt(product.condition_id) === 2
                                ? t("USED")
                                : t("NEW")}
                            </div>
                          )}

                          {/* Product Image */}
                          <div
                            className="w-full relative overflow-hidden rounded-[15px] cursor-pointer"
                            onClick={() => navigateToProductDetail(product)}
                          >
                            <Image
                              src={`${product?.feature_image_url}${product?.feature_image}`}
                              alt="product"
                              width={244}
                              height={304}
                              layout="responsive"
                              className="rounded-[15px] h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                            />
                          </div>

                          <div className="absolute left-0 right-0.5 bottom-[140px] flex justify-between items-center mb-5 px-[15px]">
                            {parseInt(product?.is_wishlist) == 1 ? (
                              <div className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] text-darkBlue">
                                <icons.IoMdHeart
                                  size={24}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAddToWishlist(product?.productID);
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
                                    handleAddToWishlist(product?.productID);
                                  }}
                                  className="text-[24px] m-[1px]"
                                />
                              </div>
                            )}
                            {parseInt(product?.is_no_variants) === 1 && (
                              <Image
                                src={
                                  cartStatus[product?.productID]?.is_cart || ""
                                    ? images.AddCart
                                    : images.Cart
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (cartStatus[product?.productID]?.is_cart) {
                                    handleRemoveProductCart(product);
                                  } else {
                                    handleAddToCart(product);
                                  }
                                }}
                                alt="product"
                                className="h-[44px] z-10 w-[44px] text-darkBlue text-[24px] cursor-pointer bg-white block leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
                                width={42}
                                height={42}
                              />
                            )}
                          </div>

                          <div className="py-4">
                            <p className="text-[14px] mt-2 font-medium text-pink px-[15px] overflow-hidden whitespace-nowrap text-ellipsis">
                              {product?.category_name}
                            </p>

                            <h3
                              className="cursor-pointer text-[19px] px-[15px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis"
                              onClick={() => navigateToProductDetail(product)}
                            >
                              {product?.name}
                            </h3>
                            <div
                              className=" flex items-center justify-between sm:truncate px-[15px]"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <span className="text-[18px] font-bold text-darkBlue">
                                {product?.offer_selling_price &&
                                parseInt(product?.offer_selling_price) !== 0 &&
                                parseFloat(product?.discount_percent) > 0 &&
                                parseInt(product?.offer_start_end) === 1 ? (
                                  <>
                                    {`${product?.currency_symbol}${product?.offer_selling_price}`}
                                    <span className="text-[14px] text-grayishBlue line-through ml-2">
                                      {`${product?.currency_symbol}${product?.selling_price}`}
                                    </span>
                                  </>
                                ) : (
                                  `${product?.currency_symbol}${product?.selling_price}`
                                )}
                              </span>
                              {product?.discount_percent > 0 && (
                                <span className="ml-0.5 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap">
                                  {`${t("SAVE")} ${parseFloat(
                                    product?.discount_percent
                                  ).toFixed(0)}%`}
                                </span>
                              )}
                            </div>
                            <div
                              className=" flex items-center justify-between sm:truncate px-[15px] py-2"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <div className="flex-1">
                                {product?.delivery_in > 0 ? (
                                  <p className="text-[14px] font-medium text-darkBlack">
                                    {t("DELIVERY")} {product?.delivery_in}{" "}
                                    {parseInt(product?.delivery_in) === 1
                                      ? t("DAY_TEXT")
                                      : t("DAYS_TEXT")}
                                  </p>
                                ) : (
                                  <span></span>
                                )}
                              </div>

                              <div className="flex justify-between items-center w-full">
                                <p className="text-darkBlack text-sm font-medium">
                                  {isAuthenticated
                                    ? product?.delivery_type === "3"
                                      ? t("PICKUP_IN")
                                      : t("DELIVERY") +
                                        " " +
                                        product?.transit_time
                                    : product?.delivery_type === "3"
                                    ? t("PICKUP_IN")
                                    : t("FAST_SHIPPING")}
                                </p>

                                {parseInt(product?.in_stock) === 1 && (
                                  <span className="ml-2 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                                    {t("IN_STOCK")}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="mb-5">
            <NoDatafound t={t} />
          </div>
        )}
      </div>
    </div>
  );
}
