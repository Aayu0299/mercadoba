"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { images } from "../../commonComponents/Images";
import styles from "./TopHeader.module.css";
import { icons } from "../../commonComponents/Icons";
import LanguageChange from "./LanguageChange";
import HeaderIcons from "./HeaderIcons";
import { useDispatch, useSelector } from "react-redux";
import { deleteCookie, getCookie } from "cookies-next";
import LocationModal from "./LocationModal";
import ReferralCodeModal from "./ReferralCodeModal";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import {
  handleLogout,
  headerSearchProduct,
} from "@/app/redux/slices/authSlice";
import debounce from "lodash.debounce";

//----------------function for top header---------------
export default function TopHeader() {
  const isAuthenticated = getCookie("isAuthenticated");
  const authData = useSelector((state) => state?.auth);
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useDispatch();
  const pathname = usePathname("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const roll = authData?.userInfo?.user_detail?.user_type;
  const province = authData?.userInfo?.user_detail?.province;
  const userInfo = useSelector((state) => state.auth.userInfo);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      dispatch(handleLogout());
      deleteCookie("userData");
      deleteCookie("userResponse");
    }
  }, [isAuthenticated, dispatch]);

  // Function to handle modal visibility after API success
  const openSuccessModal = () => {
    setShowModal(true);
  };

  const closeSuccessModal = () => {
    setShowModal(false);
    window.location.reload();
  };

  // useEffect to handle modal visibility on the first render
  useEffect(() => {
    if (roll === USER_TYPE.BUYER && (province === "" || province === null)) {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
  }, [roll, province]);

  // Functions to open and close the modal
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const debouncedSearch = useMemo(() => {
    return debounce((newSearchTerm) => {
      // Only handle non-empty search terms in debounce
      dispatch(headerSearchProduct(newSearchTerm));

      if (isAuthenticated && roll === USER_TYPE.SELLER) {
        router.push(ROUTES.SELLER_MY_PRODUCTS);
      } else {
        router.push(ROUTES.SHOP);
      }
    }, 500);
  }, [isAuthenticated, roll, router, dispatch]);

  const handleSearchChange = (e) => {
    const value = e.target.value;

    // Prevent user from starting input with a space
    if (value.length === 1 && value === " ") {
      return;
    }

    setSearchTerm(value);

    const trimmed = value.trim();

    // If input is empty after trimming, cancel search and redirect
    if (trimmed === "") {
      debouncedSearch.cancel(); // Cancel any pending search calls
      dispatch(headerSearchProduct("")); // Clear Redux search

      // Conditional redirect based on authentication and role
      if (isAuthenticated && roll === USER_TYPE.SELLER) {
        router.push(ROUTES.SELLER_MY_PRODUCTS);
      } else {
        router.push(ROUTES.SHOP);
      }

      return;
    }

    // Only perform search if first character is not a space
    if (!value.startsWith(" ")) {
      debouncedSearch(trimmed);
    }
  };

  useEffect(() => {
    if (pathname != ROUTES.SHOP && pathname != ROUTES.SELLER_MY_PRODUCTS) {
      setSearchTerm("");
      dispatch(headerSearchProduct(""));
    }
  }, [dispatch, pathname]);

  return (
    <div className="bg-[linear-gradient(45deg,_#745c9f,_#a9417b)] ">
      <div className={styles.exampleCls}>
        <div className="flex minDesktop:justify-between minDesktop:w-full">
          <div className="w-[100%] max-w-[137px]">
            <Link
              href={
                roll === USER_TYPE.BUYER
                  ? ROUTES.HOME
                  : roll === USER_TYPE.SELLER
                  ? ROUTES.SELLER_NEW_ORDER
                  : ROUTES.HOME
              }
            >
              <Image
                src={images.logo}
                alt="Logo"
                className="w-full"
                layout="responsive"
                priority
              />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="desktop:hidden">
            <button
              onClick={toggleSidebar}
              className="focus:outline-none"
              aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {!isSidebarOpen && (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="white"
                  viewBox="0 0 24 24"
                  xmlns="https://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>

          {isAuthenticated &&
            roll === USER_TYPE.BUYER &&
            province !== "" &&
            province !== null && (
              <div
                className="text-white font-medium  ml-[25px] flex minDesktop:hidden cursor-pointer"
                onClick={openModal}
              >
                <icons.MdLocationOn className="mr-[10px] mt-1 w-[20px]" />
                <div className="flex flex-col">
                  <p className="mr-[10px] text-[clamp(10px,_3vw,_17px)] truncate-20">
                    {t("DELIVER")} {userInfo?.user_detail?.province_name}{" "}
                  </p>

                  <p className="mr-[10px] text-[clamp(10px,_3vw,_17px)] truncate-20">
                    {userInfo?.user_detail?.municipalities_name}{" "}
                  </p>
                </div>
              </div>
            )}
        </div>
        <div className="flex-[1] max-w-[380px] mx-[auto] my-[0] relative minDesktop:hidden">
          <icons.IoIosSearch className="text-[24px] text-lightGrayies absolute top-[13px] left-3" />
          <input
            type="text"
            placeholder={t("SEARCH_PRODUCT")}
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full max-w-[380px] text-[#9a9a9a] pl-[55px] pr-[15px] h-[50px] rounded-[10px] shadow-searchBox focus:outline-none placeholder:pt-1 placeholder:text-[clamp(14px,_3vw,_18px)] placeholder:text-[#887f7f] placeholder:font-normal"
          />
        </div>
        <div className="minDesktop:hidden flex items-center">
          <div className="flex items-center mr-[20px]">
            <Image src={images.fire} alt="fire" className="mr-[8px] w-[35px]" />
            <p className="text-white font-medium text-[clamp(13px,_3vw,_16px)]">
              {t("DISCOUNT_TEXT")}
            </p>
            <Image
              src={images.discount}
              alt="discount"
              className="ml-[8px] w-[35px]"
            />
          </div>
          {/* header icons */}
          <HeaderIcons
            roll={roll}
            isAuthenticated={isAuthenticated}
            toggleSidebar={toggleSidebar}
          />

          {/* language change */}
          <LanguageChange />
        </div>
      </div>
      <div className="px-[5%] sm:px-[3%] xl:px-[10%] desktop:hidden">
        <div className="w-full mx-[auto] my-[0] relative pb-[10px]">
          <icons.IoIosSearch className="text-[24px] text-lightGrayies absolute top-[13px] left-3" />
          <input
            type="text"
            placeholder={t("SEARCH_PRODUCT")}
            // value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-[45px] h-[50px] text-[#9a9a9a] rounded-[10px] pr-[15px] shadow-searchBox focus:outline-none placeholder:pt-1 placeholder:text-[clamp(14px,_3vw,_18px)] placeholder:text-[#9a9a9a] placeholder:font-normal"
          />
        </div>
      </div>

      {/* Sidebar */}
      {isSidebarOpen && (
        <div
          className={`fixed inset-0 z-[10] bg-[linear-gradient(45deg,_#745c9f,_#a9417b)] w-[300px] transform ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } transition-transform duration-300 ease-in-out desktop:hidden`}
        >
          <div className="p-6">
            <div className="text-white mb-4 flex items-center justify-between">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="white"
                viewBox="0 0 24 24"
                xmlns="https://www.w3.org/2000/svg"
                onClick={toggleSidebar}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <LanguageChange />

            {isAuthenticated &&
              roll === USER_TYPE.BUYER &&
              province !== "" &&
              province !== null && (
                <div
                  className="text-white mt-[20px] mb-[20px] font-medium flex cursor-pointer"
                  onClick={openModal}
                >
                  <icons.MdLocationOn className="mr-[10px] mt-1 w-[20px]" />
                  <div className="flex flex-col">
                    <p className="mr-[10px] text-[clamp(10px,_3vw,_17px)] truncate-20">
                      {t("DELIVER")} {userInfo?.user_detail?.province_name}{" "}
                    </p>
                    <p className="mr-[10px] text-[clamp(10px,_3vw,_17px)] truncate-20">
                      {userInfo?.user_detail?.municipalities_name}{" "}
                    </p>
                  </div>
                </div>
              )}

            <div className="minDesktop:flex-col minDesktop:mt-[20px]">
              <div className="flex items-center mr-[20px]">
                <Image
                  src={images.fire}
                  alt="fire"
                  className="mr-[8px] w-[25px]"
                />
                <p className="text-white font-medium text-[13px]">
                  {t("DISCOUNT_TEXT")}
                </p>
                <Image
                  src={images.discount}
                  alt="discount"
                  className="ml-[8px] w-[25px]"
                />
              </div>

              {/* header icons */}
              <HeaderIcons
                roll={roll}
                isAuthenticated={isAuthenticated}
                toggleSidebar={toggleSidebar}
                isSidebarOpen={isSidebarOpen}
              />
            </div>
          </div>
        </div>
      )}

      {/* modal for location choose */}
      {isModalOpen && (
        <LocationModal
          isModalOpen={isModalOpen}
          closeModal={closeModal}
          province={province}
          roll={roll}
          openSuccessModal={openSuccessModal}
        />
      )}

      {showModal && (
        <ReferralCodeModal
          showModal={showModal}
          closeSuccessModal={closeSuccessModal}
        />
      )}
    </div>
  );
}
