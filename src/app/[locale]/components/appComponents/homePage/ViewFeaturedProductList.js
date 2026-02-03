"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import {
  addProductCart,
  addProductWishlist,
  getProductList,
  removeProductCart,
} from "@/app/services/APIClient";
import { LIMIT, ROUTES } from "@/app/utils/Constant";
import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProductCard from "../../commonComponents/ProductCard";
import {
  updateCartCount,
  updateWishlistCount,
} from "@/app/redux/slices/authSlice";
import NoDatafound from "../../commonComponents/NoDatafound";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { getCookie } from "cookies-next";
import { STATUS_CODES } from "@/app/utils/statusCode";

const ViewFeaturedProductList = () => {
  const isAuthenticated = getCookie("isAuthenticated");
  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();
  const { setLoading } = useLoader();
  const limit = LIMIT.LIMIT_DATA;
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const authData = useSelector((state) => state?.auth);
  const userID = authData?.userInfo?.user_detail?.userID || 0;
  const [offset, setOffset] = useState(0);
  const [isPaginate, setIsPaginate] = useState(1);
  const [cartStatus, setCartStatus] = useState({});

  // function for get product list api
  const fetchProducts = useCallback(
    async (offset) => {
      const params = {
        limit: limit,
        offset: offset,
        userID: userID,
        searchTerm: "",
        sort: "",
        category: "",
        size: "",
        color: "",
        condition: "",
        warranty_applied: "",
        rating: "",
        arrival: "",
        discount: "",
        delivery_in: "",
        province: "",
        brand: "",
        price: "|",
        deal: "",
        direct_pay: "",
        page_type: "1",
        is_featured: "1",
        is_promoted: "",
        is_offer: "",
        is_view_all: "1",
      };
      try {
        setLoading(true);
        const data = await getProductList(params);
        if (data?.data?.product_list) {
          if (data?.data?.product_list?.length == 0) {
            setIsPaginate(1);
          } else {
            setIsPaginate(data?.data?.product_list?.length % limit);
          }

          setProducts((prevProducts) => {
            const uniqueProducts = data?.data?.product_list.filter(
              (newProduct) =>
                !prevProducts.some(
                  (existingProduct) =>
                    existingProduct?.productID === newProduct?.productID
                )
            );
            return [...prevProducts, ...uniqueProducts];
          });
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [limit, userID, setLoading]
  );

  useEffect(() => {
    setProducts([]);
    setOffset(0);
    fetchProducts(0);
  }, [fetchProducts]);

  useEffect(() => {
    if (offset > 0) {
      fetchProducts(offset);
    }
  }, [offset, fetchProducts]);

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
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const updatedProducts = products?.map((product) => {
          if (product?.productID == productID) {
            return {
              ...product,
              is_wishlist: product?.is_wishlist === "0" ? "1" : "0",
            };
          }
          return product;
        });
        setProducts(updatedProducts);
        dispatch(updateWishlistCount());
      }
      setLoading(false);
    } catch (error) {
      console.error("Error updating wishlist:", error);
      setLoading(false);
    }
  };
  const handleLoadMore = () => {
    if (isLoading) return;
    setOffset((prevOffset) => prevOffset + limit);
  };

  return (
    <div>
      {/* Product list  */}
      <div className="commonPadding commonTopSpace">
        <div className="flex flex-col items-center justify-center">
          <h1 className="text-[22px] font-medium text-darkViolet mb-3">
            {t("TOP_FEATURED_PRODUCT")}
          </h1>
          <span className="w-[30px] h-[4px] bg-darkViolet rounded-[10px]"></span>
        </div>
        <div className="my-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
          {products?.length > 0 ? (
            products?.map((product, index) => {
              return (
                <ProductCard
                  key={`${product?.productID}-${index}`}
                  product={product}
                  t={t}
                  handleAddToWishlist={handleAddToWishlist}
                  handleAddToCart={handleAddToCart}
                  handleRemoveProductCart={handleRemoveProductCart}
                  cartStatus={cartStatus}
                  showCartButton={true}
                  showCategory={false}
                />
              );
            })
          ) : (
            <NoDatafound t={t} />
          )}
        </div>
        {/* Load More Button  */}
        <div className="text-center">
          {isPaginate == 0 && (
            <button
              className="bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded"
              onClick={handleLoadMore}
              disabled={isLoading}
            >
              {t("LOAD_MORE")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewFeaturedProductList;
