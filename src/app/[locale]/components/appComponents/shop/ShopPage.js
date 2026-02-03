"use client";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import Slider from "@mui/material/Slider";
import styles from "./ShopPage.module.css";
import {
  conditionOptions,
  sortProductOptions,
  ratingOptionList,
  arrivalOptionsList,
  discountOptionList,
} from "../../commonComponents/MockData";
import ProductCard from "../../commonComponents/ProductCard";
import { useLoader } from "@/app/contexts/LoaderContext";
import NoDatafound from "../../commonComponents/NoDatafound";
import { getCookie } from "cookies-next";
import {
  addProductCart,
  addProductWishlist,
  getProductList,
  getTransitList,
  productWishlistCount,
  removeProductCart,
} from "@/app/services/APIClient";
import { LIMIT, ROUTES } from "@/app/utils/Constant";
import {
  headerSearchProduct,
  setWishCount,
  updateCartCount,
} from "@/app/redux/slices/authSlice";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "@/i18n/routing";
import { debounce } from "lodash";
import HomeCategory from "../homePage/HomeCategory";

//---------function for shop component ----------
export default function ShopPage() {
  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();
  const { setLoading } = useLoader();

  const authData = useSelector((state) => state?.auth);
  const { sellerSearchProduct } = useSelector((state) => state.auth);
  const { selectedCategories } = useSelector((state) => state.auth);

  const [openSection, setOpenSection] = useState({
    first: true,
    second: false,
    third: false,
    fourth: false,
    fifth: false,
    sixth: false,
  });

  const [price, setPrice] = useState(["", ""]);
  const [showPrice, setShowPrice] = useState(["", ""]);
  const [selectedDays, setSelectedDays] = useState("");
  const [warranty, setWarranty] = useState("");
  const [selectedDiscount, setSelectedDiscount] = useState("");
  const [selectedArrival, setSelectedArrival] = useState("");
  const [selectedRating, setSelectedRating] = useState("");
  const [selectedSort, setSelectedSort] = useState("");
  const [selectCondition, setSelectCondition] = useState("");
  const isAuthenticated = getCookie("isAuthenticated");
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [totalRecords, setTotalRecords] = useState("");
  const [offset, setOffset] = useState(0);
  const limit = LIMIT.LIMIT_DATA;
  const condition = conditionOptions(t);
  const sortOptions = sortProductOptions(t);
  const discountOptions = discountOptionList(t);
  const arrivalOptions = arrivalOptionsList(t);
  const ratingOptions = ratingOptionList(t);
  const [cartStatus, setCartStatus] = useState({});
  const [transitList, setTransitList] = useState([]);
  const [isPaginate, setIsPaginate] = useState(1);

  //------Handle days changes for product delivery---------
  const handleCheckboxChange = (id) => {
    const idsArray = selectedDays ? selectedDays.split(",").map(Number) : [];

    if (idsArray.includes(id)) {
      // Remove the ID if it's already selected
      const updatedArray = idsArray.filter((boxId) => boxId !== id);
      setSelectedDays(updatedArray.join(","));
    } else {
      // Add the ID if it's not selected
      const updatedArray = [...idsArray, id];
      setSelectedDays(updatedArray.join(","));
    }
  };

  //---------for handle warrenty-------------
  const handleWarrentyChange = (e) => {
    if (e.target.checked) {
      setWarranty(e.target.value);
    } else {
      setWarranty("");
    }
  };

  const toggleSection = (section) => {
    setOpenSection((prevState) => ({
      ...prevState,
      [section]: !prevState[section], // Toggle the section's state
    }));
  };

  // ------function for handle condition--------
  const handleCondition = (event) => {
    const conditionss = event.target.value;
    setSelectCondition(conditionss);
  };

  // Custom slider styles
  const sliderStyles = {
    color: "#c53163",
    "& .MuiSlider-thumb": {
      width: 32,
      height: 32,
      backgroundColor: "white",
      border: "10px solid #c53163",
      "&:hover, &.Mui-focusVisible": {
        boxShadow: "none", // Removes the shadow on hover and focus
      },
    },
    "& .MuiSlider-track": {
      height: 4,
    },
    "& .MuiSlider-rail": {
      backgroundColor: "#d8e0f3",
      height: 4,
    },
    "& .MuiSlider-valueLabel": {
      backgroundColor: "white", // Background color
      color: "#55637d", // Text color
      fontSize: "16px",
      padding: "0.25rem 0.799rem",
    },
    "& .MuiSlider-valueLabel::before": {
      display: "none", // Hide the ::before pseudo-element
    },
  };

  // function for get product list api
  const fetchProducts = useCallback(
    async (offset, priceRange = null) => {
      setIsLoading(true);
      setLoading(true);
      const userID = authData?.userInfo?.user_detail?.userID || 0;

      const searchTerm = sellerSearchProduct || "";

      const params = {
        limit: limit,
        offset: offset,
        userID: userID,
        searchTerm: searchTerm,
        sort: selectedSort,
        category: selectedCategories ? selectedCategories : "",
        size: "",
        color: "",
        condition: selectCondition,
        warranty_applied: warranty,
        rating: selectedRating,
        arrival: selectedArrival,
        discount: selectedDiscount,
        delivery_in: selectedDays,
        province: "",
        brand: "",
        price: priceRange ? `${priceRange[0]}|${priceRange[1]}` : "|",
        deal: "",
        direct_pay: "",
        page_type: "1",
        is_featured: "",
        is_promoted: "",
        is_offer: "",
      };
      try {
        const data = await getProductList(params);
        const prices = data?.data?.min_max_price;
        if (prices) {
          let arr = [];
          arr.push(parseFloat(prices.minPrice));
          arr.push(parseFloat(prices.maxPrice));
          priceRange == null && setPrice(arr);
          setShowPrice(arr);
        }
        if (data?.data?.product_list) {
          if (data?.data?.product_list?.length == 0) {
            setIsPaginate(1);
          } else {
            setIsPaginate(data?.data.product_list?.length % limit);
          }
          setProducts(
            (prevProducts) =>
              offset === 0
                ? data?.data?.product_list // Replace products if offset is 0
                : [...prevProducts, ...data?.data?.product_list] // Append for subsequent offsets
          );
        }
        setLoading(false);
        setIsLoading(false);
      } catch (error) {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [
      limit,
      selectedSort,
      selectedDays,
      selectCondition,
      warranty,
      selectedRating,
      selectedArrival,
      selectedDiscount,
      authData?.userInfo?.user_detail?.userID,
      sellerSearchProduct,
      setLoading,
      selectedCategories,
    ]
  );

  const handlePriceChange = useCallback((event, newValue) => {
    setPrice(newValue); // Update price immediately for smooth UI
  }, []);

  const debouncedFetchProducts = useMemo(() => {
    return debounce((newValue) => {
      fetchProducts(0, newValue);
    }, 300);
  }, [fetchProducts]);

  // ------function for handle sort product--------
  const handleSortChange = (event) => {
    const sortData = event.target.value;
    setSelectedSort(sortData);
  };

  useEffect(() => {
    setProducts([]); // Clear products when the component mounts
    setOffset(0); // Reset offset
    fetchProducts(0); // Fetch the first batch of products
  }, [sellerSearchProduct, fetchProducts]);

  useEffect(() => {
    if (offset > 0) {
      fetchProducts(offset); // Fetch products when offset changes
    }
  }, [offset, sellerSearchProduct, fetchProducts]);

  // const handleLoadMore = () => {
  //   if (!isLoading && products.length < totalRecords) {
  //     setOffset((prevOffset) => prevOffset + limit);
  //   }
  // };

  const handleLoadMore = () => {
    if (isLoading) return;
    setOffset((prevOffset) => prevOffset + limit);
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
          if (product.productID == productID) {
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
      setLoading(false);
    }
  };

  const fetchTransitList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getTransitList();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setTransitList(response?.data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    fetchTransitList();
  }, [fetchTransitList]);

  // function for updated wishlist count
  const getProductWishCount = useCallback(async () => {
    try {
      const response = await productWishlistCount();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(setWishCount(response?.data?.count));
      }
    } catch (error) {}
  }, [dispatch]);

  useEffect(() => {
    isAuthenticated && getProductWishCount();
  }, [getProductWishCount, isAuthenticated]);

  useEffect(() => {
    const initialStatus = {};
    products?.forEach((product) => {
      initialStatus[product?.productID] = {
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
      58;
      return;
    }
    const formData = new FormData();
    formData.append("product_varint_id", product.productVariantID || "");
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
      } else {
        console.error("Failed to add to cart:", response?.message);
      }
    } catch (error) {
      console.error("Error adding to cart:", error.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {}, []);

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

  const handleClear = () => {
    fetchProducts(0);
    setPrice(["", ""]);
    setShowPrice(["", ""]);
    setSelectedDays("");
    setWarranty("");
    setSelectedDiscount("");
    setSelectedArrival("");
    setSelectedRating("");
    setSelectedSort("");
    setSelectCondition("");
    dispatch(headerSearchProduct(""));
  };

  return (
    <div className="commonPadding commonTopSpace">
      <HomeCategory />
      <div className="grid grid-cols-12 sm:gap-5 desktop:gap-10 mt-5">
        <div className="col-span-12 md:col-span-4 lg:col-span-3">
          <div className="relative w-full mb-[20px]">
            <select className={styles.filterSelect} onChange={handleSortChange}>
              {sortOptions?.length > 0 &&
                sortOptions?.map((item, index) => (
                  <option key={index} value={item.value}>
                    {item.label}
                  </option>
                ))}
            </select>
            <icons.MdArrowDropDown className="absolute right-1 top-1/2 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
          </div>

          {/* Section 1 */}
          {isAuthenticated && (
            <div className={styles.filtetBox}>
              <button
                className={styles.filterButton}
                onClick={() => toggleSection("first")}
              >
                {t("RECEIVED_BY")}
              </button>

              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  openSection.first ? "max-h-screen" : "max-h-0"
                }`}
              >
                <div className={styles.filterInnerBox}>
                  {transitList &&
                    transitList?.map((option, index) => (
                      <label
                        key={option?.id}
                        className={`${styles.filterLabel} ${
                          index === transitList?.length - 1 ? "border-none" : ""
                        }`}
                      >
                        {option?.transit_time}
                        <input
                          type="checkbox"
                          name={`checkbox-${option.id}`}
                          className={styles.filterInput}
                          checked={selectedDays.split(",").includes(option.id)} // Dynamically check the checkbox
                          onChange={() =>
                            handleCheckboxChange(Number(option.id))
                          } // Handle changes
                        />
                      </label>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Section 2 */}
          <div className={styles.filtetBox}>
            <button
              className={styles.filterButton}
              onClick={() => toggleSection("second")}
            >
              {t("Filter_By")}
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openSection.second ? "max-h-screen" : "max-h-0"
              }`}
            >
              <div className="p-4">
                <div className="mb-4">
                  <label
                    htmlFor="itemCondition"
                    className="font-medium text-[14px] mb-[3px] text-blackShade"
                  >
                    {t("ITEM_CONDITION")}
                  </label>

                  <div className="relative w-full mb-4">
                    <select
                      className={styles.filterSelect}
                      value={selectCondition}
                      onChange={handleCondition}
                    >
                      {condition?.length > 0 &&
                        condition?.map((item, index) => (
                          <option key={index} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                    </select>
                    <icons.MdArrowDropDown className="absolute right-1 top-1/2 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
                  </div>
                </div>
                <div className="py-[8px]">
                  <label className={styles.filterLabelBorder}>
                    {t("SELLER_WARRENTY")}
                    <input
                      type="checkbox"
                      value={1}
                      checked={warranty === "1"}
                      onChange={handleWarrentyChange}
                      className={styles.filterInput}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className={styles.filtetBox}>
            <button
              className={styles.filterButton}
              onClick={() => toggleSection("third")}
            >
              {t("FILTER_PRICE")}
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openSection.third ? "max-h-screen" : "max-h-0"
              }`}
            >
              <div className="flex flex-col items-center py-4 mx-[2rem] mt-[20px]">
                <Slider
                  value={price}
                  onChange={handlePriceChange}
                  onChangeCommitted={(_, newValue) =>
                    debouncedFetchProducts(newValue)
                  }
                  valueLabelDisplay="on"
                  min={showPrice[0] || 0}
                  max={showPrice[1] || 1}
                  step={1}
                  sx={sliderStyles}
                />
                <div className="flex justify-between w-full text-greyContent text-[16px] mb-[5px]">
                  <span className="ml-[-4px]">{showPrice[0] || 0}</span>
                  <span className="mr-[-12px]">{showPrice[1] || 1}</span>
                </div>
                <div className="text-[1rem] font-normal leading-normal text-blackShade mb-[20px]">
                  ${price[0]} - ${price[1]}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4 */}
          <div className={styles.filtetBox}>
            <button
              className={styles.filterButton}
              onClick={() => toggleSection("fourth")}
            >
              {t("SELLER_REVIEW")}
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openSection.fourth ? "max-h-screen" : "max-h-0"
              }`}
            >
              <div className={styles.filterInnerBox}>
                {ratingOptions &&
                  ratingOptions?.map((option, index) => (
                    <label
                      key={option.value}
                      className={`${styles.filterLabel} ${
                        index === ratingOptions.length - 1 ? "border-none" : ""
                      }`}
                    >
                      {option.stars ? (
                        <div>
                          <span className="text-orange text-[clamp(22px,_3vw,_15px)]">
                            {option.stars}
                          </span>
                          <span className="text-gray-600 text-[clamp(14px,_3vw,_10px)]">
                            {option.label}
                          </span>
                        </div>
                      ) : (
                        option.label
                      )}
                      <input
                        type="radio"
                        name="rating"
                        value={option.value}
                        checked={selectedRating === option.value}
                        onChange={(e) => setSelectedRating(e.target.value)}
                        className={styles.filterInput}
                      />
                    </label>
                  ))}
              </div>
            </div>
          </div>

          {/* Section 5 */}
          <div className={styles.filtetBox}>
            <button
              className={styles.filterButton}
              onClick={() => toggleSection("fifth")}
            >
              {t("NEW_ARRIVAL")}
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openSection.fifth ? "max-h-screen" : "max-h-0"
              }`}
            >
              <div className={styles.filterInnerBox}>
                {arrivalOptions &&
                  arrivalOptions?.map((option, index) => (
                    <label
                      key={option.value}
                      className={`${styles.filterLabel} ${
                        index === arrivalOptions.length - 1 ? "border-none" : ""
                      }`}
                    >
                      {option.label}
                      <input
                        type="radio"
                        name="arrival"
                        value={option.value}
                        checked={selectedArrival === option.value}
                        onChange={(e) => setSelectedArrival(e.target.value)}
                        className={styles.filterInput}
                      />
                    </label>
                  ))}
              </div>
            </div>
          </div>

          {/* Section 6 */}
          <div className={styles.filtetBox}>
            <button
              className={styles.filterButton}
              onClick={() => toggleSection("sixth")}
            >
              {t("DISCOUNT")}
            </button>
            <div
              className={`overflow-hidden transition-all duration-500 ease-in-out ${
                openSection.sixth ? "max-h-screen" : "max-h-0"
              }`}
            >
              <div className={styles.filterInnerBox}>
                {discountOptions &&
                  discountOptions?.map((option, index) => (
                    <label
                      key={option.value}
                      className={`${styles.filterLabel} ${
                        index === discountOptions.length - 1
                          ? "border-none"
                          : ""
                      }`}
                    >
                      {option.label}
                      <input
                        type="radio"
                        name="discount"
                        value={option.value}
                        checked={selectedDiscount === option.value}
                        onChange={(e) => setSelectedDiscount(e.target.value)}
                        className={styles.filterInput}
                      />
                    </label>
                  ))}
              </div>
            </div>
          </div>

          {/* Clear All Button */}
          <button className={styles.filterClearButton} onClick={handleClear}>
            {t("CLEAR_BUTTON")}
          </button>
        </div>
        <div className="col-span-12 md:col-span-8 lg:col-span-9">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 ">
            {
              products.length > 0
                ? products.map((product, index) => (
                    <ProductCard
                      key={`${product?.productID}_${index}`}
                      product={product}
                      t={t}
                      handleAddToWishlist={handleAddToWishlist}
                      handleAddToCart={handleAddToCart}
                      handleRemoveProductCart={handleRemoveProductCart}
                      cartStatus={cartStatus}
                      showCartButton={true}
                      showCategory={false}
                    />
                  ))
                : !isLoading && <NoDatafound t={t} /> // Show NoDatafound only when not loading
            }
          </div>

          {/* Load More Button */}
          <div className="text-center mt-4">
            {isLoading} {/* Add a spinner */}
            {isPaginate == 0 && !isLoading && (
              <button
                className={`bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded`}
                onClick={handleLoadMore}
              >
                {t("LOAD_MORE")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
