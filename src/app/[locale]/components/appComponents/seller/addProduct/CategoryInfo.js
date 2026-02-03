"use client";

import React, { useCallback, useEffect, useState } from "react";
import styles from "./Product.module.css";
import { icons } from "../../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import {
  fetchBrand,
  fetchCategory,
  fetchVariant,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { CATEGORY_TYPE } from "@/app/utils/Constant";

export default function CategoryInfo({
  categories,
  setCategories,
  selectedCategories,
  setSelectedCategories,
  brands,
  setBrands,
  selectedVariant,
  setSelectedVariant,
  varients,
  setVarients,
  activeStep,
  setActiveStep,
  steps,
  setSteps,
  register,
  setValue,
  handleSubmit,
  errors,
  clearErrors,
  categoryData,
  setCategoryData,
  productDetail,
  setVariantData,
  isBack,
  setIsBack,
  setIsFoodType,
}) {
  const t = useTranslations();

  const [varientId, setVarientId] = useState(0);
  const [hasVarient, setHasVarient] = useState(false);
  const [brandId, setBrandId] = useState();
  const [subCategoryId, setSubCategoryId] = useState();

  const [selectCategoryId, setSelectCategoryId] = useState();

  useEffect(() => {
    categoryData && setSelectedVariant(categoryData?.variant);
    categoryData && setSelectCategoryId(categoryData?.category);
  }, [categoryData]);

  useEffect(() => {
    if (categoryData?.variant) {
      if (categoryData?.variant?.some((val) => val.is_no_varinat == "1")) {
        setHasVarient(false);
      } else {
        setHasVarient(true);
      }
    }
  }, [categoryData]);

  const handleSelectChange = (value, level) => {
    if (level == 0) {
      setSelectCategoryId(value);
      let isFoodType =
        categories.find((val) => val.categoryID == value)?.category_type ==
        CATEGORY_TYPE.FOOD;
      setIsFoodType(isFoodType);
    }
    setSubCategoryId(value);
    level == 0 && setVarientId(value);
    level == 0 && setValue("variant", "");
    level == 0 && setSelectedVariant([]);

    // Update the selected categories at the current level
    const updatedSelections = [...selectedCategories];
    updatedSelections[level] = value;

    // Remove any selections after the current level
    updatedSelections.splice(level + 1);

    setSelectedCategories(updatedSelections);

    // Reset values for subcategories beyond the current level
    for (let i = level + 1; i < selectedCategories.length; i++) {
      setValue(`subCategory_${i}`, "");
    }
  };

  const renderSelectFields = () => {
    let currentOptions = categories;

    return selectedCategories?.map((selectedCategory, index) => {
      const selectedCategoryData = currentOptions.find(
        (category) => category.categoryID === selectedCategory
      );

      const subcategories = selectedCategoryData?.sub_category;

      if (!subcategories || subcategories.length === 0) return null;

      currentOptions = subcategories; // Update current options to subcategories

      return (
        <DynamicSelectField
          key={index + 1}
          label={t("SUB_CATEGORIES")}
          name={`subCategory_${index + 1}`}
          options={subcategories}
          register={register}
          errors={errors}
          index={index}
          selectedValue={selectedCategories[index + 1] || ""}
        />
      );
    });
  };

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        const response = await fetchCategory();
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setCategories(response?.data?.category);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
      }
    };

    fetchCategoryData();
  }, [setCategories]);

  const fetchBrandData = useCallback(
    async (id) => {
      try {
        const response = await fetchBrand(id);
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setBrands(response?.data?.brand_List || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    [setBrands]
  );

  const fetchVariantData = useCallback(
    async (id) => {
      if (!id) return;
      try {
        const response = await fetchVariant(id);
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setVarients(response?.data?.variants_List || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    [setVarients]
  );

  useEffect(() => {
    if (subCategoryId) {
      fetchBrandData(subCategoryId);
    }
    if (varientId) {
      fetchVariantData(varientId);
    }
  }, [subCategoryId, varientId, fetchBrandData, fetchVariantData]);

  const handleSelect = (variant) => {
    clearErrors("variant"); // Clear any existing errors
    setVariantData([]);
    // Handle "No Variant" selection logic
    if (variant?.is_no_varinat === "1") {
      setSelectedVariant((prev) => {
        // If "No Variant" is already selected, deselect it (clear the selection)
        if (prev.some((v) => v?.is_no_varinat === "1")) {
          setValue("variant", []); // Clear the selected value in the form
          return [];
        }
        // Otherwise, select "No Variant" and clear other selections
        setValue("variant", [variant]); // Set "No Variant" as selected in the form
        setHasVarient(false);
        return [variant];
      });
      return;
    }
    setHasVarient(true);

    // Handle regular variant selection (if "No Variant" is selected, deselect it)
    setSelectedVariant((prev) => {
      // Filter out "No Variant" if it exists in the current selections
      const filteredPrev = prev.filter((v) => v?.is_no_varinat !== "1");

      let updatedVariants;
      if (filteredPrev.some((v) => v.variantID === variant.variantID)) {
        // Remove variant if already selected
        updatedVariants = filteredPrev.filter(
          (v) => v.variantID !== variant.variantID
        );
      } else {
        // Add variant if not selected
        updatedVariants = [...filteredPrev, variant];
      }

      setValue("variant", updatedVariants);
      setHasVarient(true);
      // Set the updated selection in the form
      return updatedVariants; // Return the updated selection to update the state
    });
  };

  const onSubmit = (data) => {
    if (
      hasVarient &&
      !steps.some((step) => step.key === "PRODUCT_VARIANT_INFO")
    ) {
      const pickupAddressIndex = steps.findIndex(
        (step) => step.key === "PICKUP_ADDRESS"
      );

      const basicInfoIndex = steps.findIndex(
        (step) => step.key === "BASIC_INFO"
      );

      // Determine the index to insert after
      const insertAfterIndex =
        pickupAddressIndex !== -1 ? pickupAddressIndex : basicInfoIndex;

      if (insertAfterIndex !== -1) {
        const updatedSteps = [
          ...steps.slice(0, insertAfterIndex + 1),
          {
            key: "PRODUCT_VARIANT_INFO",
            label: "ADD_PRODUCT_VARIANT",
            isDone: false,
          },
          ...steps.slice(insertAfterIndex + 1),
        ];

        setSteps(updatedSteps);
      }
    } else if (!hasVarient) {
      // Remove the "PRODUCT_VARIANT_INFO" step if it exists
      const updatedSteps = steps.filter(
        (step) => step.key !== "PRODUCT_VARIANT_INFO"
      );
      setSteps(updatedSteps);
    }

    setCategoryData(data);
    const index = steps.findIndex((x) => x.key === activeStep.key);
    setSteps((prevStep) =>
      prevStep?.map((x) => {
        if (x.key === activeStep.key) x.isDone = true;
        return x;
      })
    );
    setActiveStep(steps[index + 1]);
  };

  const DynamicSelectField = ({
    label,
    name,
    options,
    register,
    errors,
    index,
    selectedValue,
  }) => {
    return (
      <div className="relative w-full mb-[20px]">
        <label className="block text-[14px] font-medium text-lightBlack">
          {label}
        </label>
        <div className="relative">
          <select
            className={styles.filterSelect}
            {...register(name, { required: t("PLEASE_SELECT_SUBCATEGORY") })}
            value={selectedValue}
            onChange={(e) => {
              handleSelectChange(e.target.value, index + 1); // Custom logic
              register(name).onChange(e); // React Hook Form logic
            }}
          >
            <option value="">{t("SELECT_SUBCATEGORY")}</option>
            {options?.map((option) => (
              <option key={option.categoryID} value={option.categoryID}>
                {option.name}
              </option>
            ))}
          </select>
          <icons.MdArrowDropDown className="absolute right-1 top-6 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
        </div>
        {errors[name] && (
          <span className="text-red-600 text-sm">{errors[name].message}</span>
        )}
      </div>
    );
  };

  useEffect(() => {
    if (productDetail && !isBack) {
      if (
        productDetail?.categoriesArray &&
        productDetail?.categoriesArray?.length > 0
      ) {
        const categoryIDs = productDetail?.categoriesArray?.map(
          (cat) => cat.categoryID
        );

        setValue("category", categoryIDs[0]);
        setSelectCategoryId(categoryIDs[0]); // Set the main category
        let isFoodType = productDetail?.category_type == CATEGORY_TYPE.FOOD;
        setIsFoodType(isFoodType);
        setSelectedCategories(categoryIDs);
        // Set all categories including subcategories
      }

      if (productDetail?.categoriesArray?.length > 0) {
        const lastCategoryID =
          productDetail.categoriesArray[
            productDetail.categoriesArray.length - 1
          ].categoryID;

        setValue("brand", productDetail.brand_id);
        fetchBrandData(lastCategoryID);
        setBrandId(productDetail.brand_id);
      }

      if (productDetail?.categoriesArray?.length > 0) {
        const categoryIDs = productDetail.categoriesArray.map(
          (cat) => cat.categoryID
        );
        const firstCategoryID = categoryIDs[0];
        fetchVariantData(firstCategoryID);
        setVarientId(firstCategoryID);
        setSelectedVariant(productDetail?.variants_options);
        setValue("variant", productDetail?.variants_options);
        clearErrors("variant");
        setHasVarient(
          !productDetail.variants_options.some((v) => v.is_no_varinat === "1")
        );
      } else {
        setVarients([]); // Clear variants if no category is selected
      }
    }
  }, [
    productDetail,
    isBack,
    setValue,
    setSelectCategoryId,
    setIsFoodType,
    setSelectedCategories,
    setBrandId,
    setVarientId,
    setSelectedVariant,
    clearErrors,
    setHasVarient,
    setVarients,
    fetchBrandData,
    fetchVariantData,
  ]);

  useEffect(() => {
    if (productDetail?.variant_list) {
      const prefilledVariants = productDetail.variant_list.map((variant) => ({
        id: variant.productVariantID || generateUniqueId(),
        price: variant.price || "0.00",
        sellingPrice: {
          price: variant.selling_price || "0.00",
          percentage: variant.selling_variant_commission || "0",
        },
        offerPrice: variant.offer_price || "0.00",
        offersellingPrice: {
          price: variant.offer_price_with_admin_commission || "0.00",
          percentage: variant.offer_price_commission_percent || "0",
        },
        sku: variant.sku || "",
        quantity: variant.quantity || "0",
        weight: variant.weight || "0.00",
        type: variant.variant_value
          ? variant.variant_value.map((v) => ({
              variantValueID: v.variantValueID,
              variant_name: v.variant_name,
              variantID: v.variantID,
              value: v.variant_value,
              name: v.variant_name,
            }))
          : [], // ✅ Convert `variant_value` to an array format
        images: variant.variant_image
          ? variant.variant_image.map((img) => ({
              gallery_image: img.variant_image,
              gallery_image_url: img.variant_image_url,
            }))
          : [], // ✅ Handle variant images
      }));

      setVariantData(prefilledVariants);
    }
  }, [productDetail, setVariantData]);

  return (
    <div>
      {/* Render the first dropdown */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="relative w-full mb-[20px]">
          <label className="block text-[14px] font-medium text-lightBlack">
            {t("CATEGORIES")}
          </label>
          <select
            className={styles.filterSelect}
            {...register("category", {
              required: t("PLEASE_SELECT_CATEGORY"),
            })}
            value={selectCategoryId}
            onChange={(e) => {
              handleSelectChange(e.target.value, 0); // Call your custom handler
              register("category").onChange(e); // Call the React Hook Form handler
            }}
          >
            <option value="">{t("SELECT_CATEGORIES")}</option>
            {categories.map((category) => (
              <option key={category.categoryID} value={category.categoryID}>
                {category.name}
              </option>
            ))}
          </select>
          {errors["category"] && (
            <span className="text-red-600 text-sm">
              {errors["category"].message}
            </span>
          )}
          <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
        </div>

        {/* Render subsequent subcategory dropdowns */}
        <div key="selectionDiv">{renderSelectFields()}</div>

        <div className="relative w-full mb-[20px]" key="brandDivs">
          <label className="block text-[14px] font-medium text-lightBlack">
            {t("BRAND_NAME")}
          </label>
          <select
            className={styles.filterSelect}
            key={"brandDiv"}
            {...register("brand", {
              required: t("PLEASE_SELECT_BRAND"),
            })}
            // defaultValue={brandId}
            value={brandId}
            onChange={(e) => {
              register("brand").onChange(e);
              setBrandId(e.target.value);
            }}
          >
            <option value="">{t("SELECT_BRAND")}</option>
            {brands.map((category) => (
              <option key={category.brandID} value={category.brandID}>
                {category.name}
              </option>
            ))}
          </select>
          {errors["brand"] && (
            <span className="text-red-600 text-sm">
              {errors["brand"].message}
            </span>
          )}
          <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
        </div>

        {varients.length !== 0 && (
          <label className="block text-[14px] font-medium text-lightBlack">
            {t("SELECT_VARIANTS")}
          </label>
        )}

        <div className="flex flex-wrap gap-4">
          {varients?.map((variant, ind) => (
            <div
              key={variant?.variantID}
              value={varientId}
              className={`py-2 px-3 border rounded cursor-pointer ${
                selectedVariant.some((v) => v.variantID === variant?.variantID)
                  ? "bg-darkpink text-white"
                  : "bg-darkGrey text-gray-700"
              }`}
              onClick={() => {
                handleSelect(variant);
              }}
              {...register("variant", {
                required: t("PLEASE_SELECT_VARIANT"),
              })}
            >
              <ul className="">
                <li key={ind} className="text-sm">
                  {variant.name}
                </li>
              </ul>
            </div>
          ))}
        </div>
        {errors["variant"] && (
          <span className="text-red-600 text-sm">
            {errors["variant"].message}
          </span>
        )}

        <div className="border-b-[1px] mt-6"></div>
        <div className="flex justify-end gap-4 mt-6">
          <div>
            <button className="bg-darkBlue text-white text-[15px] font-normal py-3 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95">
              {t("CONTINUE")}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
