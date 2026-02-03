import React, { useEffect, useState } from "react";
import { images } from "../../../commonComponents/Images";
import { useTranslations } from "next-intl";
import Image from "next/image";
import styles from "./Product.module.css";
import { icons } from "../../../commonComponents/Icons";
import { deleteAttachments, postAttachments } from "@/app/services/APIClient";
import PriceModal from "./PriceModal";
import Toster from "@/app/utils/Toaster";
import CropperModal from "./CropperModal";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";

export default function VariantModal({
  isShowModal,
  setIsShowModal,
  currentVariant,
  setCurrentVariant,
  setVariantData,
  adminCommission,
  categoryData,
  formData,
  isMakeOffer,
  varients,
  selectedVariant,
  setSelectedVariant,
}) {
  const filteredVariants = varients.filter((variant) =>
    selectedVariant.some(
      (selected) =>
        selected.variantID === variant.variantID &&
        selected.variant_value.every((val) =>
          variant.variant_value.some(
            (origVal) =>
              origVal.variantValueID === val.variantValueID &&
              origVal.variant_value === val.variant_value
          )
        )
    )
  );

  const handleChange = (variantID, variantValueID, value) => {
    setCurrentVariant((prevProduct) => {
      const updatedType = prevProduct.type.filter(
        (item) => item.variantID !== variantID
      );
      return {
        ...prevProduct,
        type: [
          ...updatedType,
          {
            variantID,
            variantValueID,
            value,
          },
        ],
      };
    });
  };

  const t = useTranslations();
  const { setLoading } = useLoader();

  const [showPriceModal, setShowPriceModal] = useState({
    show: false,
    title: "",
    type: "",
  });

  const [showCropper, setShowCropper] = useState({
    show: false,
    imageSrc: "",
    type: "",
  });

  useEffect(() => {
    if (isShowModal.isEdit) {
      setCurrentVariant(isShowModal.variant);
    }
  }, [isShowModal.isEdit, isShowModal.variant, setCurrentVariant]);

  const generateUniqueId = () =>
    `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const onClose = () => {
    setIsShowModal({ show: false });
    setCurrentVariant({
      id: "",
      price: "",
      sellingPrice: {
        price: "0",
        percentage: "0",
      },
      offerPrice: "",
      offersellingPrice: {
        price: "0",
        percentage: "0",
      },
      sku: "",
      quantity: "",
      weight: "",
      type: [],
      images: [],
    });
  };

  const handleFieldChange = (fieldName, value) => {
    setCurrentVariant((prev) => ({
      ...prev,
      [fieldName]: value, // Dynamically update the specific field
    }));
  };

  const handleValidatePrice = (value) => {
    const price = parseFloat(value);

    if (price == 0) {
      setCurrentVariant((prev) => ({
        ...prev,
        price: "",
        sellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));
      return;
    }

    if (!value) {
      // Handle empty input case
      setCurrentVariant((prev) => ({
        ...prev,
        sellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));
      return;
    }

    if (isNaN(price)) return;

    // Find the appropriate commission range
    const commissionRange = adminCommission?.commission_range?.find(
      (range) =>
        price >= parseFloat(range.minimum) && price <= parseFloat(range.maximum)
    );

    if (commissionRange) {
      // Price is in range: Calculate selling price and percentage
      const commissionRate = parseFloat(commissionRange.commission_rate);
      const calculatedSellingPrice = price + (price * commissionRate) / 100;

      setCurrentVariant((prev) => ({
        ...prev,
        sellingPrice: {
          price: calculatedSellingPrice.toFixed(2), // Set calculated selling price
          percentage: commissionRate.toString(), // Set commission percentage
        },
      }));
    } else {
      // Price is out of range: Set input value as selling price with 0% percentage
      setCurrentVariant((prev) => ({
        ...prev,
        sellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));

      // Optional: Show a modal or notification for out-of-range prices
      setShowPriceModal((prev) => ({
        title: t("ENTER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
        show: true,
      }));
    }
  };

  const handleValidateOffer = (value) => {
    const price = parseFloat(value);

    if (price == 0) {
      setCurrentVariant((prev) => ({
        ...prev,
        offerPrice: "",
        offersellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));
      return;
    }

    if (!value) {
      // Handle empty input case
      setCurrentVariant((prev) => ({
        ...prev,
        offersellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));
      return;
    }

    if (isNaN(price)) return;

    // Find the appropriate commission range
    const commissionRange = adminCommission?.commission_range?.find(
      (range) =>
        price >= parseFloat(range.minimum) && price <= parseFloat(range.maximum)
    );

    if (commissionRange) {
      // Price is in range: Calculate selling price and percentage
      const commissionRate = parseFloat(commissionRange.commission_rate);
      const calculatedSellingPrice = price + (price * commissionRate) / 100;

      setCurrentVariant((prev) => ({
        ...prev,
        offersellingPrice: {
          price: calculatedSellingPrice.toFixed(2), // Set calculated selling price
          percentage: commissionRate.toString(), // Set commission percentage
        },
      }));
    } else {
      // Price is out of range: Set input value as selling price with 0% percentage
      setCurrentVariant((prev) => ({
        ...prev,
        offersellingPrice: {
          price: "0",
          percentage: "0",
        },
      }));

      // Optional: Show a modal or notification for out-of-range prices
      setShowPriceModal((prev) => ({
        title: t("ENTER_OFFER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
        show: true,
      }));
    }
  };

  const handleCloseModal = () => {
    setShowPriceModal({ title: "", show: false });
  };

  const handleSubmitVariant = () => {
    if (!currentVariant.price) {
      Toster(t("PLEASE_ENTER_AMOUNT"), "error");
      return;
    }

    if (!currentVariant.sku) {
      Toster(t("PLS_ENTER_SKU"), "error");
      return;
    }
    if (!currentVariant.offerPrice && isMakeOffer) {
      Toster(t("PLEASE_ENTER_OFFER_PRICE"), "error");
      return;
    }
    if (
      isMakeOffer &&
      Number(currentVariant.offerPrice) > Number(currentVariant.price)
    ) {
      Toster(t("VARIENT_AMOUNT_TEXT"), "error");
      return;
    }

    if (
      isMakeOffer &&
      (currentVariant?.offerPrice === "0.00" ||
        currentVariant?.offerPrice === 0)
    ) {
      Toster(t("SELECT_OFFER_PRICE"), "error");
      return;
    }

    if (!currentVariant.quantity) {
      Toster(t("PLS_ENTER_QUANTITY"), "error");
      return;
    }
    const isValid = categoryData?.variant?.every((variant) =>
      currentVariant.type.some(
        (item) => item.variantID === variant.variantID && item.value
      )
    );

    if (!isValid) {
      Toster(t("PLEASE_SELECT_VARIANT"), "error");
      return;
    }
    if (currentVariant.images.length == 0) {
      Toster(t("PLS_ADD_VARIANT_IMAGES"), "error");
      return;
    }

    if (isShowModal.isEdit) {
      setVariantData((prev) =>
        prev?.map((item) =>
          item.id === isShowModal.variant.id
            ? { ...item, ...currentVariant }
            : item
        )
      );
    } else {
      const variantWithId = {
        ...currentVariant,
        id: generateUniqueId(), // Add unique ID at submit time
      };
      setVariantData((pre) => [...pre, variantWithId]);
    }

    onClose();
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
          setTimeout(() => {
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
          }, 500);
        };

        img.onerror = () => {
          fileInput.value = "";
        };
      }
    } else {
      fileInput.value = "";
    }
  };

  const handlePostAttachments = async (formData, blob) => {
    setLoading(true);
    try {
      const response = await postAttachments(formData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(t("VARIANT_UPLOAD_SUCCESS"), "success");
        setLoading(false);
        setCurrentVariant((prev) => ({
          ...prev,
          images: [...prev.images, response?.data?.attachment_detail],
        }));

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
    formData.append("gallery_image", croppedImage);

    // Upload function
    handlePostAttachments(formData, croppedImage);
  };

  const handleDeleteAttachments = async (imgName) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("image", imgName);
    try {
      const response = await deleteAttachments(formData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        setLoading(false);
        setCurrentVariant((prev) => ({
          ...prev,
          images: prev.images.filter((val) => val.gallery_image !== imgName),
        }));
      }
    } catch (error) {
      setLoading(false);
    }
    setLoading(false);
  };

  const handleDeleteImage = (imgName) => {
    if (currentVariant.images.length == 1 && isShowModal.isEdit) {
      Toster(t("CANT_DELETE_ALL_IMAGES"), "error");
      return;
    }
    handleDeleteAttachments(imgName);
  };

  return (
    <div>
      {isShowModal.show && (
        <div
          id="backdrop"
          className="fixed inset-0 z-50 bg-blackTrasparent bg-opacity-50 overflow-y-auto p-2"
        >
          <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-[550px] mx-auto sm:mx-auto m-3 min-h-[550px]">
            <div className="flex justify-between items-center mb-4">
              <Image
                src={images.modelBackground}
                alt="model background"
                className="w-[100%] h-[80px] border rounded-t-2xl"
              />
            </div>
            <section className="hero container max-w-screen-lg mx-auto text-center pb-10 flex justify-center m-[-50px]">
              <div className="bg-white rounded-t-2xl p-[12px]">
                <Image
                  src={images.variant}
                  alt="secure key"
                  className="w-[60px] h-[60px] animate-shake-img"
                />
              </div>
            </section>
            <div className="text-center pt-[12px]">
              <h1 className="text-[22px] font-bold text-grey">
                {!isShowModal.isEdit ? t("ADD_VARIANT") : t("EDIT_VARIANT")}
              </h1>
              <p className="text-[14px] text-slateGray p-[5px] max-w-[390px] m-auto">
                {t("SELECT_VARIANT_COMBINATION")}
              </p>
            </div>
            <div>
              <div className="flex flex-row gap-4 mb-4 mt-3 mobile:flex-col">
                <div className="w-[100%]">
                  <div>
                    <label className="block text-[14px] font-medium text-lightBlack mb-1">
                      {t("PRICE")}
                    </label>
                    <input
                      type={"text"}
                      placeholder={t("ENTER_PRICE")}
                      value={currentVariant?.price}
                      // maxLength={5}
                      onChange={(e) => {
                        const value = e.target.value;

                        // Allow empty input or valid numbers with up to two decimal places
                        if (
                          value === "" || // Allow clearing the input
                          (/^[0-9]*\.?[0-9]{0,2}$/.test(value) &&
                            parseFloat(value) <= 99999.99)
                        ) {
                          handleFieldChange("price", value);
                        }
                      }}
                      // onInput={(e) => {
                      //   let input = e.target.value;

                      //   // Allow '0' as the first digit if followed by a decimal point or if it's the only digit
                      //   if (
                      //     input.startsWith("0") &&
                      //     input.length > 1 &&
                      //     !input.startsWith("0.")
                      //   ) {
                      //     e.target.value = input.slice(1); // Remove the leading zero
                      //     return;
                      //   }

                      //   // Prevent invalid characters (e.g., multiple dots or non-numeric characters)
                      //   if (!/^\d*\.?\d*$/.test(input)) {
                      //     e.target.value = input.slice(0, -1); // Remove the invalid character
                      //     return;
                      //   }

                      //   // Stop accepting input if it exceeds 99999.99
                      //   if (parseFloat(input) > 99999.99) {
                      //     e.target.value = input.slice(0, -1); // Remove the last character
                      //     return;
                      //   }

                      //   // Limit to 2 decimal places after the dot
                      //   if (input.includes(".")) {
                      //     const [integer, decimal] = input.split(".");
                      //     if (decimal.length > 2) {
                      //       e.target.value = `${integer}.${decimal.slice(
                      //         0,
                      //         2
                      //       )}`;
                      //     }
                      //   }

                      //   handleFieldChange("price", input);
                      // }}
                      // onKeyDown={(e) => {
                      //   if (
                      //     e.key === "-" ||
                      //     e.key === "+" ||
                      //     e.key === "ArrowUp" ||
                      //     e.key === "ArrowDown"
                      //   ) {
                      //     e.preventDefault();
                      //   }
                      // }}
                      // onWheel={(e) => {
                      //   e.target.blur();
                      //   e.preventDefault();
                      // }}
                      onBlur={(e) => handleValidatePrice(e.target.value)}
                      className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                    />
                  </div>

                  <div>
                    <span className="text-[14px] font-normal text-blackShade">
                      {t("SELLING_PRICE")} :
                    </span>
                    <b className="text-[14px] font-semibold text-darkBlue">
                      {" "}
                      {currentVariant.sellingPrice.price}
                    </b>{" "}
                    <span className="text-[13px] text-lightBlack">
                      ({currentVariant.sellingPrice.percentage}%)
                    </span>
                  </div>
                </div>
                <div className="w-[100%]">
                  <label className="block text-[14px] font-medium text-lightBlack mb-1">
                    {t("SKU")}
                  </label>
                  <input
                    type={"text"}
                    placeholder={t("ENTER_SKU")}
                    value={currentVariant.sku}
                    maxLength={50}
                    onChange={(e) => {
                      let value = e.target.value;
                      handleFieldChange("sku", value);
                    }}
                    className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                  />
                </div>
              </div>
              <div className="flex flex-row gap-4 mb-4 mt-3 mobile:flex-col">
                {isMakeOffer && (
                  <div className="w-[50%] smallmobile:w-full">
                    <div>
                      <label className="block text-[14px] font-medium text-lightBlack mb-1">
                        {t("OFFER_PRICE")}
                      </label>

                      <input
                        type={"text"}
                        placeholder={t("ENTER_OFFER")}
                        value={currentVariant?.offerPrice}
                        onChange={(e) => {
                          const value = e.target.value;

                          // Allow empty input or valid numbers with up to two decimal places
                          if (
                            value === "" || // Allow clearing the input
                            (/^[0-9]*\.?[0-9]{0,2}$/.test(value) &&
                              parseFloat(value) <= 99999.99)
                          ) {
                            handleFieldChange("offerPrice", value);
                          }
                        }}
                        onBlur={(e) => handleValidateOffer(e.target.value)}
                        className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                      />
                    </div>
                    <div>
                      <span className="text-[14px] font-normal text-blackShade">
                        {t("OFFER_SELLING_PRICE")} :
                      </span>
                      <b className="text-[14px] font-semibold text-darkBlue">
                        {" "}
                        {currentVariant.offersellingPrice.price}
                      </b>{" "}
                      <span className="text-[13px] text-lightBlack">
                        ({currentVariant.offersellingPrice.percentage}%)
                      </span>
                    </div>
                  </div>
                )}
                <div className="w-[50%] smallmobile:w-full">
                  <label className="block text-[14px] font-medium text-lightBlack mb-1">
                    {t("QUANTITY_TEXT")}
                  </label>
                  <input
                    type={"text"}
                    placeholder={t("ENTER_QUANTITY")}
                    value={currentVariant.quantity}
                    maxLength={5}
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
                      handleFieldChange("quantity", e.target.value);
                    }}
                    className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                  />
                </div>
              </div>

              <div className="w-[50%] smallmobile:w-full mb-4">
                <label className="block text-[14px] font-medium text-lightBlack mb-1">
                  {t("PRODUCT_WEIGHT")}
                </label>
                <input
                  type={"text"}
                  placeholder={t("ENTER_PRODUCT_WEIGHT")}
                  value={currentVariant.weight}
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
                    handleFieldChange("weight", e.target.value);
                  }}
                  className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                />
              </div>

              <div>
                {filteredVariants?.map((variant) => {
                  const selectedVariant = currentVariant.type.find(
                    (item) => item.variantID === variant.variantID
                  );

                  return (
                    <div
                      key={variant.variantID}
                      style={{ marginBottom: "1rem" }}
                    >
                      <label
                        htmlFor={`variant-${variant.variantID}`}
                        className="text-[14px] font-medium text-lightBlack"
                      >
                        {variant.name}
                      </label>
                      <select
                        id={`variant-${variant.variantID}`}
                        className={styles.filterSelect}
                        value={selectedVariant?.variantValueID || ""}
                        onChange={(e) => {
                          const selectedOption = variant.variant_value.find(
                            (v) => v.variantValueID === e.target.value
                          );
                          handleChange(
                            variant.variantID,
                            selectedOption?.variantValueID,
                            selectedOption?.variant_value
                          );
                        }}
                      >
                        <option value="">{""}</option>
                        {variant?.variant_value?.map((value) => (
                          <option
                            key={value.variantValueID}
                            value={value.variantValueID}
                          >
                            {value.variant_value}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2 m-4 mt-4">
                <h2 className="text-[18px] font-semibold text-blackTxt">
                  {t("UPLOAD_VARIANT_IMAGE")}
                </h2>
                <div className="text-[13px]  text-lightBlack">
                  {t("NOTE_PLEASE_UPLOAD")}
                </div>
              </div>

              <div className="m-4 mt-4 flex flex-wrap gap-2 items-center rounded-lg  border-whitesh max-w-[350px]">
                {/* Upload Section */}
                <div
                  className="flex items-center justify-center bg-[#f3f3f3] h-32 smallmobile:h-20 rounded-lg border border-whitesh cursor-pointer w-[30%]"
                  onClick={() => document.getElementById("file-upload").click()}
                >
                  <div className="flex items-center justify-center bg-[#d6d6d6] p-3 rounded-full">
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
                {currentVariant?.images?.map((img, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-center rounded-lg border border-whitesh h-32 smallmobile:h-20 w-[30%] relative"
                  >
                    <icons.MdCancel
                      className="text-blackTxt text-[26px] absolute top-[2px] right-[3px] z-50 cursor-pointer"
                      onClick={() => handleDeleteImage(img.gallery_image)}
                    />
                    <Image
                      src={`${img.gallery_image_url}${img.gallery_image}`}
                      alt={``}
                      className="w-full h-full object-cover rounded-md"
                      width={1000}
                      height={1000}
                    />
                  </div>
                ))}
              </div>

              <hr />
              <div className="flex justify-end mt-4">
                <button
                  className="bg-dimGray text-white text-[15px] font-bold py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto mr-3"
                  onClick={onClose}
                  type="button"
                >
                  {t("CLOSE")}
                </button>
                <button
                  type="submit"
                  className="bg-darkBlue text-white text-[15px] font-normal py-3 px-6 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto"
                  onClick={handleSubmitVariant}
                >
                  {t("SUBMIT")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <PriceModal
        showPriceModal={showPriceModal}
        setShowPriceModal={setShowPriceModal}
        handleCloseModal={handleCloseModal}
      />
      <CropperModal
        showCropper={showCropper}
        setShowCropper={setShowCropper}
        handleCropDone={handleCropDone}
      />
    </div>
  );
}
