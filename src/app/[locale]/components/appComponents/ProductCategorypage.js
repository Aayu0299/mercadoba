"use client";

import {
  addProductCart,
  addProductWishlist,
  getProductList,
  productWishlistCount,
  removeProductCart,
} from "@/app/services/APIClient";
import ProductCard from "../commonComponents/ProductCard";
import NoDatafound from "../commonComponents/NoDatafound";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "use-intl";
import { getCookie } from "cookies-next";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useRouter } from "@/i18n/routing";
import { LIMIT, ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { formatCategoryNameForDisplay } from "../commonComponents/formateName";
import { setWishCount, updateCartCount } from "@/app/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";

const ProductCategorypage = ({ slug }) => {
  const t = useTranslations();
  const isAuthenticated = getCookie("isAuthenticated");
  const authData = useSelector((state) => state?.auth);
  const router = useRouter();
  const dispatch = useDispatch();
  const productID = slug?.[1] ?? null;
  const categoryName = slug?.[0] ?? null;
  const formattedCategoryName = formatCategoryNameForDisplay(categoryName);
  const { setLoading } = useLoader();
  const [products, setProducts] = useState([]);
  const [isInCart, setIsInCart] = useState(false);
  const [cartID, setCartID] = useState("");
  const [offset, setOffset] = useState(0);
  const [cartStatus, setCartStatus] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isPaginate, setIsPaginate] = useState(1);

  const limit = LIMIT.LIMIT_DATA;

  useEffect(() => {
    const initialStatus = {};
    products?.forEach((product) => {
      initialStatus[product.productID] = {
        is_cart: product.is_cart === "1",
        cartID: product.cartItemID || null,
      };
    });
    setCartStatus(initialStatus);
  }, [products]);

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
              is_wishlist: product?.is_wishlist === "0" ? "1" : "0",
            };
          }
          return product;
        });
        setProducts(updatedProducts);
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

  const handleRemoveProductCart = async (product) => {
    const cartID = cartStatus[product.productID]?.cartID;
    if (!isAuthenticated) {
      router.push(ROUTES.LOGIN);
      return;
    }
    if (!cartID) {
      console.error(t("NO_CART"));
      return;
    }
    try {
      setLoading(true);
      const response = await removeProductCart(cartID);

      if (response.status_code == STATUS_CODES.SUCCESS) {
        setCartStatus((prev) => ({
          ...prev,
          [product?.productID]: {
            is_cart: false,
            cartID: null,
          },
        }));
        setIsInCart(false);
        setCartID("");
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

  const fetchProducts = useCallback(
    async (offset) => {
      const userID = authData?.userInfo?.user_detail?.userID || 0;
      const params = {
        limit: limit,
        offset: offset,
        userID: userID ? userID : 0,
        searchTerm: "",
        sort: "",
        category: productID || 0,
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
        supermarket: "0",
      };
      try {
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
          setProducts((prevProducts) =>
            offset === 0
              ? data?.data?.product_list
              : [...prevProducts, ...data?.data?.product_list]
          );
        }

        setLoading(false);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
        setIsLoading(false);
      }
    },
    [limit, setLoading, productID, authData?.userInfo?.user_detail?.userID]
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

  const handleLoadMore = () => {
    if (isLoading) return;
    setOffset((prevOffset) => prevOffset + limit);
  };

  return (
    <div className="commonPadding commonTopSpace">
      <div className="mb-10">
        <h3 className="text-[22px] font-medium text-darkViolet text-center mb-2">
          {formattedCategoryName}
        </h3>
        <div className="border-b-[3px] border-darkViolet w-full max-w-[30px] text-center mx-auto"></div>
      </div>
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
                // isInCart={isInCart}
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
};

export default ProductCategorypage;
