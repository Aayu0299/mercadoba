import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { icons } from "../../../commonComponents/Icons";
import Toster from "@/app/utils/Toaster";
import Image from "next/image";
import CropperModal from "./CropperModal";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  addProduct,
  deleteAttachmentsFeature,
  postAttachmentsFeature,
  updateProduct,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { TextArea } from "../../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import AlertModal from "./AlertModal";
import moment from "moment";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import Swal from "sweetalert2";

export default function ProductImage({
  activeStep,
  setActiveStep,
  steps,
  setSteps,
  productImage,
  setProductImage,
  register,
  setValue,
  handleSubmit,
  errors,
  isMakeOffer,
  productFeatures,
  setProductFeatures,
  formData,
  setFormData,
  selectedProvinceID,
  selectedMunicipalityID,
  selectedShipping,
  toggleStatus,
  listTillDate,
  startDate,
  endDate,
  packages,
  regularPrice,
  offerPrice,
  variantData,
  selectedWarehouses,
  setSelectedProvinceID,
  selectedValue,
  setSelectedValue,
  productDetail,
  productID,
}) {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();

  const [showCropper, setShowCropper] = useState({
    show: false,
    imageSrc: "",
  });

  const [showAlertModal, setShowAlertModal] = useState({
    show: false,
    title: "",
  });

  const [removedImages, setRemovedImages] = useState([]);

  const hasVariantSelect = steps.some(
    (val) => val.key == "PRODUCT_VARIANT_INFO"
  );

  const noVariantObject = [
    {
      selling_variant_commission: regularPrice?.percentage,
      selling_price: regularPrice?.price,
      variant_image: [],
      price: formData.regularPrice,
      discount_percent: "0",
      discount_amount: "0",
      sku: formData?.sku,
      quantity: formData?.productQuantity,
      product_weight: formData?.productWeight,
      show_in_list: 1,
      variant_id: [formData?.variant[0]?.variantID],
      variant_value: [formData?.variant[0]?.variant_value[0]?.variantValueID],
      offer_price_with_admin_commission: isMakeOffer
        ? offerPrice?.price ?? ""
        : "0",

      offer_price: isMakeOffer ? formData?.offerPrice ?? "" : "0",
      offer_price_commission_percent: isMakeOffer
        ? offerPrice?.percentage ?? ""
        : "0",
    },
  ];

  const newVariantData = variantData?.map((item) => {
    return {
      selling_variant_commission: item.sellingPrice?.percentage || "0",
      selling_price: item.sellingPrice?.price || "0",
      variant_image: item.images?.map((img) => img.gallery_image),
      price: item.price,
      discount_percent: "0",
      discount_amount: "0",
      sku: item?.sku,
      quantity: item.quantity,
      product_weight: item.weight,
      show_in_list: 0,
      variant_id: item.type?.map((variant) => variant.variantID),
      variant_value: item.type?.map((variant) => variant.variantValueID),
      offer_price_with_admin_commission: isMakeOffer
        ? item?.offersellingPrice?.price ?? 0
        : 0,
      offer_price: isMakeOffer ? item?.offerPrice ?? 0 : 0,
      offer_price_commission_percent: isMakeOffer
        ? item?.offersellingPrice?.percentage ?? 0
        : 0,
    };
  });

  useEffect(() => {
    if (productImage.length !== 0) {
      setShowImgError("");
    }
  }, [productImage]);

  const [showImgError, setShowImgError] = useState("");
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (productDetail) {
      setValue("description", productDetail.description);
      if (productDetail.variant_list?.length > 0) {
        const firstVariant = productDetail.variant_list[0];
        setValue("productQuantity", firstVariant.quantity);
        setValue("productWeight", firstVariant.weight);
      }

      if (productDetail?.key_features) {
        try {
          const parsedFeatures = JSON.parse(productDetail.key_features);
          if (Array.isArray(parsedFeatures)) {
            setProductFeatures(parsedFeatures);
          }
        } catch (error) {
          console.error("Error parsing key_features:", error);
        }
      }

      if (productDetail?.gallery_images?.length > 0) {
        const prefilledImages = productDetail?.gallery_images?.map((img) => ({
          imageId: img.temp_id, // Unique ID for deletion
          gallery_image: img.gallery_image, // Image file name
          gallery_image_url: img.gallery_image_url, // Base URL for images
        }));

        setProductImage(prefilledImages);
      }
    }
  }, [productDetail, setProductFeatures, setProductImage, setValue]);

  const handlePostAttachments = async (formData, blob) => {
    setLoading(true);
    try {
      const response = await postAttachmentsFeature(formData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setLoading(false);
        setProductImage((prev) => [
          ...prev,
          { ...response?.data?.attachment_detail, blob },
        ]);

        setShowCropper(() => ({
          show: false,
          imageSrc: "",
        }));
      }
    } catch (error) {
      setLoading(false);
    }
    setLoading(false);
  };

  const handleCropDone = async (croppedImage) => {
    const formData = new FormData();
    formData.append("featured_image", croppedImage);
    formData.append("is_no_variants", 1);

    // Upload function
    handlePostAttachments(formData, croppedImage);
  };

  const handleFileChange = (event) => {
    const fileInput = event.target;
    const file = fileInput.files[0];

    if (file) {
      const fileUrl = URL.createObjectURL(file);

      // Run only in the browser
      if (typeof window !== "undefined") {
        const img = document.createElement("img");
        img.src = fileUrl;

        img.onload = () => {
          const { width, height } = img;

          // Validate image dimensions
          if (width < 320 || height < 380) {
            Toster(t("FILE_SIZE_DIMENSIONS"), "error");
            setShowCropper({
              show: false,
              imageSrc: "",
            });
            fileInput.value = "";
            return;
          }

          // Set the image for cropping or further processing
          setShowCropper({
            show: true,
            imageSrc: fileUrl,
          });

          // Reset file input value to allow reselecting the same file
          fileInput.value = "";
        };

        img.onerror = () => {
          fileInput.value = "";
        };
      }
    } else {
      fileInput.value = "";
    }
  };

  const handleDeleteAttachments = async (imgId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("id", imgId);
    formData.append("is_no_variants", 1);
    try {
      const response = await deleteAttachmentsFeature(formData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setLoading(false);
        setProductImage((prev) => prev.filter((val) => val.imageId !== imgId));
      }
    } catch (error) {
      setLoading(false);
    }
    setLoading(false);
  };

  const handleDeleteImage = (imgId) => {
    setRemovedImages((prev) => [...prev, Number(imgId)]);
    handleDeleteAttachments(imgId);
  };

  const onSubmit = (data) => {
    setFormData(data);
    if (productImage.length == 0) {
      setShowImgError(t("FEATURED_IMAGE_REQUIRED"));
      return;
    } else {
      setShowImgError("");
    }
    if (productFeatures.length == 0) {
      Toster(t("MIN_ONE_FEATURE_REQUIRED"), "error");
      return;
    }
    setShowAlertModal((prev) => ({
      title: t("PRODUCT_UPLOAD_INSTRUCTIONS"),
      show: true,
    }));
  };

  // update product api
  const updateProducts = (data) => {
    // setFormData(data);
    if (productImage.length == 0) {
      setShowImgError(t("FEATURED_IMAGE_REQUIRED"));
      return;
    } else {
      setShowImgError("");
    }
    if (productFeatures.length == 0) {
      Toster(t("MIN_ONE_FEATURE_REQUIRED"), "error");
      return;
    }
    setShowAlertModal((prev) => ({
      title: t("PRODUCT_UPLOAD_INSTRUCTIONS"),
      show: true,
    }));
  };

  const handleAddFeature = () => {
    if (productFeatures?.length > 4 && inputValue) {
      Swal.fire({
        title: t("ALERT"),
        text: t("MAX_FEATURED"),
        icon: "warning",
        confirmButtonColor: "#3085d6",
        confirmButtonText: t("OK"),
      });
      setInputValue("");
      return;
    }

    if (inputValue) {
      setProductFeatures((prev) => [...prev, inputValue]);
      setInputValue("");
    }
  };

  const handleDeleteFeature = (valueToRemove, indexToRemove) => {
    setProductFeatures((prev) =>
      prev.filter(
        (item, index) => !(item === valueToRemove && index === indexToRemove)
      )
    );
  };

  const handlePrevious = () => {
    const index = steps.findIndex((x) => x.key === activeStep.key);
    if (index === 0) return;
    setSteps((prevStep) =>
      prevStep.map((x) => {
        if (x.key === activeStep.key) x.isDone = false;
        return x;
      })
    );
    setActiveStep(steps[index - 1]);
  };

  const handleCloseModal = () => {
    setShowAlertModal({ title: "", show: false });
  };

  let subCategoryValues = Object.keys(formData)
    .filter((key) => key.startsWith("subCategory_"))
    .map((key) => formData[key])
    .join(",");

  // add new product api
  const handleAddProduct = async () => {
    setLoading(true);
    const postData = new FormData();
    const provinceArray = Array.from(selectedProvinceID);
    // Map province IDs to warehouse IDs dynamically
    const pickupAddressJson = {};
    provinceArray.forEach((province, index) => {
      if (selectedWarehouses[index]) {
        pickupAddressJson[province] = selectedWarehouses[index];
      }
    });

    const commaSeparatedWarehouses = selectedWarehouses.join(",");
    const commaSeparatedProvince = Array.from(selectedProvinceID).join(",");
    const commaSeparatedMunicipility = Array.from(selectedMunicipalityID).join(
      ","
    );
    let formattedTillDate = listTillDate
      ? moment(listTillDate).format("YYYY-M-D")
      : "";
    let offerStartDate = startDate ? moment(startDate).format("YYYY-M-D") : "";
    let offerEndDate = endDate ? moment(endDate).format("YYYY-M-D") : "";
    const FeautureImageIds = productImage?.map((item) => Number(item.imageId));

    {
      productDetail && postData.append("product_id", productID);
    }

    postData.append("name", formData.productName);
    postData.append("province", commaSeparatedProvince);
    postData.append("municipalities", commaSeparatedMunicipility);
    postData.append("description", formData.description);
    postData.append("description_es", "");
    postData.append("featured_image", productImage[0]?.blob || "");
    postData.append("category", formData.category);

    postData.append("sub_category", subCategoryValues);
    postData.append("delivery_type", selectedValue);
    postData.append(
      "days_of_return",
      formData?.returnDays ? formData?.returnDays : ""
    );
    postData.append("is_return", toggleStatus.isReturnAvailable ? 1 : 0);
    postData.append("is_offer", isMakeOffer ? 1 : 0);
    postData.append("regular_price", formData.regularPrice);
    postData.append("in_stock", toggleStatus.inStocks ? 1 : 0);
    postData.append("is_featured", toggleStatus.addToFeature ? 1 : 0);
    postData.append("brand_id", formData.brand);
    postData.append(
      "condition_id",
      formData?.condition ? formData?.condition : 1
    );
    postData.append("warranty_applied", toggleStatus.addSellerWarranty ? 1 : 0);
    postData.append("warranty_duration", formData?.warranty);
    postData.append("show_till", formattedTillDate);
    postData.append("offer_start", offerStartDate);
    postData.append(
      "offer_price",
      isMakeOffer ? formData?.offerPrice || "" : "0"
    );
    postData.append("offer_end", offerEndDate);
    postData.append("key_features", JSON.stringify(productFeatures));
    postData.append("package", JSON.stringify(packages));

    postData.append(
      "variants",
      JSON.stringify(hasVariantSelect ? newVariantData : noVariantObject)
    );

    postData.append("is_cod", toggleStatus.acceptCOD ? 1 : 0);
    {
      !productDetail &&
        (postData.append("is_pickup", toggleStatus.allowPickup ? 1 : 0),
        postData.append("is_delivery", toggleStatus.allowDelivery ? 1 : 0));
    }
    postData.append("seller_warehouse_id", commaSeparatedWarehouses);
    postData.append("pickup_address_json", JSON.stringify(pickupAddressJson));

    postData.append("is_direct_pay", 0);
    postData.append("is_make_and_offer", toggleStatus.allowOffer ? 1 : 0);
    postData.append("sku", formData.sku);
    postData.append("selling_price", regularPrice?.price);
    postData.append("selling_product_commission", regularPrice?.percentage);
    postData.append("is_no_variants", !hasVariantSelect ? 1 : 0);

    postData.append("offer_selling_price", offerPrice?.price || 0);
    postData.append(
      "offer_selling_price_commission_percent",
      offerPrice?.percentage || 0
    );
    postData.append("product_image_json", JSON.stringify(FeautureImageIds));
    if (productDetail) {
      postData.append("remove_image_josn", JSON.stringify(removedImages));
    }
    try {
      const response = productDetail
        ? await updateProduct(postData)
        : await addProduct(postData);

      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setLoading(false);
        Toster(response?.message, "success");
        handleCloseModal();

        if (productDetail) {
          router.push(`${ROUTES.PRODUCT_DETAILS}/${productID}`);
        } else {
          router.push(ROUTES.SELLER_MY_PRODUCTS);
        }
      }
    } catch (error) {
      setLoading(false);
    }
    setLoading(false);
  };

  const handleConfirm = () => {
    handleAddProduct();
  };

  return (
    <div>
      <div className="text-[18px] font-semibold text-blackTxt mb-2">
        {t("UPLOAD_FEATURED_IMAGE")}
      </div>

      <div className="text-[13px] text-lightBlack">
        {t("NOTE_PLEASE_UPLOAD")}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 mobile:gap-1 items-center rounded-lg border-whitesh relative">
        {/* Upload Section */}
        <div
          className="flex items-center justify-center bg-[#f3f3f3] rounded-lg border border-whitesh cursor-pointer w-[32%] relative"
          style={{ paddingBottom: "40%" }}
          onClick={() => document.getElementById("file-upload").click()}
        >
          <div className="flex items-center justify-center bg-[#d6d6d6] p-3 rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <icons.SlCloudUpload className="text-lightBlack text-[20px]" />
          </div>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Uploaded Images Section */}
        {productImage?.map((img, index) => (
          <div
            key={index}
            className="flex flex-col items-center rounded-lg border border-whitesh w-[32%] relative"
            style={{ paddingBottom: "40%" }}
          >
            <icons.MdCancel
              className="text-blackTxt text-[26px] absolute top-[5px] right-[5px] z-10 cursor-pointer"
              onClick={() => handleDeleteImage(img.imageId)}
            />
            <Image
              src={`${img.gallery_image_url}${img.gallery_image}`}
              alt={`Product Image ${index + 1}`}
              className="w-full h-full object-cover rounded-md absolute"
              width={1000}
              height={1000}
            />
          </div>
        ))}
      </div>

      <span className="text-red-600 text-[12px]">{showImgError}</span>

      <div className="text-[18px] font-semibold text-blackTxt mt-6 mb-2">
        {t("MORE_INFORMATION")}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <TextArea
          name="description"
          type="textarea"
          label={t("DESCRIPTION")}
          placeholder={t("WRITE_HERE")}
          register={register}
          validationRules={validationRules.proDescription}
          errors={errors}
          rows={4}
        />

        {!hasVariantSelect && (
          <div>
            <div className="mb-5">
              <div>
                <label className="block text-[14px] font-medium text-lightBlack mb-1">
                  {t("QUANTITY_TEXT")}
                </label>
                <input
                  type={"text"}
                  maxLength={5}
                  placeholder={t("PLS_ENTER_QUANTITY")}
                  {...register(
                    "productQuantity",
                    validationRules.productQuantity
                  )}
                  onInput={(e) => {
                    let input = e.target.value;

                    // Prevent leading zero
                    if (input.startsWith("0")) {
                      e.target.value = input.slice(1); // Remove the leading zero
                      return;
                    }
                    // Prevent starting with a decimal point
                    if (input.startsWith(".")) {
                      e.target.value = ""; // Clear the field if it starts with "."
                      return;
                    }

                    // Prevent starting with a decimal point
                    if (input.startsWith(".")) {
                      e.target.value = input.slice(1); // Clear the field if it starts with "."
                      return;
                    }

                    // Prevent invalid characters (e.g., multiple dots or non-numeric characters)
                    if (!/^\d*\.?\d*$/.test(input)) {
                      e.target.value = input.slice(0, -1); // Remove the invalid character
                      return;
                    }

                    // Prevent decimals
                    if (input.includes(".")) {
                      e.target.value = input.split(".")[0]; // Remove the decimal part
                      return;
                    }
                  }}
                  className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                />
              </div>

              {errors["productQuantity"] && (
                <span className="text-red-600 text-[12px]">
                  {t(errors["productQuantity"].message)}
                </span>
              )}
            </div>

            <div className="mb-5">
              <label className="block text-[14px] font-medium text-lightBlack mb-1">
                {t("PRODUCT_WEIGHT")}
              </label>
              <input
                type={"text"}
                placeholder={t("PLS_ENTER_WEIGHT")}
                {...register("productWeight")}
                onInput={(e) => {
                  let input = e.target.value;

                  // Prevent invalid characters (e.g., multiple dots or non-numeric characters)
                  if (!/^\d*\.?\d*$/.test(input)) {
                    e.target.value = input.slice(0, -1); // Remove the invalid character
                    return;
                  }

                  // Prevent decimals
                  if (input.includes(".")) {
                    const [integerPart, decimalPart] = input.split(".");
                    if (integerPart.length > 4) {
                      e.target.value = `${integerPart.slice(0, 4)}.${
                        decimalPart || ""
                      }`;
                      return;
                    }

                    // Limit the decimal part to 2 digits
                    if (decimalPart && decimalPart.length > 2) {
                      e.target.value = `${integerPart}.${decimalPart.slice(
                        0,
                        2
                      )}`;
                      return;
                    }
                  } else {
                    // No decimal: Ensure the integer part is at most 4 digits
                    if (input.length > 4) {
                      e.target.value = input.slice(0, 4);
                      return;
                    }
                  }

                  // Limit to two decimal places
                  if (input.includes(".")) {
                    const [integerPart, decimalPart] = input.split(".");
                    if (decimalPart.length > 2) {
                      e.target.value = `${integerPart}.${decimalPart.slice(
                        0,
                        2
                      )}`; // Trim to two decimal places
                      return;
                    }
                  }
                }}
                className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
              />
            </div>
          </div>
        )}

        <div className="block text-[14px] font-medium text-lightBlack mb-1">
          {t("FEATURES_OF_PRODUCT")}
        </div>

        <div className="flex justify-end">
          <button
            className="bg-[#ffe5ee] text-darkpink text-[15px] font-semibold py-2 px-4 rounded-lg "
            type="button"
            onClick={() => handleAddFeature()}
          >
            {t("ADD")}
          </button>
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t("ENTER_HERE")}
          maxLength={250}
          className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] mt-5"
        />

        <div>
          {productFeatures?.map((val, ind) => {
            return (
              <div
                key={ind}
                className="w-full text-left h-[50px] p-3 border-[1px] border-gray-300 rounded-[8px] focus:border-4 mt-2 flex justify-between items-center"
              >
                <div className="text-[14px] w-full overflow-x-auto whitespace-nowrap scrollbar-hide">
                  {val}
                </div>
                <div className="bg-[#f0efef] rounded-full w-[32px] h-[32px] flex items-center justify-center">
                  <icons.RxCross2
                    size={24}
                    color="#a0a0a0"
                    className="cursor-pointer"
                    onClick={() => handleDeleteFeature(val, ind)}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-b-[1px] mt-12"></div>
        <div className="flex justify-end gap-4 mt-4">
          <div className="flex justify-end gap-4">
            <div>
              <button
                className="bg-greyBackGround text-white text-[15px] font-medium py-3 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
                onClick={() => handlePrevious()}
              >
                {t("PREVIOUS")}
              </button>
            </div>
            <div>
              <button
                type="submit"
                className="bg-darkBlue text-white text-[15px] font-normal py-3 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
              >
                {productDetail ? t("UPDATE_PRODUCT") : t("ADD_PRODUCT")}
              </button>
            </div>
          </div>
        </div>
      </form>

      <CropperModal
        showCropper={showCropper}
        setShowCropper={setShowCropper}
        handleCropDone={handleCropDone}
      />

      <AlertModal
        showAlertModal={showAlertModal}
        handleCloseModal={handleCloseModal}
        handleConfirm={handleConfirm}
      />
    </div>
  );
}
