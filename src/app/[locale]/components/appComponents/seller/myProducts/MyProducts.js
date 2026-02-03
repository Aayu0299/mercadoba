"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { myProductList } from "@/app/services/APIClient";
import { CATEGORY_TYPE, ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { images } from "../../../commonComponents/Images";
import { icons } from "../../../commonComponents/Icons";
import NoDatafound from "../../../commonComponents/NoDatafound";
import Image from "next/image";
import DeleteProductModal from "../../modal/DeleteProductModal";
import { useSelector } from "react-redux";

export default function MyProducts() {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();

  const { buyerSearchProduct } = useSelector((state) => state.auth);

  const [productList, setProductList] = useState({});
  const limit = 12;
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const [isDeleteModal, setIsDeleteModal] = useState(false);
  const [selectedProductID, setSelectedProductID] = useState(null);

  const handleAddProduct = () => {
    router.push(ROUTES.SELLER_ADD_PRODUCT);
  };

  const handleEditProduct = (productId) => {
    router.push(`${ROUTES.SELLER_EDIT_PRODUCT}/${productId}`);
  };

  const fetchMyProductList = useCallback(
    async (offsetValue = offset) => {
      const searchTerm = buyerSearchProduct || "";

      const params = {
        limit: limit,
        offset: offsetValue,
        searchTerm: searchTerm,
      };
      try {
        setLoading(true);
        setIsLoading(true);
        const response = await myProductList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          setProductList((prev) =>
            offsetValue === 0
              ? response?.data.product_list
              : [...prev, ...response?.data?.product_list]
          );
          setTotalRecords(response?.data?.total_records);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [setLoading, limit, offset, buyerSearchProduct]
  );

  useEffect(() => {
    fetchMyProductList(offset);
  }, [offset, buyerSearchProduct, fetchMyProductList]);

  const openDeleteModal = (productID) => {
    setSelectedProductID(productID);
    setIsDeleteModal(true);
  };

  const handleLoadMore = () => {
    setOffset((prevOffset) => prevOffset + limit);
  };

  const navigateProductDetail = (product) => {
    const detailUrl = `/seller/my-product-detail/${product?.productID}`;
    router.push(detailUrl);
  };

  return (
    <>
      <div className="commonPadding bg-darkGrey mb-[-40px] py-8 mt-[-6px]">
        <div className="flex justify-end pt-8">
          <button
            className="bg-darkBlue text-white text-[15px] font-normal py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
            onClick={() => handleAddProduct()}
          >
            {t("ADD_PRODUCT")}
          </button>
        </div>
        <div className="mt-5">
          {" "}
          <div className="pb-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
            {productList?.length > 0 ? (
              productList?.map((product) => (
                <div key={product.productID}>
                  <div className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group">
                    {/* Condition Label */}
                    {product?.category_type != CATEGORY_TYPE.FOOD && (
                      <div
                        className={`absolute top-4 right-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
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
                    {parseInt(product.offer_start_end) != 0 && (
                      <div className="absolute bottom-[185px] left-3 px-3 py-1 z-10 bg-green text-white text-xs font-semibold text-center rounded-[160px] flex items-center justify-center">
                        {`${parseFloat(product.discount_percent).toFixed(
                          0
                        )}% ${t("OFF")}`}
                      </div>
                    )}

                    <div className="p-[10px]">
                      {/* Product Image */}
                      <div
                        className="w-full relative overflow-hidden rounded-[15px] cursor-pointer"
                        onClick={() => navigateProductDetail(product)}
                      >
                        <Image
                          src={
                            product.feature_image
                              ? `${product.feature_image_url}${product.feature_image}`
                              : images.bike
                          }
                          alt=""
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

                        <p className="text-base font-semibold mt-1">
                          {parseInt(product.approve_status) === 0 && (
                            <span className="text-skyBlue">{t("PENDING")}</span>
                          )}
                          {parseInt(product.approve_status) === 1 && (
                            <span className="text-greenClg">
                              {t("APPROVED")}
                            </span>
                          )}
                        </p>

                        <div className="mt-[15px] flex justify-start gap-2">
                          <icons.PiNotePencilDuotone
                            size={24}
                            className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-darkBlackShade "
                            onClick={() => handleEditProduct(product.productID)}
                          />
                          <icons.RiDeleteBin6Line
                            size={24}
                            className="p-[6px] z-10 text-[24px] cursor-pointer bg-greyLightShade h-[34px] w-[34px] leading-[43px] rounded-full text-center  text-pink"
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
                className="bg-darkBlue mb-3 border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded cursor-pointer"
                onClick={handleLoadMore}
                disabled={isLoading}
              >
                {t("LOAD_MORE")}
              </button>
            )}
          </div>
        </div>

        <DeleteProductModal
          isDeleteModal={isDeleteModal}
          setIsDeleteModal={setIsDeleteModal}
          productID={selectedProductID}
          fetchList={fetchMyProductList}
          source="MyProducts"
        />
      </div>
    </>
  );
}
