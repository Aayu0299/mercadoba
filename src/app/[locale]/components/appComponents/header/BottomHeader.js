"use client";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import {
  guestHeaderData,
  sellerHeaderData,
  buyerHeaderData,
} from "../../commonComponents/MockData";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import Image from "next/image";
import { images } from "../../commonComponents/Images";
import { useDispatch, useSelector } from "react-redux";
import { getCookie } from "cookies-next";
import { useCallback, useEffect, useState } from "react";
import { getCategoryList, productCartCount } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import {
  setCartCount,
  setSelectedCategories,
} from "@/app/redux/slices/authSlice";
import { icons } from "../../commonComponents/Icons";
import Category from "./Category";

//----------------function for bottom header---------------
export default function BottomHeader() {
  const isAuthenticated = getCookie("isAuthenticated");
  const t = useTranslations();
  const router = useRouter();
  const pathname = usePathname("");
  const authData = useSelector((state) => state?.auth);
  const roll = authData?.userInfo?.user_detail?.user_type;
  const cartCount = useSelector((state) => state.auth.cartCount);
  const { selectedCategories } = useSelector((state) => state.auth);
  const hasSelectedCategories = selectedCategories?.length > 0;

  const dispatch = useDispatch();

  const [showCategory, setShowCategory] = useState(null);
  const [categories, setCategories] = useState([]);

  // function for updated wishlist count
  const getProductCartCount = useCallback(async () => {
    try {
      const response = await productCartCount();
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(setCartCount(response?.data?.cart_count));
      }
    } catch (error) {}
  }, [dispatch]);

  useEffect(() => {
    isAuthenticated && getProductCartCount();
  }, [getProductCartCount, isAuthenticated]);

  const getCartList = async () => {
    router.push(ROUTES.MY_CARTLIST);
  };

  // function for get category list api
  // useEffect(() => {
  //   const fetchCategoryList = async () => {
  //     try {
  //       const response = await getCategoryList();
  //       setCategories(response?.data?.category);
  //     } catch (error) {
  //       console.error("Error fetching categories:", error);
  //     }
  //   };

  //   fetchCategoryList();
  // }, []);

  // useEffect(() => {
  //   dispatch(setSelectedCategories([]));
  // }, [dispatch, isAuthenticated]);

  return (
    <div className="bg-white relative shadow-boxShad pr-3">
      <div className="commonPadding overflow-x-scroll sm:overflow-x-hidden scrollbar-hide">
        {/* {/ guest user /} */}
        {!isAuthenticated && (
          <nav className="flex gap-[20px]">
            {!pathname.startsWith("/product-detail") ? (
              <>
                {guestHeaderData(t).map((item, index) => (
                  <div
                    key={index}
                    // onMouseEnter={() =>
                    //   setShowCategory(item.text === t("CATEGORY"))
                    // }
                    // onMouseLeave={() => setShowCategory(null)}
                    className="pt-[20px] pb-[20px]"
                  >
                    <Link
                      key={index}
                      href={item.link}
                      className={`relative text-[clamp(14px,_3vw,_18px)] pt-[20px] pb-[20px] font-medium ${
                        pathname === item.link
                          ? 'text-darkBlue after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[72%] after:h-[3px] after:bg-navy after:rounded-[10px]'
                          : "text-lightBlack"
                      }`}
                    >
                      {item.text}
                      {/* {item.text === t("CATEGORY") && hasSelectedCategories && (
                        <span className="absolute top-5 -right-2 w-2 h-2 bg-darkRed rounded-full"></span>
                      )} */}
                    </Link>

                    {/* {showCategory && item.text === t("CATEGORY") && (
                      <div className="absolute sm:left-16 md:left-24 lg:left-40  mt-4 w-[200px] sm:w-[280px] h-auto bg-[#464646] text-white text-sm rounded-[5px] shadow-lg z-50">
                        <Category categories={categories} />
                      </div>
                    )} */}
                  </div>
                ))}
              </>
            ) : (
              <icons.FaArrowLeft
                onClick={() => router.back()}
                className="p-[9px] w-[40px] h-[40px] my-[12px] md:mt-[18px] text-[20px] bg-[#6265ac2b] rounded-[50%] text-darkBlue cursor-pointer"
              />
            )}
          </nav>
        )}

        {/* {/ seller user /} */}
        {isAuthenticated && roll == USER_TYPE.SELLER && (
          <nav className="flex gap-[20px] sm:justify-end overflow-x-scroll flex-nowrap whitespace-nowrap scrollbar-hide">
            {sellerHeaderData(t).map((item, index) => {
              const isDisabled =
                pathname === ROUTES.SELLER_SWITCH_PROFILE ||
                pathname === ROUTES.SELLER_EMAIL_VERIFY ||
                pathname === ROUTES.SELLER_NUMBER_VERIFY ||
                pathname === ROUTES.SELLER_ADD_BUSINESS;
              return (
                <Link
                  key={index}
                  // href={item.link}
                  href={isDisabled ? "#" : item.link}
                  className={`relative text-[clamp(14px,_3vw,_18px)] pt-[20px] pb-[20px] font-medium ${
                    pathname === item.link
                      ? 'text-darkBlue after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[72%] after:h-[3px] after:bg-navy after:rounded-[10px]'
                      : "text-lightBlack"
                  } ${isDisabled ? "pointer-events-none text-gray-400" : ""}`}
                  onClick={(e) => {
                    if (isDisabled) {
                      e.preventDefault();
                    }
                  }}
                >
                  {item.text}
                </Link>
              );
            })}
          </nav>
        )}

        {/* {/ buyer user /} */}
        {isAuthenticated && roll == USER_TYPE.BUYER && (
          <div>
            <div className="flex justify-between items-center">
              <nav className="flex gap-[13px] sm:gap-[20px] w-full overflow-x-scroll scrollbar-hide">
                {!pathname.startsWith("/product-detail") ? (
                  <>
                    {buyerHeaderData(t).map((item, index) => (
                      <div
                        key={index}
                        // onMouseEnter={() =>
                        //   setShowCategory(item.text === t("CATEGORY"))
                        // }
                        // onMouseLeave={() => setShowCategory(null)}
                        className="pt-[20px] pb-[20px]"
                      >
                        <Link
                          key={index}
                          href={item.link}
                          className={`relative md:text-[clamp(14px,_3vw,_18px)] pb-[20px] font-medium text-[12px] ${
                            pathname === item.link
                              ? 'text-darkBlue after:content-[""] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-[72%] after:h-[3px] after:bg-navy after:rounded-[10px]'
                              : "text-lightBlack"
                          }`}
                        >
                          {item.text}
                          {/* {item.text === t("CATEGORY") &&
                            hasSelectedCategories && (
                              <span className="absolute top-0 -right-2 w-2 h-2 bg-darkRed rounded-full"></span>
                            )} */}
                        </Link>
                        {/* {showCategory && item.text === t("CATEGORY") && (
                          <div className="absolute sm:left-16 md:left-24 lg:left-40  mt-4 w-[200px] sm:w-[280px] h-auto bg-[#464646] text-white text-sm rounded-[5px] shadow-lg z-50">
                            <Category categories={categories} />
                          </div>
                        )} */}
                      </div>
                    ))}
                  </>
                ) : (
                  <icons.FaArrowLeft
                    onClick={() => router.back()}
                    className="p-[9px] w-[40px] h-[40px] my-[12px] md:mt-[18px] text-[20px] bg-[#6265ac2b] rounded-[50%] text-darkBlue cursor-pointer"
                  />
                )}
              </nav>

              <div className="relative cursor-pointer" onClick={getCartList}>
                <Image
                  src={images.cart}
                  alt="fire"
                  className="w-[45px] h-[45px] object-cover smallmobile:ml-[8px]"
                />
                {cartCount > 0 && (
                  <span className="absolute top-[-3px] right-[-2px] text-[12px] bg-[#ffbd00] border border-topGray rounded-full h-[18px] leading-[18px] text-black font-semibold min-w-[18px] text-center px-[5px]">
                    {cartCount}
                  </span>
                )}
              </div>
            </div>
            <h6 className="hidden md:block text-[12px] font-medium leading-[1.2] text-end mr-[10px] pb-[6px] -mt-[5px]">
              {t("CART")}
            </h6>
          </div>
        )}
      </div>
    </div>
  );
}
