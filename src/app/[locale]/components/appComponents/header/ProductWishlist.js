"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { deleteWishlistProduct, getWishList } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import { updateWishlistCount } from "@/app/redux/slices/authSlice";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useDispatch } from "react-redux";
import NoWishlistFound from "../../commonComponents/NoWishlistFound";
import { LIMIT } from "@/app/utils/Constant";
import Image from "next/image";

function ProductWishlist() {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const dispatch = useDispatch();
  const router = useRouter();
  const [offset, setOffset] = useState(0);
  const limit = LIMIT.LIMIT_DATA;
  const [wishList, setWishList] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  //====== function for get wishlist api==========
  const fetchWishList = useCallback(
    async (offset) => {
      const params = { limit: limit, offset: offset };
      try {
        setLoading(true);
        const response = await getWishList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          const total = response?.data?.total_records ?? 0;
          setTotalRecords(total);
          setWishList((prevProducts) =>
            offset === 0
              ? response?.data?.user_wishlist
              : [...prevProducts, ...response?.data?.user_wishlist]
          );
          dispatch(updateWishlistCount());
        }
      } catch (error) {
        console.error("Failed to fetch wishlist:", error);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [limit, dispatch, setLoading]
  );

  useEffect(() => {
    fetchWishList(offset);
  }, [offset, fetchWishList]);

  useEffect(() => {
    setWishList([]);
    setOffset(0);
    fetchWishList(0);
  }, [fetchWishList]);

  // function for delete product
  const deleteProduct = async (wishlistID) => {
    const postData = new FormData();
    postData.append("wishlistID", wishlistID);
    try {
      setLoading(true);
      const response = await deleteWishlistProduct(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setWishList((prevWishList) =>
          prevWishList.filter((product) => product?.wishlistID !== wishlistID)
        );
        setTotalRecords((prevTotal) => prevTotal - 1);
        setOffset(0);
        fetchWishList(0);
      }
    } catch (error) {
      console.error("Failed to delete wishlist item:", error);
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };

  // function for navigate to product detail
  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.product_id}`;
    router.push(productDetailUrl);
  };

  // function for loadmore product
  const handleLoadMore = () => {
    if (!isLoading && wishList?.length < totalRecords) {
      setOffset((prevOffset) => prevOffset + limit);
    }
  };

  return (
    <div className="commonPadding commonTopSpace">
      <div className="flex flex-col justify-center items-center text-darkViolet text-[22px] font-medium w-full col-span-full my-[50px]">
        <h3>
          {t("WISHLIST_HEADING")}
          {totalRecords > 0 &&
            ` (${totalRecords} ${
              totalRecords === 1 ? t("ITEM_TEXT") : t("ITEMS_TEXT")
            })`}
        </h3>

        <span className="w-[30px] h-[3px] bg-darkViolet rounded-[10px] mt-2"></span>
      </div>

      {wishList?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishList?.map((product) => (
            <div
              key={product.wishlistID}
              onClick={() => navigateToProductDetail(product)}
              className="relative pb-3 rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
            >
              <div className="p-[10px]">
                <div className="relative custom-image-container transition-transform duration-500 ease-in-out group-hover:scale-110">
                  <Image
                    src={
                      product.feature_image
                        ? `${product.feature_image_url}${product.feature_image}`
                        : ""
                    }
                    alt="product"
                    height={100}
                    width={100}
                    className="rounded-[15px] h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="flex justify-end items-center mb-3 mt-[-30px] px-[15px]">
                <icons.RiDeleteBin6Line
                  size={24}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteProduct(product.wishlistID);
                  }}
                  className="p-[8px] z-10 text-[24px] cursor-pointer bg-white h-[42px] w-[42px] leading-[43px] rounded-full text-center shadow-[0_0_10px_rgba(98,101,172,0.37)] !text-darkBlue"
                />
              </div>

              <p className="text-[14px] font-medium text-pink px-[15px] overflow-hidden whitespace-nowrap text-ellipsis">
                {product.category_name}
              </p>
              <h3 className="text-[19px] px-[15px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                {product.name}
              </h3>
              <span className="mb-5 text-[18px] px-[15px] font-bold text-darkBlue">
                {product?.offer_selling_price &&
                parseInt(product?.offer_selling_price) !== 0 &&
                parseFloat(product?.discount_percent) > 0 &&
                parseInt(product?.offer_start_end) === 1 ? (
                  <>
                    {`${product?.currency_symbol}${product?.offer_selling_price}`}
                    <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                      {`${product?.currency_symbol}${product?.selling_price}`}
                    </span>
                  </>
                ) : parseInt(product?.offer_selling_price) == 0 &&
                  parseFloat(product?.discount_percent) > 0 &&
                  parseInt(product?.offer_start_end) === 1 ? (
                  <>
                    {`${product?.currency_symbol}${product?.offer_price}`}
                    <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                      {`${product?.currency_symbol}${product?.selling_price}`}
                    </span>
                  </>
                ) : (
                  `${product?.currency_symbol}${product?.selling_price}`
                )}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <NoWishlistFound t={t} />
      )}

      {/* Load More Button  */}
      <div className="text-center mt-[20px]">
        {totalRecords > wishList?.length && (
          <button
            className="mb-5 bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded cursor-pointer"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {t("LOAD_MORE")}
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductWishlist;
