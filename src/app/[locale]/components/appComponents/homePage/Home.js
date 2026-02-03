"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { useCallback, useEffect, useState } from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
  getSupermarket,
  getSupermarketProduct,
} from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import VisitFeaturedProduct from "./VisitFeaturedProduct";
import { LIMIT, ROUTES, SUPERMARKET_TYPE } from "@/app/utils/Constant";
import BannerListCom from "./BannerList";
import HomeCategory from "./HomeCategory";
import SuperMarketList from "./SuperMarketList";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useDispatch, useSelector } from "react-redux";
import {
  updateCartCount,
  updateWishlistCount,
} from "@/app/redux/slices/authSlice";
import homeWrapper from "@/app/authWrapper/homeWrapper";
import { getCookie } from "cookies-next";
import { useRouter } from "@/i18n/routing";

//---------function for Home component ----------
function Home() {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const dispatch = useDispatch();
  const isAuthenticated = getCookie("isAuthenticated");
  const authData = useSelector((state) => state?.auth);
  const [supermarketListData, setSupermarketListData] = useState({});
  const [comboListData, setComboListData] = useState({});
  const [supermarketProductList, setSupermarketProductList] = useState({
    data: [],
    totalRecord: "",
  });
  const [comboProductList, setComboProductList] = useState({
    data: [],
    totalRecord: "",
  });
  const limit = LIMIT.LIMIT_DATA;
  const [recentProductList, setRecentProductList] = useState([]);
  const [featuredProductList, setFeaturedProductList] = useState([]);
  const [limitedProduct, setLimitedOffer] = useState([]);
  const [promotedProductList, setPromotedProductList] = useState([]);

  useEffect(() => {
    // Check if the user came from the switch profile action
    if (sessionStorage.getItem("restrictBackButton") === "true") {
      // Overwrite history to prevent back navigation
      window.history.replaceState(null, "", window.location.href);
      window.history.pushState(null, "", window.location.href);

      const handleBackButton = (event) => {
        event.preventDefault();
        window.history.pushState(null, "", window.location.href);
      };

      // Listen to browser back button event
      window.addEventListener("popstate", handleBackButton);

      return () => {
        // Remove event listener when user leaves
        window.removeEventListener("popstate", handleBackButton);
        // sessionStorage.removeItem("restrictBackButton"); // Remove flag on page exit
      };
    }
  }, []);

  //========== function for get product list api============
  const fetchProducts = useCallback(
    async (categoryID, supermarketType, isFeaturedRequest = false) => {
      const userID = authData?.userInfo?.user_detail?.userID || 0;
      const params = {
        limit,
        offset: 0,
        userID: userID,
        searchTerm: "",
        sort: "",
        category: isFeaturedRequest ? "" : categoryID,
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
        page_type: "0",
        ...(isFeaturedRequest
          ? {
              is_featured: "1",
              is_promoted: "1",
              is_offer: "1",
            }
          : { supermarket: "1" }),
      };

      try {
        // setLoading(true);
        const data = await getSupermarketProduct(params);

        if (data?.status_code == STATUS_CODES.SUCCESS) {
          if (isFeaturedRequest) {
            setFeaturedProductList(data?.data?.feature_product_list);
            setLimitedOffer(data?.data?.offer_product_list);
            setRecentProductList(data?.data?.recentProductList);
            setPromotedProductList(data?.data?.promote_product_list);
          } else {
            const supermarketListData = data?.data?.product_list || null;
            if (supermarketListData) {
              const limitedSupermarketList = supermarketListData.slice(0, 8);
              if (supermarketType === SUPERMARKET_TYPE.SUPERMARKET) {
                setSupermarketProductList({
                  data: limitedSupermarketList,
                  totalRecord: supermarketListData.length,
                });
              } else if (supermarketType === SUPERMARKET_TYPE.COMBO) {
                setComboProductList({
                  data: limitedSupermarketList,
                  totalRecord: supermarketListData.length,
                });
              }
            }
          }
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, limit, authData?.userInfo?.user_detail?.userID]
  );

  //========function to get supermarket list api=========
  const getSupermarketList = useCallback(
    async (supermarketType) => {
      try {
        // setLoading(true);
        const response = await getSupermarket(supermarketType);
        if (response.status_code == STATUS_CODES.SUCCESS) {
          if (supermarketType === SUPERMARKET_TYPE.SUPERMARKET) {
            setSupermarketListData(response?.data?.supermarket);
          } else if (supermarketType === SUPERMARKET_TYPE.COMBO) {
            setComboListData(response?.data?.supermarket);
          }
          const categoryID = response?.data?.supermarket?.categoryID;
          if (categoryID) {
            await fetchProducts(categoryID, supermarketType);
          }
          setLoading(false);
        }
      } catch (error) {
        console.error("Error fetching supermarket list:", error);
        setLoading(false);
      }
    },
    [setLoading, fetchProducts]
  );

  // function for view all product
  const handleViewFeaturedClick = () => {
    router.push(ROUTES.FEATURED_PRODUCT_LIST);
  };

  // function for view all product
  const handleViewLimitedClick = () => {
    router.push(ROUTES.LIMITED_PRODUCT_LIST);
  };

  useEffect(() => {
    const fetchAllData = async () => {
      // setLoading(true);
      try {
        await Promise.all([
          getSupermarketList(SUPERMARKET_TYPE.SUPERMARKET),
          getSupermarketList(SUPERMARKET_TYPE.COMBO),
          fetchProducts("", SUPERMARKET_TYPE.SUPERMARKET, true),
        ]);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [fetchProducts, getSupermarketList, setLoading]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(updateCartCount());
      dispatch(updateWishlistCount());
    }
  }, [isAuthenticated, dispatch]);

  const isNotAnyProduct = () => {
    return (
      !supermarketProductList?.data?.length &&
      !comboProductList?.data?.length &&
      !recentProductList?.length &&
      !promotedProductList?.length &&
      !limitedProduct?.length &&
      !featuredProductList?.length
    );
  };

  return (
    <div className="commonPadding commonTopSpace">
      <BannerListCom />
      <HomeCategory />
      <SuperMarketList
        title={supermarketProductList?.data?.length > 0 ? t("SUPERMARKET") : ""}
        supermarketListData={supermarketListData}
        productListData={supermarketProductList}
        setSupermarketProductList={setSupermarketProductList}
        route={ROUTES.SUPERMARKET}
      />
      <SuperMarketList
        title={comboProductList?.data?.length > 0 ? t("COMBO") : ""}
        supermarketListData={comboListData}
        productListData={comboProductList}
        setSupermarketProductList={setComboProductList}
        route={ROUTES.COMBO}
      />
      <VisitFeaturedProduct
        heading={recentProductList?.length > 0 ? t("VIEW_HISTORY") : ""}
        title={recentProductList?.length > 0 ? t("LAST_VISIT") : ""}
        featuredProductList={recentProductList}
        showViewAllButton={false}
      />
      <VisitFeaturedProduct
        heading={promotedProductList?.length > 0 ? t("FOR_YOU") : ""}
        title={promotedProductList?.length > 0 ? t("PROMOTED_PRODUCT") : ""}
        featuredProductList={promotedProductList}
        showViewAllButton={promotedProductList.length > 0}
      />

      <VisitFeaturedProduct
        heading={limitedProduct?.length > 0 ? t("FOR_YOU") : ""}
        title={limitedProduct?.length > 0 ? t("LIMITED_OFFER") : ""}
        featuredProductList={limitedProduct}
        showViewAllButton={limitedProduct.length > 0}
        handleViewFeaturedClick={handleViewLimitedClick}
      />

      <VisitFeaturedProduct
        heading={featuredProductList?.length > 0 ? t("FOR_YOU") : ""}
        title={featuredProductList?.length > 0 ? t("TOP_FEATURED_PRODUCT") : ""}
        featuredProductList={featuredProductList}
        showViewAllButton={featuredProductList.length > 0}
        handleViewFeaturedClick={handleViewFeaturedClick}
      />

      {isAuthenticated && isNotAnyProduct() && (
        <div className="text-center text-[25px] font-medium p-5 mb-12">
          {t("NO_PRODUCT_FOUND_FOR_YOUR_SELECTED_PROVINCE")}
        </div>
      )}
    </div>
  );
}

export default homeWrapper(Home);
