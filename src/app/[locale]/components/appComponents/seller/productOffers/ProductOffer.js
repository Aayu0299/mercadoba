"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { acceptOffer, getOfferList } from "@/app/services/APIClient";
import { LIMIT, PRODUCT_OFFER_ACTION, ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { getCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
import { images } from "../../../commonComponents/Images";
import { icons } from "../../../commonComponents/Icons";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import CounterOfferModal from "../../modal/CounterOfferModal";

const ProductOffer = () => {
  const t = useTranslations();
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");
  const { setLoading } = useLoader();
  const [offerList, setOfferList] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = LIMIT.LIMIT_DATA;
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const openOfferModal = (product) => {
    if (isAuthenticated) {
      setSelectedProduct(product);
      setIsOfferModalOpen(true);
    } else {
      router.push(ROUTES.LOGIN);
    }
  };

  const closeOfferModal = () => {
    setIsOfferModalOpen(false);
    setSelectedProduct(null);
  };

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
        setOfferList((prev) =>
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
  }, [isAuthenticated, router, setLoading, limit, offset]);

  useEffect(() => {
    fetchOfferList();
  }, [fetchOfferList]);

  const handleLoadMore = () => {
    setOffset((prevOffset) => prevOffset + limit);
  };

  const navigateToOfferDetail = (product) => {
    const productDetailUrl = `/seller/product-offer-detail/${product?.productID}/${product?.productVariantID}/${product?.offer_id}`;
    router.push(productDetailUrl);
  };

  const handleOfferAction = async (offer_id, status, counter_price = "") => {
    const postData = new FormData();
    postData.append("offer_id", offer_id);
    postData.append("status", status);
    postData.append("counter_price", counter_price);
    try {
      setLoading(true);
      const response = await acceptOffer(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        setOfferList((prevList) =>
          prevList?.map((product) =>
            product?.offer_id === offer_id
              ? {
                  ...product,
                  offer_status: status,
                  product_counter_price:
                    status === PRODUCT_OFFER_ACTION.COUNTER
                      ? counter_price
                      : product?.product_counter_price,
                }
              : product
          )
        );
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error(error);
    }
  };

  return (
    <div className="commonPadding commonTopSpace p-1">
      {offerList.length > 0 ? (
        <div className="my-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
          {offerList?.map((product, index) => (
            <div
              key={`${product?.productID}-${index}`}
              onClick={() => navigateToOfferDetail(product)}
              className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
            >
              {parseInt(product?.offer_quantity) != 0 && (
                <div className="absolute top-[15px] right-3 px-[10px] py-[5px] z-10 bg-litghtViolet text-darkBlue text-[14px] font-semibold text-center rounded-[160px] flex items-center justify-center">
                  {t("QUANTITY")} {product?.offer_quantity}
                </div>
              )}
              <div className="">
                <div className="overflow-hidden rounded-[15px]">
                  <Image
                    src={product?.feature_image}
                    alt={product?.name}
                    width={244}
                    height={304}
                    layout="responsive"
                    priority={true}
                    className="rounded-[15px] h-full w-full transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
                </div>

                <div className="pb-[24px] p-[15px]">
                  <p className="text-[14px] font-medium text-pink overflow-hidden whitespace-nowrap text-ellipsis">
                    {product?.category_name}
                  </p>

                  <h3 className="cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                    {product?.name}
                  </h3>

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
                    ) : parseInt(product?.offer_price) === 0 &&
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
                    {parseInt(product?.offer_price_with_admin_commission) !==
                      0 &&
                    parseInt(product?.offer_start_end) == 1 &&
                    parseFloat(product?.discount_percent) > 0
                      ? `${product?.currency_symbol}${(
                          parseFloat(
                            product?.offer_price_with_admin_commission
                          ) * parseFloat(product?.offer_quantity)
                        ).toFixed(2)}`
                      : `${product?.currency_symbol}${(
                          parseFloat(product?.selling_price) *
                          parseFloat(product?.offer_quantity)
                        ).toFixed(2)}`}
                    <span className="text-[14px] text-blackShade ml-2 font-semibold">
                      ({t("TOTAL_PRICE")})
                    </span>
                  </p>
                  <p className="text-[18px] font-bold text-darkBlue">
                    {product?.currency_symbol}
                    {product?.product_offer_price}
                    <span className="text-[14px] text-blackShade ml-2 font-semibold">
                      ({t("OFFER_PRICE")})
                    </span>
                  </p>

                  <p className="text-[15px] text-darkBlackShade font-medium mt-1">
                    {t("BUYER_NAME")}
                    <span className="font-semibold ">
                      {" "}
                      {product?.buyer_name}{" "}
                    </span>
                  </p>

                  {parseInt(product?.offer_status) == 1 ||
                  parseInt(product?.offer_status) == 2 ? (
                    <p
                      className={` flex justify-start text-[18px] font-medium mt-1 ${
                        parseInt(product?.offer_status) == 1
                          ? "text-green"
                          : parseInt(product?.offer_status) == 2
                          ? "text-darkRed"
                          : ""
                      }`}
                    >
                      {parseInt(product?.offer_status) == 1 && t("ACCEPTED")}
                      {parseInt(product?.offer_status) == "2" && t("REJECTED")}
                    </p>
                  ) : null}

                  {parseInt(product?.offer_status) == 4 && (
                    <p className="flex justify-start text-[18px] font-medium mt-1 text-blueShade">
                      {t("COUNTER")}
                      {product?.product_counter_price && (
                        <span className="ml-2 !text-black">
                          {product?.currency_symbol}
                          {product?.product_counter_price}
                        </span>
                      )}
                    </p>
                  )}
                </div>
                {parseInt(product?.offer_status) == 0 ? (
                  <div className="mb-5 ">
                    <div className="flex justify-end cursor-pointer">
                      <icons.FaCheckCircle
                        size={35}
                        className="text-greenShade mr-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOfferAction(
                            product?.offer_id,
                            PRODUCT_OFFER_ACTION.ACCEPT
                          );
                        }}
                      />
                      <icons.FaTimesCircle
                        size={35}
                        className="text-redShade mr-3"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOfferAction(
                            product?.offer_id,
                            PRODUCT_OFFER_ACTION.REJECT
                          );
                        }}
                      />
                      <div className="bg-purplishShade w-[35px] h-[35px] rounded-[50%] mr-3 text-lg">
                        <icons.GiAnticlockwiseRotation
                          size={36}
                          className="text-white p-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            openOfferModal(product);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : null}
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
        {totalRecords > offerList.length && (
          <button
            className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded"
            onClick={handleLoadMore}
          >
            {t("LOAD_MORE")}
          </button>
        )}
      </div>

      <CounterOfferModal
        isOfferModalOpen={isOfferModalOpen}
        closeOfferModal={closeOfferModal}
        selectedProduct={selectedProduct}
        handleOfferAction={handleOfferAction}
      />
    </div>
  );
};

export default ProductOffer;
