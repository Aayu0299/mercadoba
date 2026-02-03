import React from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";
import { icons } from "./Icons";
import { images } from "./Images";
import { getCookie } from "cookies-next";
import { CATEGORY_TYPE } from "@/app/utils/Constant";

const ProductCard = ({
  product,
  t,
  handleAddToWishlist,
  cartStatus,
  handleAddToCart,
  handleRemoveProductCart,
  showCartButton = true,
  showCategory = true,
}) => {
  const router = useRouter();

  const isAuthenticated = getCookie("isAuthenticated");

  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  return (
    <div
      key={product?.productID}
      onClick={() => navigateToProductDetail(product)}
      className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
    >
      <div className="flex justify-between items-center mb-3 sm:mb-5 lg:mb-0 px-[10px] sm:px-[15px]">
        {product?.category_type != CATEGORY_TYPE.FOOD && (
          <div
            className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
              parseInt(product?.condition_id) === 2 ? "bg-purple" : "bg-navy"
            }`}
          >
            {parseInt(product?.condition_id) === 2 ? t("USED") : t("NEW")}
          </div>
        )}

        {parseFloat(product?.product_rating) !== 0.0 && showCartButton && (
          <div className="absolute top-4 right-4 z-10 bg-[#ffbe01] text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex flex-col items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)]">
            <icons.IoMdStar size={16} className="text-white mb-[2px]" />
            <span className="text-[12px] font-semibold text-white">
              {parseFloat(product?.product_rating).toFixed(1)}
            </span>
          </div>
        )}
      </div>

      <div className="p-[10px]">
        <div className="relative group ">
          <div className="overflow-hidden rounded-[15px]">
            <Image
              alt="product"
              src={
                product?.feature_image
                  ? `${product.feature_image_url}${product?.feature_image}`
                  : images?.bike
              }
              width={244}
              height={304}
              layout="responsive"
              className="rounded-[15px] object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
              priority={true}
            />
          </div>
        </div>

        {showCartButton && (
          <div className="absolute left-2 right-2 bottom-[90px] flex justify-between items-center mb-5 px-[15px]">
            {parseInt(product.is_wishlist) == 1 ? (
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

            {showCartButton && parseInt(product?.is_no_variants) == 1 && (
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
            {parseInt(product.delivery_in) == 1 && (
              <Image
                src={images.fastDelivery}
                alt="Fast Delivery"
                className="p-[7px] z-10 text-darkBlue text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)]"
              />
            )}
          </div>
        )}

        <div className="px-[13px] mt-6">
          {/* Product Category */}
          {showCategory && (
            <p className="text-[14px] mt-2 font-medium text-pink overflow-hidden whitespace-nowrap text-ellipsis">
              {product?.category_name}
            </p>
          )}

          <h1 className="cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
            {product?.name}
          </h1>

          <div
            className=" flex items-center justify-between sm:truncate"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <span className="text-[18px] font-bold text-darkBlue">
              {product?.offer_selling_price &&
              parseInt(product?.offer_selling_price) != 0 &&
              parseFloat(product?.discount_percent) > 0 &&
              parseInt(product?.offer_start_end) === 1 ? (
                <>
                  {`${product?.currency_symbol}${product?.offer_selling_price}`}
                  <span className="text-[14px] text-grayishBlue line-through ml-1 font-semibold">
                    {`${product?.currency_symbol}${product?.selling_price}`}
                  </span>
                </>
              ) : parseInt(product?.offer_selling_price) == 0 &&
                parseFloat(product?.discount_percent) > 0 &&
                parseInt(product?.offer_start_end) === 1 ? (
                <>
                  {`${product?.currency_symbol}${product?.offer_price}`}
                  <span className="text-[14px] text-grayishBlue line-through ml-1 font-semibold">
                    {`${product?.currency_symbol}${product?.selling_price}`}
                  </span>
                </>
              ) : (
                `${product?.currency_symbol}${product?.selling_price}`
              )}
            </span>
            {product?.discount_percent > 0 && (
              <span className="ml-0.5 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap">
                {`${t("SAVE")} ${parseFloat(product?.discount_percent).toFixed(
                  0
                )}%`}
              </span>
            )}
          </div>

          <div
            className=" flex items-center justify-between sm:truncate"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <div className="flex justify-between items-center w-full">
              <p className="text-darkBlack text-sm font-medium">
                {isAuthenticated
                  ? parseInt(product?.delivery_type) == 3
                    ? t("PICKUP_IN")
                    : t("DELIVERY") + " " + product?.transit_time
                  : parseInt(product?.delivery_type) == 3
                  ? t("PICKUP_IN")
                  : t("FAST_SHIPPING")}
              </p>

              {parseInt(product?.in_stock) == 1 && (
                <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                  {t("IN_STOCK")}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
