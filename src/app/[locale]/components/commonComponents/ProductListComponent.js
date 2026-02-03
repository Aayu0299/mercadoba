"use client";

import React, { useCallback, useEffect, useState } from "react";
import { memo } from "react";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  addProductCart,
  addProductWishlist,
  getProductList,
  removeProductCart,
} from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import { getCookie } from "cookies-next";
import { LIMIT, ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useDispatch, useSelector } from "react-redux";
import {
  updateCartCount,
  updateWishlistCount,
} from "@/app/redux/slices/authSlice";
import ProductCard from "./ProductCard";
import NoDatafound from "./NoDatafound";
import { useRouter } from "@/i18n/routing";

function ProductListComponent({ selectedCategories, getCategoryKey }) {
  const isAuthenticated = getCookie("isAuthenticated");
  const authData = useSelector((state) => state?.auth);
  const userID = authData?.userInfo?.user_detail?.userID || 0;
  const dispatch = useDispatch();
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [iskey, setIsKey] = useState({});
  const [isKeyLoading, setIsKeyLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [offset, setOffset] = useState(0);
  const limit = LIMIT.LIMIT_DATA;
  const [cartStatus, setCartStatus] = useState({});
  const [isPaginate, setIsPaginate] = useState(1);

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
        const updatedProducts = products?.map((product) => {
          if (product?.productID == productID) {
            return {
              ...product,
              is_wishlist: product.is_wishlist === "0" ? "1" : "0",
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

  useEffect(() => {
    const initialStatus = {};
    products?.forEach((product) => {
      initialStatus[product.productID] = {
        is_cart: product?.is_cart === "1",
        cartID: product?.cartItemID || null,
      };
    });
    setCartStatus(initialStatus);
  }, [products]);

  // function for add product to cart
  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    const formData = new FormData();
    formData.append("product_varint_id", product?.productVariantID || "");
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
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle removing a product from the cart
  const handleRemoveProductCart = async (product) => {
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

  // function for get supermarket key api
  const getSupermarketKey = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCategoryKey();
      setIsKey(response?.data?.supermarket?.categoryID);
      setIsKeyLoading(false);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setIsKeyLoading(false);
      setLoading(false);
    }
  }, [getCategoryKey, setLoading]);

  useEffect(() => {
    getSupermarketKey();
  }, [getSupermarketKey]);

  // function for get product list api
  const fetchProducts = useCallback(
    async (offset) => {
      const params = {
        limit: limit,
        offset: offset,
        userID: userID,
        searchTerm: "",
        sort: "",
        category:
          selectedCategories && selectedCategories.size > 0
            ? Array.from(selectedCategories).join(",")
            : iskey,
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
        supermarket: "1",
      };
      try {
        setLoading(true);
        const data = await getProductList(params);
        if (
          data?.data?.product_list &&
          Array.isArray(data?.data?.product_list)
        ) {
          if (data?.data?.product_list?.length == 0) {
            setIsPaginate(1);
          } else {
            setIsPaginate(data?.data?.product_list?.length % limit);
          }
          setProducts((prevProducts) => [
            ...prevProducts,
            ...data?.data?.product_list,
          ]);
        }

        setLoading(false);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
        setIsLoading(false);
      }
    },
    [setLoading, limit, selectedCategories, iskey, userID]
  );

  useEffect(() => {
    if (!isKeyLoading && iskey) {
      setProducts([]);
      setOffset(0);
      fetchProducts(0);
    }
  }, [selectedCategories, iskey, isKeyLoading, fetchProducts]);

  useEffect(() => {
    if (offset > 0) {
      fetchProducts(offset);
    }
  }, [offset, fetchProducts]);

  const handleLoadMore = () => {
    if (isLoading) return;
    setOffset((prevOffset) => prevOffset + limit);
  };

  return (
    <div>
      {/* Product list  */}
      <div className="my-8 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-7">
        {Array.isArray(products) && products?.length > 0 ? (
          products?.map((product) => {
            return (
              <ProductCard
                key={product.productID}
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
  );
}

export default memo(ProductListComponent);
