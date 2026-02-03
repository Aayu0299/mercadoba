"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { recentDeletedProductList } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import NoDatafound from "../../../commonComponents/NoDatafound";
import Image from "next/image";
import { icons } from "../../../commonComponents/Icons";

import { images } from "../../../commonComponents/Images";
import RestoreProductModal from "../../modal/RestoreProductModal";
import DeleteProductModal from "../../modal/DeleteProductModal";
import { CATEGORY_TYPE } from "@/app/utils/Constant";

export default function RecentDeleteProduct() {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [productList, setProductList] = useState({});
  const limit = 12;
  const [searchProduct, setSearchProduct] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductID, setSelectedProductID] = useState(null);
  const [isDeleteModal, setIsDeleteModal] = useState(false);

  const fetchDeleteProductList = useCallback(
    async (searchterm = "", offsetValue = offset) => {
      const params = {
        limit: limit,
        offset: offsetValue,
        searchTerm: searchterm,
      };
      try {
        setLoading(true);
        setIsLoading(true);
        const response = await recentDeletedProductList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setProductList((prev) =>
            offsetValue === 0
              ? response?.data.product_list
              : [...prev, ...response?.data?.product_list]
          );
          setTotalRecords(response?.data?.total_records);
          // setOffset(response.data.paging.offset);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [setLoading, limit, offset]
  );

  useEffect(() => {
    fetchDeleteProductList(searchProduct, offset);
  }, [offset, searchProduct, fetchDeleteProductList]);

  const handleLoadMore = () => {
    if (!isLoading && productList?.length < totalRecords) {
      setIsLoading(true);
      setLoading(true);
      setOffset((prevOffset) => prevOffset + limit);
    }
  };

  const openModal = (productID) => {
    setSelectedProductID(productID);
    setIsModalOpen(true);
  };

  const openDeleteModal = (productID) => {
    setSelectedProductID(productID);
    setIsDeleteModal(true);
  };

  const navigateProductDetail = (product) => {
    const detailUrl = `/seller/recently-delete-product-detail/${product.productID}`;
    router.push(detailUrl);
  };

  return (
    <div className="commonPadding bg-darkGrey pt-[30px] mt-[15px] mb-[-40px]">
      <div>
        <div className="mb-10">
          <h3 className="text-[22px] font-medium text-darkViolet text-center mb-2">
            {t("RECENT_DELETE")}
          </h3>
          <div className="border-b-[3px] border-darkViolet w-full max-w-[30px] text-center mx-auto"></div>
        </div>
        <div className="pb-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
          {productList?.length > 0 ? (
            productList?.map((product) => (
              <div key={product.productID}>
                <div className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group">
                  {/* Condition Label */}
                  {product.category_type != CATEGORY_TYPE.FOOD && (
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

                  {/* Discount Label */}
                  {parseFloat(product.discount_percent) != 0 && (
                    <div className="absolute top-[24px] right-3 px-3 py-1 z-10 bg-green text-white text-xs font-semibold text-center rounded-[160px] flex items-center justify-center">
                      {`${parseFloat(product.discount_percent).toFixed(0)}% ${t(
                        "OFF"
                      )}`}
                    </div>
                  )}

                  <div className="p-[10px]">
                    {/* Product Image */}
                    <div className="w-full relative overflow-hidden rounded-[15px]">
                      <Image
                        src={
                          product.feature_image
                            ? `${product.feature_image_url}${product.feature_image}`
                            : images.bike
                        }
                        alt="product"
                        width={244}
                        height={304}
                        layout="responsive"
                        className="rounded-[15px] h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                      />
                    </div>

                    <div className="px-[15px]">
                      {/* Product Category */}
                      <p className="text-[14px] mt-2 font-medium text-pink overflow-hidden whitespace-nowrap text-ellipsis">
                        {product.category_name}
                      </p>

                      {/* Product Name */}
                      <h3
                        className="cursor-pointer text-[19px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis"
                        onClick={() => navigateProductDetail(product)}
                      >
                        {product.name}
                      </h3>

                      {/* Product Price */}
                      <span className="text-[18px] font-bold text-darkBlue">
                        {product?.offer_selling_price &&
                        parseInt(product?.offer_selling_price) != 0 &&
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

                      <p className="text-sm font-medium">
                        {parseInt(product.approve_status) === 0 && (
                          <span className="text-skyBlue font-medium">
                            {t("PENDING")}
                          </span>
                        )}
                        {parseInt(product.approve_status) === 1 && (
                          <span className="text-pink font-medium">
                            {t("APPROVED")}
                          </span>
                        )}
                      </p>

                      <div className="mt-[15px] flex justify-start gap-2">
                        <icons.HiMiniArrowTurnUpLeft
                          size={24}
                          className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-pink hover:text-[#626262]"
                          onClick={() => openModal(product.productID)}
                        />
                        <icons.RiDeleteBin6Line
                          size={24}
                          className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-pink hover:text-red-600"
                          onClick={() => openDeleteModal(product.productID)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            // Display NoDatafound if there are no products
            <NoDatafound t={t} />
          )}
        </div>
        <div className="text-center mt-[20px]">
          {totalRecords > productList?.length && (
            <button
              className="bg-darkBlue mb-8 border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded cursor-pointer"
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {t("LOAD_MORE")}
            </button>
          )}
        </div>
      </div>
      <RestoreProductModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        productID={selectedProductID}
        fetchList={fetchDeleteProductList}
      />

      <DeleteProductModal
        isDeleteModal={isDeleteModal}
        setIsDeleteModal={setIsDeleteModal}
        productID={selectedProductID}
        fetchList={fetchDeleteProductList}
        source="RecentDeleteProduct"
      />
    </div>
  );
}
