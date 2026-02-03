"use client";

import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { useRouter } from "@/i18n/routing";
import { setSelectedCategories } from "@/app/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";

export default function Category({ categories }) {
  const t = useTranslations();
  const dispatch = useDispatch();
  const router = useRouter();

  const { selectedCategories } = useSelector((state) => state.auth);

  const [activeCategory, setActiveCategory] = useState(null);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState({});

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => setIsMobile(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const navigateToShop = () => {
    const selectedCategoryIDs = Object.keys(selectedSubCategories).filter(
      (key) => selectedSubCategories[key]
    );

    dispatch(setSelectedCategories(selectedCategoryIDs));
    router.push("/shop");
  };

  const handleReset = () => {
    dispatch(setSelectedCategories([]));
    setSelectedSubCategories({});
    router.push("/shop");
  };

  const handleCheckboxChange = (subCategoryID, subCategories) => {
    setSelectedSubCategories((prev) => {
      const newSelection = { ...prev };
      const isChecked = !prev[subCategoryID];

      // Function to toggle all nested subcategories
      const toggleNestedSubcategories = (subList, checked) => {
        subList.forEach((sub) => {
          newSelection[sub.categoryID] = checked;
          if (sub.sub_category?.length > 0) {
            toggleNestedSubcategories(sub.sub_category, checked);
          }
        });
      };

      // Toggle the selected subcategory
      newSelection[subCategoryID] = isChecked;

      // If it's being checked, check all its subcategories
      if (subCategories?.length > 0) {
        toggleNestedSubcategories(subCategories, isChecked);
      }

      return newSelection;
    });
  };

  const toggleExpand = (categoryID) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryID]: !prev[categoryID],
    }));
  };

  useEffect(() => {
    if (selectedCategories?.length > 0) {
      const initialSelection = {};
      selectedCategories?.forEach((categoryID) => {
        initialSelection[categoryID] = true;
      });
      setSelectedSubCategories(initialSelection);
    }
  }, [selectedCategories]);

  const isChildChecked = (subCategories) => {
    return subCategories?.some(
      (child) =>
        selectedSubCategories[child.categoryID] ||
        (child.sub_category?.length > 0 && isChildChecked(child.sub_category))
    );
  };

  return (
    <div>
      {categories &&
        categories?.map((category) => (
          <div
            key={category?.categoryID}
            onMouseEnter={() => setActiveCategory(category?.categoryID)}
            onMouseLeave={() => setActiveCategory(null)}
          >
            <div className="relative flex items-center justify-between text-arrowLight hover:text-white p-3 border-b border-[#e8e8e861] text-sm font-medium text-ellipsis overflow-hidden whitespace-nowrap">
              <span className="cursor-pointer">{category?.name}</span>
              <icons.MdArrowForwardIos className="text-slateGray text-xl" />
            </div>

            {!isMobile && activeCategory === category?.categoryID && (
              <div
                className="absolute left-full top-0 w-[200px] md:w-[380px] lg:w-[770px] h-auto overflow-auto bg-white shadow-[0px_2px_14px_#0000001a] flex flex-wrap pt-4 pb-[275px] rounded-[5px]"
                style={{ maxHeight: "calc(100vh - 150px)" }}
              >
                {/* Header with Cancel & Submit Buttons */}
                <div className="flex flex-col sm:flex-row justify-between w-full border-b border-[#e8e8e861] py-2 px-4">
                  <h5 className="text-xl font-medium text-[#111433]">
                    {category?.name}
                  </h5>
                  <div className="space-x-3">
                    <button
                      className="border border-gress py-2 px-[15px] text-blackShade font-medium text-[16px] bg-transparent focus:shadow-[0_0_0_0.2rem_#007bff40] rounded-[0.25rem] leading-[1] transition-transform duration-500 transform hover:scale-x-95"
                      onClick={handleReset}
                    >
                      {t("RESET")}
                    </button>
                    <button
                      className="border border-gress py-2 px-[15px] text-white font-medium text-[16px] bg-darkBlue focus:shadow-[0_0_0_0.2rem_#007bff40] rounded-[0.25rem] leading-[1] transition-transform duration-500 transform hover:scale-x-95"
                      onClick={navigateToShop}
                    >
                      {t("APPLY")}
                    </button>
                  </div>
                </div>

                {/* Subcategories Grid (3 Columns) */}
                <div className="py-2 px-4 pt-3 grid  sm:grid-cols-1 lg:grid-cols-2 gap-4 w-full">
                  {category.sub_category?.map((sub) => (
                    <div
                      key={sub.categoryID}
                      className="flex flex-col h-[250px] overflow-auto"
                      style={{ scrollbarWidth: "thin" }}
                    >
                      {/* Subcategory Name */}
                      <div className="font-bold text-[18px] text-darkBlue flex justify-between items-center bg-gray-50 p-2 rounded-sm hover:bg-gray-100 transition-all">
                        <span className="py-[5px] capitalize">{sub.name}</span>

                        <input
                          type="checkbox"
                          checked={!!selectedSubCategories[sub.categoryID]}
                          className="w-5 h-5 accent-darkBlue cursor-pointer"
                          onChange={() =>
                            handleCheckboxChange(
                              sub.categoryID,
                              sub.sub_category
                            )
                          }
                        />
                      </div>

                      {/* Nested Subcategories */}
                      {sub?.sub_category?.length > 0 && (
                        <div className="">
                          {sub?.sub_category?.map((nested) => {
                            const isOpen =
                              expandedCategories[nested.categoryID] ||
                              isChildChecked(nested.sub_category);
                            return (
                              <div
                                key={nested.categoryID}
                                className="transition-all my-1"
                              >
                                <div
                                  className={`flex justify-between items-center p-1 pl-7 rounded-sm transition-all ${
                                    isOpen
                                      ? "bg-darkBlue text-white font-bold"
                                      : "bg-gray-100 text-[#111433]"
                                  }`}
                                >
                                  <span className="capitalize py-[5px] font-semibold text-[15px]">
                                    {nested.name}
                                  </span>
                                  {nested.sub_category.length > 0 ? (
                                    <icons.IoChevronDownOutline
                                      className={`mr-1 text-2xl cursor-pointer transition-transform ${
                                        isOpen
                                          ? "rotate-180 text-white"
                                          : "rotate-0 text-slateGray"
                                      }`}
                                      onClick={() =>
                                        toggleExpand(nested.categoryID)
                                      }
                                    />
                                  ) : (
                                    <input
                                      type="checkbox"
                                      checked={
                                        !!selectedSubCategories[
                                          nested.categoryID
                                        ]
                                      }
                                      className="mr-1 w-5 h-5 accent-darkBlue cursor-pointer"
                                      onChange={() =>
                                        handleCheckboxChange(nested.categoryID)
                                      }
                                    />
                                  )}
                                </div>

                                {/* Conditionally Render Child Categories */}
                                {isOpen ? (
                                  <div className="transition-all my-1">
                                    {nested?.sub_category?.map((childcat) => {
                                      const isChildOpen =
                                        expandedCategories[
                                          childcat?.categoryID
                                        ] ||
                                        isChildChecked(childcat?.sub_category);
                                      return (
                                        <div
                                          key={childcat.categoryID}
                                          className={`transition-all hover:bg-gray-100 ${
                                            isChildOpen ? "bg-gray-100" : ""
                                          }`}
                                        >
                                          <div className="flex justify-between items-center pl-11 p-1 rounded-sm transition-all">
                                            <span
                                              className={`capitalize py-[5px] font-medium text-[14px] ${
                                                isChildOpen
                                                  ? "text-blackTxt font-bold"
                                                  : "text-[#111433]"
                                              }`}
                                            >
                                              {childcat.name}
                                            </span>
                                            <input
                                              type="checkbox"
                                              checked={
                                                !!selectedSubCategories[
                                                  childcat.categoryID
                                                ]
                                              }
                                              className="mr-1 w-5 h-5 accent-darkBlue cursor-pointer"
                                              onChange={() =>
                                                handleCheckboxChange(
                                                  childcat.categoryID
                                                )
                                              }
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isMobile && activeCategory === category?.categoryID && (
              <div
                className="absolute top-44 w-[300px] h-auto overflow-auto bg-white shadow-[0px_2px_14px_#0000001a] flex flex-wrap pt-4 pb-[275px] rounded-[5px]"
                style={{ maxHeight: "calc(100vh - 150px)" }}
              >
                {/* Header with Cancel & Submit Buttons */}
                <div className="flex flex-col sm:flex-row justify-between w-full border-b border-[#e8e8e861] py-2 px-4">
                  <h5 className="text-xl font-medium text-[#111433] pb-1">
                    {category.name}
                  </h5>
                  <div className="space-x-3">
                    <button
                      className="border border-gress py-2 px-[15px] text-blackShade font-medium text-[16px] bg-transparent focus:shadow-[0_0_0_0.2rem_#007bff40] rounded-[0.25rem] leading-[1] transition-transform duration-500 transform hover:scale-x-95"
                      onClick={handleReset}
                    >
                      {t("RESET")}
                    </button>
                    <button
                      className="border border-gress py-2 px-[15px] text-white font-medium text-[16px] bg-darkBlue focus:shadow-[0_0_0_0.2rem_#007bff40] rounded-[0.25rem] leading-[1] transition-transform duration-500 transform hover:scale-x-95"
                      onClick={navigateToShop}
                    >
                      {t("APPLY")}
                    </button>
                  </div>
                </div>

                {/* Subcategories Grid (3 Columns) */}
                <div className="py-2 px-4 pt-3 grid  sm:grid-cols-1 lg:grid-cols-2 gap-4 w-full">
                  {category?.sub_category?.map((sub) => (
                    <div
                      key={sub.categoryID}
                      className="flex flex-col overflow-auto border-b border-arrowLight pb-4"
                      style={{ scrollbarWidth: "thin" }}
                    >
                      {/* Subcategory Name */}
                      <div className="font-bold text-[18px] text-darkBlue flex justify-between items-center bg-gray-50 p-2 rounded-sm hover:bg-gray-100 transition-all">
                        <span className="py-[5px] capitalize">{sub.name}</span>

                        <input
                          type="checkbox"
                          checked={!!selectedSubCategories[sub.categoryID]}
                          className="w-5 h-5 accent-darkBlue cursor-pointer"
                          onChange={() =>
                            handleCheckboxChange(
                              sub.categoryID,
                              sub.sub_category
                            )
                          }
                        />
                      </div>

                      {/* Nested Subcategories */}
                      {sub?.sub_category?.length > 0 && (
                        <div className="">
                          {sub?.sub_category?.map((nested) => {
                            const isOpen =
                              expandedCategories[nested.categoryID] ||
                              isChildChecked(nested.sub_category);
                            return (
                              <div
                                key={nested.categoryID}
                                className="transition-all my-1"
                              >
                                <div
                                  className={`flex justify-between items-center p-1 pl-7 rounded-sm transition-all ${
                                    isOpen
                                      ? "bg-darkBlue text-white font-bold"
                                      : "bg-gray-100 text-[#111433]"
                                  }`}
                                >
                                  <span className="capitalize py-[5px] font-semibold text-[15px]">
                                    {nested.name}
                                  </span>
                                  {nested.sub_category.length > 0 ? (
                                    <icons.IoChevronDownOutline
                                      className={`mr-1 text-2xl cursor-pointer transition-transform ${
                                        isOpen
                                          ? "rotate-180 text-white"
                                          : "rotate-0 text-slateGray"
                                      }`}
                                      onClick={() =>
                                        toggleExpand(nested.categoryID)
                                      }
                                    />
                                  ) : (
                                    <input
                                      type="checkbox"
                                      checked={
                                        !!selectedSubCategories[
                                          nested.categoryID
                                        ]
                                      }
                                      className="mr-1 w-5 h-5 accent-darkBlue cursor-pointer"
                                      onChange={() =>
                                        handleCheckboxChange(nested.categoryID)
                                      }
                                    />
                                  )}
                                </div>

                                {/* Conditionally Render Child Categories */}
                                {isOpen ? (
                                  <div className="transition-all my-1">
                                    {nested?.sub_category?.map((childcat) => {
                                      const isChildOpen =
                                        expandedCategories[
                                          childcat?.categoryID
                                        ] ||
                                        isChildChecked(childcat?.sub_category);
                                      return (
                                        <div
                                          key={childcat.categoryID}
                                          className={`transition-all hover:bg-gray-100 ${
                                            isChildOpen ? "bg-gray-100" : ""
                                          }`}
                                        >
                                          <div className="flex justify-between items-center pl-11 p-1 rounded-sm transition-all">
                                            <span
                                              className={`capitalize py-[5px] font-medium text-[14px] ${
                                                isChildOpen
                                                  ? "text-blackTxt font-bold"
                                                  : "text-[#111433]"
                                              }`}
                                            >
                                              {childcat.name}
                                            </span>
                                            <input
                                              type="checkbox"
                                              checked={
                                                !!selectedSubCategories[
                                                  childcat.categoryID
                                                ]
                                              }
                                              className="mr-1 w-5 h-5 accent-darkBlue cursor-pointer"
                                              onChange={() =>
                                                handleCheckboxChange(
                                                  childcat.categoryID
                                                )
                                              }
                                            />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
