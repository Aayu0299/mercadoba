"use client";

import { getOfferList } from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { images } from "../commonComponents/Images";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";
import { getCookie } from "cookies-next";

export default function OfferPage() {
  const t = useTranslations();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();

  const [products, setProducts] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);

  const [offset, setOffset] = useState(0);
  const limit = 12;

  const fetchOfferList = useCallback(async () => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const params = { limit, offset };
    try {
      setLoading(true);
      const data = await getOfferList(params);
      if (data?.data?.offerList) {
        setProducts((prev) =>
          offset === 0
            ? data?.data?.offerList
            : [...prev, ...data?.data?.offerList]
        );
        setTotalRecords(data.data.total_records);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  }, [isAuthenticated, router, setLoading, offset]);

  useEffect(() => {
    fetchOfferList();
  }, [fetchOfferList]);

  const handleLoadMore = () => {
    setOffset((prevOffset) => prevOffset + limit);
  };

  const navigateToOfferDetail = (product) => {
    const productDetailUrl = `/product-offers-details/${product.productID}/${product.productVariantID}/${product.offer_id}`;
    router.push(productDetailUrl);
  };

  return (
    <div className="commonPadding commonTopSpace">
      {products?.length > 0 ? (
        <div className="my-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
          {products?.map((product, index) => (
            <div
              key={`${product.productID}-${index}`}
              onClick={() => navigateToOfferDetail(product)}
              className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
            >
              {/* Product details */}
              {product?.offer_quantity !== 0 && (
                <div className="absolute top-[15px] right-3 px-[10px] py-[5px] z-10 bg-litghtViolet text-darkBlue text-[14px] font-semibold text-center rounded-[160px] flex items-center justify-center">
                  {t("QUANTITY")} {product?.offer_quantity}
                </div>
              )}
              <div className="p-2">
                <div className="w-full relative overflow-hidden rounded-[15px]">
                  <Image
                    src={product?.feature_image}
                    alt={product?.name}
                    width={244}
                    height={304}
                    layout="responsive"
                    className="rounded-[15px] h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
                </div>

                <div className="pb-[24px] p-[15px]">
                  {/* Category */}
                  <p className="text-[14px] font-medium text-pink overflow-hidden whitespace-nowrap text-ellipsis">
                    {product?.category_name}
                  </p>
                  {/* Name */}
                  <h3 className="cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                    {product?.name}
                  </h3>
                  {/* Price */}
                  <span className="text-[18px] font-bold text-darkBlue">
                    {product?.offer_price_with_admin_commission &&
                    parseInt(product?.offer_price_with_admin_commission) !==
                      0 &&
                    parseFloat(product?.discount_percent) > 0 &&
                    parseInt(product?.offer_start_end) === 1 ? (
                      <>
                        {`${product?.currency_symbol}${product?.offer_price_with_admin_commission}`}
                        <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                          {`${product?.currency_symbol}${product?.selling_price}`}
                        </span>
                      </>
                    ) : parseInt(product?.offer_price_with_admin_commission) ===
                        0 &&
                      parseFloat(product?.discount_percent) > 0 &&
                      parseInt(product?.offer_start_end) === 1 ? (
                      <>
                        {`${product?.currency_symbol}${product?.product_offer_price}`}
                        <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                          {`${product?.currency_symbol}${product?.selling_price}`}
                        </span>
                      </>
                    ) : (
                      `${product?.currency_symbol}${product?.selling_price}`
                    )}
                  </span>

                  <p className="text-[18px] font-bold text-darkBlue">
                    {parseInt(product?.offer_start_end) !== 0
                      ? `${product?.currency_symbol}${(
                          parseFloat(
                            product?.offer_price_with_admin_commission
                          ) * parseFloat(product.offer_quantity)
                        ).toFixed(2)}`
                      : `${product?.currency_symbol}${(
                          parseFloat(product?.selling_price) *
                          parseFloat(product?.offer_quantity)
                        ).toFixed(2)}`}
                    <span className="text-[14px] text-blackShade ml-2 font-medium">
                      ({t("TOTAL_PRICE")})
                    </span>
                  </p>
                  <p className="text-[18px] font-bold text-darkBlue flex flex-wrap items-baseline">
                    {product?.currency_symbol}
                    {product?.product_offer_price}
                    <span className=" ml-1 text-[14px] text-blackShade font-medium whitespace-nowrap">
                      ({t("OFFER_PRICE")})
                    </span>
                  </p>

                  {parseInt(product?.product_counter_price) > 0 && (
                    <p className="text-[1rem] font-bold text-darkBlackShade flex flex-wrap items-baseline">
                      <span className="mr-1 text-blueShade font-semibold whitespace-nowrap">
                        {t("COUNTER_PRICE")} :
                      </span>{" "}
                      {product?.currency_symbol}
                      {product?.product_counter_price}
                    </p>
                  )}

                  {/* Status */}
                  <p className="text-[1rem] font-medium mt-1">
                    {parseInt(product?.offer_status) === 0 && (
                      <span className="text-green font-medium">
                        {t("PENDING")}
                      </span>
                    )}
                    {parseInt(product?.offer_status) === 1 && (
                      <span className="text-green font-medium">
                        {t("ACCEPTED")}
                      </span>
                    )}
                    {parseInt(product?.offer_status) === 2 && (
                      <span className="text-red-500 font-medium">
                        {t("REJECTED")}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col justify-center items-center">
          <Image
            src={images.emptyBox}
            alt="No products"
            className="mb-[15px] w-[80px] opacity-[0.3]"
          />
          <h2 className="text-[24px] text-[#d3d3d3] font-semibold">
            {t("NO_OFFER")}
          </h2>
        </div>
      )}

      {/* Load More Button */}
      <div className="text-center">
        {totalRecords > products?.length && (
          <button
            className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded"
            onClick={handleLoadMore}
          >
            {t("LOAD_MORE")}
          </button>
        )}
      </div>
    </div>
  );
}
