"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getSupermarketCategory,
  getSupermarketCategoryKey,
} from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import BannerComponent from "../commonComponents/BannerComponent";
import ProductListComponent from "../commonComponents/ProductListComponent";
import { icons } from "../commonComponents/Icons";
import HomeCategory from "./homePage/HomeCategory";

export default function SupermarketPage() {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const dropdownRef = useRef(null);
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [isAllSelected, setIsAllSelected] = useState(false);

  // const toggleDropdown = () => {
  //   setIsOpen(!isOpen);
  // };

  const handleCategoryToggle = (categoryID) => {
    const updatedSelectedCategories = new Set(selectedCategories);
    if (updatedSelectedCategories.has(categoryID)) {
      updatedSelectedCategories.delete(categoryID);
    } else {
      updatedSelectedCategories.add(categoryID);
    }
    setSelectedCategories(updatedSelectedCategories);

    // Check all categories are selected or not
    if (updatedSelectedCategories.size === categories.length) {
      setIsAllSelected(true);
    } else {
      setIsAllSelected(false);
    }
  };

  const handleSelectAllToggle = () => {
    if (isAllSelected) {
      setSelectedCategories(new Set());
    } else {
      const allCategoryIDs = categories?.map((category) => category.categoryID);
      setSelectedCategories(new Set(allCategoryIDs));
    }
    setIsAllSelected(!isAllSelected);
  };

  const removeSelectedCategory = (categoryID) => {
    const updatedSelection = new Set(selectedCategories);
    updatedSelection.delete(categoryID);
    setSelectedCategories(updatedSelection);
  };

  // function for get category list api
  const getCategoryList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getSupermarketCategory();
      setCategories(response?.data?.category);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getCategoryList();
  }, [getCategoryList]);

  // Close dropdown if clicked outside
  // useEffect(() => {
  //   const handleClickOutside = (event) => {
  //     if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
  //       setIsOpen(false); // Close the dropdown if clicked outside
  //     }
  //   };
  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => {
  //     document.removeEventListener("mousedown", handleClickOutside);
  //   };
  // }, []);

  return (
    <div className="commonPadding commonTopSpace">
      {/* Dropdown */}
      {/* <div className="relative w-auto sm:w-[350px] mx-[15px]" ref={dropdownRef}>
        <button
          type="button"
          onClick={toggleDropdown}
          className="w-full min-h-[49px] py-[6px] text-[14px] font-normal text-grey px-[10px] border border-whitesh rounded-[8px] text-left cursor-pointer"
        >
          <div className="flex !justify-between items-center pr-4">
            <div className="flex flex-wrap">
              {isAllSelected ? (
                // When "Select All" is checked, show SELECT text
                <span className="bg-navyBlue text-white mb-1 text-[14px] font-normal rounded-[2px] py-[4px] px-[5px] flex items-center">
                  {t("SELECT")}
                </span>
              ) : selectedCategories.size > 0 ? (
                // Display selected categories
                Array.from(selectedCategories)
                  .slice(0, 2)
                  .map((id) => {
                    const category = categories.find(
                      (cat) => cat.categoryID === id
                    );
                    return (
                      <span
                        key={category.categoryID}
                        className="bg-navyBlue text-white mb-1 text-[14px] font-normal rounded-[2px] py-[4px] px-[5px] flex items-center"
                        style={{
                          border: "1px solid navyBlue",
                          marginRight: "4px",
                          wordBreak: "break-all",
                        }}
                      >
                        {category.name}
                        <icons.RxCross2
                          size={16}
                          className="ml-1 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSelectedCategory(category.categoryID);
                          }}
                        />
                      </span>
                    );
                  })
              ) : (
                <span>{t("SELECT_CATEGORY")}</span>
              )}
            </div>

            {selectedCategories.size > 2 && (
              <span className="text-[14px] text-grey">
                +{selectedCategories.size - 2}
              </span>
            )}
          </div>
          <icons.IoMdArrowDropdown
            size={28}
            className="absolute text-lightGray right-1 top-1/2 transform -translate-y-1/2"
          />
        </button>

        {isOpen && (
          <div
            className="absolute pt-[6px] left-0 mt-[10px] w-full max-h-[250px] overflow-auto bg-white border border-gress rounded-[3px] shadow-md z-10"
            style={{ boxShadow: "0 1px 5px #959595" }}
          >
            <label className="flex items-center py-[6px] px-[10px] cursor-pointer border-b border-gress">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={handleSelectAllToggle}
                className="mr-4 checkbox flex-shrink-0 w-5 h-5"
              />
              {isAllSelected ? t("UN_SELECT") : t("SELECT")}
            </label>

            {categories?.map((category) => (
              <label
                key={category.categoryID}
                className={`flex items-center py-[6px] px-[10px] cursor-pointer ${
                  category.categoryID === "all" ? "border-b border-gray" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.has(category.categoryID)}
                  onChange={() => handleCategoryToggle(category.categoryID)}
                  className="mr-4 checkbox flex-shrink-0 w-5 h-5"
                />
                <span className="break-words">{category.name}</span>
              </label>
            ))}
          </div>
        )}
      </div> */}

      <BannerComponent />

      <HomeCategory />

      <ProductListComponent
        selectedCategories={selectedCategories}
        getCategoryKey={getSupermarketCategoryKey}
      />
    </div>
  );
}
