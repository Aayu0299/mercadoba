import { useLocale, useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { InputField } from "../../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { icons } from "../../../commonComponents/Icons";
import styles from "./Product.module.css";
import {
  selectConditionOptions,
  selectDeliveryOptions,
} from "../../../commonComponents/MockData";
import {
  fetchAdminCommission,
  fetchWarranty,
  getMunicipalityData,
  getProvinceData,
  getTemplateStatus,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import PriceModal from "./PriceModal";
import moment from "moment";
import { ROUTES } from "@/app/utils/Constant";
import DeliveryTypeModal from "../../modal/DeliveryTypeModal";
import Swal from "sweetalert2";

export default function BasicInfo({
  activeStep,
  setActiveStep,
  steps,
  setSteps,
  register,
  setValue,
  handleSubmit,
  errors,
  clearErrors,
  isMakeOffer,
  setIsMakeOffer,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  provinceList,
  setProvinceList,
  municipality,
  setMunicipality,
  selectedProvinceID,
  setSelectedProvinceID,
  selectedMunicipalityID,
  setSelectedMunicipalityID,
  selectedShipping,
  setSelectedShipping,
  listTillDate,
  setListTillDate,
  toggleStatus,
  setToggleStatus,
  packages,
  setPackages,
  warrantyData,
  setWarrantyData,
  adminCommission,
  setAdminCommission,
  regularPrice,
  setRegularPrice,
  offerPrice,
  setofferPrice,
  setFormData,
  warehouseAddresses,
  setWarehouseAddresses,
  productDetail,
  selectedValue,
  setSelectedValue,
  isBack,
  setIsBack,
  isFoodType,
  setProductDetail,
}) {
  const t = useTranslations();
  const [inputValue, setInputValue] = useState("");
  const dropdownRef = useRef(null);
  const dropdownRef2 = useRef(null);
  const currentLocale = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isAllSelected2, setIsAllSelected2] = useState(false);
  const [showError, setShowError] = useState({
    province: false,
    municipality: false,
  });

  const [isFocusOut, setIsFocusOut] = useState({
    regularPrice: false,
    offerPrice: false,
  });

  const [showPriceModal, setShowPriceModal] = useState({
    show: false,
    title: "",
    type: "",
  });

  const [internationalStatus, setInternationalStatus] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchTemplateSetting = useCallback(async () => {
    try {
      const response = await getTemplateStatus();
      if (response?.data?.templateList?.length) {
        const internationalTemplate = response?.data?.templateList?.find(
          (template) => template?.template_type === "2"
        );

        if (internationalTemplate) {
          setInternationalStatus(internationalTemplate.status);
          return internationalTemplate.status;
        }
      }
    } catch (error) {
      console.error("Error fetching template settings:", error);
    } finally {
    }
  }, []);

  useEffect(() => {
    fetchTemplateSetting();
  }, [fetchTemplateSetting]);

  const handleChange = async (e) => {
    const value = e.target.value;

    clearErrors("deliveryType");

    // Fetch latest template status when delivery type is changed
    const type = await fetchTemplateSetting();

    if (value === "2" && type === "0") {
      setIsModalOpen(true);
      return;
    }

    setSelectedValue(value);

    setSteps((prevSteps) => {
      const basicInfoIndex = prevSteps.findIndex(
        (step) => step.key === "BASIC_INFO"
      );
      const stepExists = prevSteps.some(
        (step) => step.key === "PICKUP_ADDRESS"
      );

      if (value === "3") {
        // Reset return toggle and returnDays input
        setToggleStatus((prevStatus) => ({
          ...prevStatus,
          isReturnAvailable: false,
        }));
        setValue("returnDays", ""); // Reset returnDays field
      }

      if (value === "3") {
        // Add PICKUP_ADDRESS if it's not already present
        if (!stepExists) {
          const newSteps = [...prevSteps];
          newSteps.splice(basicInfoIndex + 1, 0, {
            key: "PICKUP_ADDRESS",
            label: "ADD_PICKUP_ADDRESS",
            isDone: false,
          });
          return newSteps;
        }
      } else {
        // Remove PICKUP_ADDRESS if another delivery type is selected
        return prevSteps.filter((step) => step.key !== "PICKUP_ADDRESS");
      }

      return prevSteps;
    });
  };

  useEffect(() => {
    const basicInfoNotDone = steps.find(
      (step) => step.key === "BASIC_INFO" && step.isDone === false
    );

    if (basicInfoNotDone && productDetail) {
      setIsMakeOffer(productDetail?.is_offer == 1);

      if (
        productDetail?.offer_start &&
        !isNaN(new Date(productDetail?.offer_start))
      ) {
        setStartDate(productDetail?.offer_start);
      } else {
        console.warn("Invalid offer_start:", productDetail?.offer_start);
      }

      if (
        productDetail?.offer_end &&
        !isNaN(new Date(productDetail?.offer_end))
      ) {
        setEndDate(productDetail?.offer_end);
      } else {
        console.warn("Invalid offer_end:", productDetail?.offer_end);
      }
    }
  }, []);

  useEffect(() => {
    if (productDetail) {
      setValue("productName", productDetail?.name);

      // Set pricing information
      setValue("offerSellingPrice", productDetail?.offer_selling_price);
      setValue("regularPrice", productDetail?.regular_price);

      setValue("sku", productDetail?.sku);

      // Set province and municipality
      setValue("province", productDetail?.province_name);

      if (productDetail?.offer_price) {
        setValue("offerPrice", productDetail?.offer_price);
        handleValidateOffer(productDetail?.offer_price, true);
      }

      if (productDetail?.regular_price) {
        handleValidatePrice(productDetail?.regular_price, true);
      }

      if (productDetail?.province) {
        const provinceIDs = productDetail?.province.split(",");
        setSelectedProvinceID(new Set(provinceIDs));
      }
      if (productDetail?.province_name) {
        const provinceNames = productDetail?.province_name?.split(",");
        setValue("province", provinceNames);
      }

      if (productDetail?.municipalities) {
        const municipalityIDs = productDetail?.municipalities?.split(",");
        setSelectedMunicipalityID(new Set(municipalityIDs));
        setValue("municipality", productDetail.municipality_name);
      }

      setValue("condition", productDetail?.condition_id);

      if (productDetail?.delivery_type) {
        setSelectedValue(productDetail?.delivery_type);
        setValue("deliveryType", productDetail?.delivery_type);

        // ✅ Trigger handleChange to ensure steps update correctly
        if (productDetail?.delivery_type == 3) {
          handleChange({ target: { value: productDetail?.delivery_type } });
        }
      }

      if (productDetail?.show_till) {
        setListTillDate(new Date(productDetail?.show_till));
      }

      setToggleStatus((prev) => ({
        ...prev,
        inStocks: parseInt(productDetail?.in_stock) === 1,
        addToFeature: parseInt(productDetail?.is_featured) === 1,
        addSellerWarranty: parseInt(productDetail?.warranty_applied) === 1,
        isReturnAvailable: parseInt(productDetail?.is_return) === 1,
        allowOffer: parseInt(productDetail?.make_and_offer_option) === 1,
      }));

      if (parseInt(productDetail?.is_return) === 1) {
        setValue("returnDays", productDetail?.days_of_return);
      }

      if (parseInt(productDetail?.warranty_applied) == 1) {
        setValue("warranty", productDetail?.warranty_duration);
      }

      if (productDetail?.delivery_in) {
        setValue("deliveryDay", productDetail?.delivery_in);
      }

      // Parse and pre-fill packages if available
      if (productDetail?.packages) {
        try {
          const parsedPackages = JSON.parse(productDetail?.packages);
          if (Array.isArray(parsedPackages)) {
            setPackages(parsedPackages);
          }
        } catch (error) {
          console.error("Error parsing packages:", error);
        }
      }
    }
  }, [
    provinceList,
    setValue,
    setSelectedProvinceID,
    setSelectedMunicipalityID,
    setListTillDate,
    setToggleStatus,
  ]);

  useEffect(() => {
    const fetchWarrantyData = async () => {
      try {
        const response = await fetchWarranty();
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setWarrantyData(response?.data?.warranty);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
      }
    };

    fetchWarrantyData();
  }, [setWarrantyData]);

  useEffect(() => {
    const fetchCommission = async () => {
      try {
        const response = await fetchAdminCommission();
        if (response?.status_code == STATUS_CODES.SUCCESS) {
          setAdminCommission(response?.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
      }
    };

    fetchCommission();
  }, [setAdminCommission]);

  useEffect(() => {
    if (selectedProvinceID.size > 0) {
      const commaSeparatedIds = Array.from(selectedProvinceID).join(",");
      getMunicipalityList(commaSeparatedIds);
    } else {
      setMunicipality([]);
    }
  }, [selectedProvinceID]);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false); // Close the dropdown if clicked outside
      }
      if (
        dropdownRef2.current &&
        !dropdownRef2.current.contains(event.target)
      ) {
        setIsOpen2(false); // Close the dropdown if clicked outside
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getProvinceList = useCallback(async () => {
    try {
      const response = await getProvinceData();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setProvinceList(response?.data?.province);
      }
    } catch (error) {}
  }, [setProvinceList]);

  useEffect(() => {
    getProvinceList();
  }, [getProvinceList]);

  const getMunicipalityList = async (provinceID) => {
    const params = { province_ids: provinceID };
    try {
      const response = await getMunicipalityData(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setMunicipality(response?.data?.municipalities);
      }
    } catch (error) {}
  };

  const handlePrevious = () => {
    const index = steps.findIndex((x) => x.key === activeStep.key);
    if (index === 0) return;

    setSteps((prevStep) =>
      prevStep?.map((x) => {
        if (x.key === activeStep.key) x.isDone = false;
        return x;
      })
    );
    setIsBack(true);
    setActiveStep(steps[index - 1]);
  };

  const onSubmit = (data) => {
    if (selectedProvinceID.size == 0) {
      setShowError((prevState) => ({
        ...prevState,
        province: true,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        province: false,
      }));
    }

    if (selectedMunicipalityID?.size == 0) {
      setShowError((prevState) => ({
        ...prevState,
        municipality: true,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        municipality: false,
      }));
    }

    if (selectedMunicipalityID?.size == 0 || selectedProvinceID?.size == 0) {
      return;
    }

    if (regularPrice?.price == 0) {
      setShowPriceModal((prev) => ({
        title: t("ENTER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
        show: true,
      }));
      return;
    }

    if (isMakeOffer && offerPrice?.price == 0) {
      setShowPriceModal(() => ({
        title: t("ENTER_OFFER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
        show: true,
      }));
      return;
    }

    if (isMakeOffer && Number(data?.offerPrice) > Number(data?.regularPrice)) {
      Toster(t("REGULAR_PRICE_BE_GRATER_OR_EQUAL_OFFER"), "error");
      return;
    }

    if (isMakeOffer && (!startDate || !endDate)) {
      Toster(t("PLEASE_ENTER_OFFER_DATE"), "error");
      return;
    }

    if (isMakeOffer) {
      const start = moment(startDate);
      const end = moment(endDate);
      if (end.isBefore(start)) {
        Toster(t("OFFER_END_DATE_SHOULD_BE_GRATER"), "error");
        return;
      }
    }

    if (selectedValue === "2" && internationalStatus === "0") {
      setIsModalOpen(true);
      return;
    }

    // update product details data
    if (productDetail) {
      setProductDetail((pre) => {
        return {
          ...pre,
          is_offer: isMakeOffer ? "1" : "0",
          name: data?.productName,
          offer_price: isMakeOffer ? data?.offerPrice : 0,
          offer_start:
            startDate instanceof Date && !isNaN(startDate)
              ? startDate?.toISOString()
              : "",

          offer_end:
            endDate instanceof Date && !isNaN(endDate)
              ? endDate?.toISOString()
              : "",
          regular_price: data?.regularPrice,
          sku: data?.sku,
          province: selectedProvinceID
            ? Array.from(selectedProvinceID).join(",")
            : "",
          province_name: data?.province?.join(",") || "",
          municipalities: selectedMunicipalityID
            ? Array.from(selectedMunicipalityID).join(",")
            : "",
          municipality_name:
            typeof data?.municipality === "string"
              ? data?.municipality
              : Array.isArray(data?.municipality)
              ? data?.municipality.join(",")
              : "",
          condition_id: data?.condition,
          delivery_type: data?.deliveryType || "",
          show_till: listTillDate ? new Date(listTillDate).toISOString() : "",

          in_stock: toggleStatus?.inStocks ? "1" : "0",
          is_featured: toggleStatus?.addToFeature ? "1" : "0",
          warranty_applied: toggleStatus?.addSellerWarranty ? "1" : "0",
          is_return: toggleStatus?.isReturnAvailable ? "1" : "0",
          make_and_offer_option: toggleStatus?.allowOffer ? "1" : "0",
          cash_on_delivery: toggleStatus?.acceptCOD ? "1" : "0",
          allow_pickup: toggleStatus?.allowPickup ? "1" : "0",
          allow_delivery: toggleStatus?.allowDelivery ? "1" : "0",

          days_of_return:
            toggleStatus.isReturnAvailable && data?.returnDays
              ? data.returnDays
              : "",

          warranty_duration:
            toggleStatus.addSellerWarranty && data?.warranty
              ? data.warranty
              : "",

          packages: packages.length > 0 ? JSON.stringify(packages) : "",
          delivery_in: data?.deliveryDay || "",
        };
      });
    }

    setFormData(data);

    const index = steps.findIndex((x) => x.key === activeStep.key);
    setSteps((prevStep) =>
      prevStep?.map((x) => {
        if (x.key === activeStep.key) x.isDone = true;
        return x;
      })
    );
    setActiveStep(steps[index + 1]);
  };

  const selectCondition = selectConditionOptions(t);
  const deliveryType = selectDeliveryOptions(t);

  const handleAddPackage = () => {
    if (packages?.length > 19) {
      Swal.fire({
        title: t("ALERT"),
        text: t("MAX_CONTAIN"),
        icon: "warning",
        confirmButtonColor: "#3085d6",
        confirmButtonText: t("OK"),
      });
      setInputValue("");
      return;
    }

    if (inputValue) {
      setPackages((prev) => [...prev, inputValue]);
      setInputValue("");
    }
  };

  const handleDeletePackage = (valueToRemove, indexToRemove) => {
    setPackages((prev) =>
      prev.filter(
        (item, index) => !(item === valueToRemove && index === indexToRemove)
      )
    );
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    setIsOpen2(false);
  };

  const toggleDropdown2 = () => {
    setIsOpen2(!isOpen2);
    setIsOpen(false);
  };

  const handleSelectAllToggle = () => {
    if (isAllSelected) {
      setSelectedProvinceID(new Set());
      setShowError((prevState) => ({
        ...prevState,
        province: true,
      }));
      setSelectedMunicipalityID(new Set());
      setMunicipality([]);
    } else {
      const allCategoryIDs = provinceList?.map(
        (category) => category.provinceID
      );
      setSelectedProvinceID(new Set(allCategoryIDs));
      setShowError((prevState) => ({
        ...prevState,
        province: false,
      }));
    }
    setIsAllSelected(!isAllSelected);
  };

  const handleSelectAllToggle2 = () => {
    if (isAllSelected2) {
      setSelectedMunicipalityID(new Set());
      setShowError((prevState) => ({
        ...prevState,
        municipality: true,
      }));
    } else {
      const allCategoryIDs = municipality?.map((category) => category.id);
      setSelectedMunicipalityID(new Set(allCategoryIDs));
      setShowError((prevState) => ({
        ...prevState,
        municipality: false,
      }));
    }
    setIsAllSelected2(!isAllSelected2);
  };

  const handleCategoryToggle = (categoryID) => {
    const updatedSelectedCategories = new Set(selectedProvinceID);
    if (updatedSelectedCategories.has(categoryID)) {
      updatedSelectedCategories.delete(categoryID);
    } else {
      updatedSelectedCategories.add(categoryID);
    }
    setSelectedProvinceID(updatedSelectedCategories);

    // Check all categories are selected or not
    if (updatedSelectedCategories.size === provinceList.length) {
      setIsAllSelected(true);
    } else {
      setIsAllSelected(false);
    }

    if (updatedSelectedCategories.size !== 0) {
      setShowError((prevState) => ({
        ...prevState,
        province: false,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        province: true,
      }));
    }
  };

  const handleCategoryToggle2 = (categoryID) => {
    const updatedSelectedCategories = new Set(selectedMunicipalityID);
    if (updatedSelectedCategories.has(categoryID)) {
      updatedSelectedCategories.delete(categoryID);
    } else {
      updatedSelectedCategories.add(categoryID);
    }
    setSelectedMunicipalityID(updatedSelectedCategories);

    // Check all categories are selected or not
    if (updatedSelectedCategories.size === municipality.length) {
      setIsAllSelected2(true);
    } else {
      setIsAllSelected2(false);
    }

    if (updatedSelectedCategories.size !== 0) {
      setShowError((prevState) => ({
        ...prevState,
        municipality: false,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        municipality: true,
      }));
    }
  };

  const removeSelectedCategory = (categoryID) => {
    const updatedSelection = new Set(selectedProvinceID);
    updatedSelection.delete(categoryID);
    setSelectedProvinceID(updatedSelection);

    if (updatedSelection.size !== 0) {
      setShowError((prevState) => ({
        ...prevState,
        province: false,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        province: true,
      }));
    }

    // if no province selected than also removes municipality
    if (updatedSelection.size == 0) {
      setSelectedMunicipalityID(new Set());
      setMunicipality([]);
    }

    setSelectedMunicipalityID((prevMunicipality) => {
      const updatedMunicipality = new Set(
        [...prevMunicipality].filter((mun) => {
          const municipalityData = municipality?.find(
            (item) => item?.id === mun
          );
          return municipalityData?.province_id !== categoryID;
        })
      );
      return updatedMunicipality;
    });
  };

  const removeSelectedCategory2 = (categoryID) => {
    const updatedSelection = new Set(selectedMunicipalityID);
    updatedSelection.delete(categoryID);
    setSelectedMunicipalityID(updatedSelection);

    if (updatedSelection.size !== 0) {
      setShowError((prevState) => ({
        ...prevState,
        municipality: false,
      }));
    } else {
      setShowError((prevState) => ({
        ...prevState,
        municipality: true,
      }));
    }
  };

  const updateToggleStatus = (key) => {
    setToggleStatus((prevStatus) => {
      // Create a copy of the previous state
      const updatedStatus = { ...prevStatus };

      // Toggle the selected key
      updatedStatus[key] = !prevStatus[key];

      // Ensure at least one toggle remains active
      if (!updatedStatus.allowPickup && !updatedStatus.allowDelivery) {
        if (key === "allowPickup") {
          updatedStatus.allowDelivery = true; // Turn on allowDelivery if allowPickup is turned off
        } else if (key === "allowDelivery") {
          updatedStatus.allowPickup = true; // Turn on allowPickup if allowDelivery is turned off
        }
      }
      return updatedStatus;
    });
  };

  const handleValidateOffer = (value, skipModal = false) => {
    const price = parseFloat(value);
    if (!value) {
      setIsFocusOut({
        regularPrice: false,
        offerPrice: true,
      });

      setofferPrice({
        price: 0,
        percentage: 0,
      });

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

      setofferPrice({
        price: calculatedSellingPrice.toFixed(2), // Set calculated selling price
        percentage: commissionRate, // Set commission percentage
      });
    } else {
      // Price is out of range: Set input value as selling price with 0% percentage
      setofferPrice({
        price: 0, // Use input value as selling price
        percentage: 0, // Set percentage to 0
      });

      if (!skipModal) {
        setShowPriceModal((prev) => ({
          title: t("ENTER_OFFER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
          show: true,
        }));
      }
    }
    setIsFocusOut({
      regularPrice: false,
      offerPrice: true,
    });
  };

  const handleValidatePrice = (value, skipModal = false) => {
    const price = parseFloat(value);
    if (!value) {
      setIsFocusOut({
        regularPrice: true,
        offerPrice: false,
      });

      setRegularPrice({
        price: 0,
        percentage: 0,
      });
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

      setRegularPrice({
        price: calculatedSellingPrice.toFixed(2), // Set calculated selling price
        percentage: commissionRate, // Set commission percentage
      });
    } else {
      // Price is out of range: Set input value as selling price with 0% percentage
      setRegularPrice({
        price: 0, // Use input value as selling price
        percentage: 0, // Set percentage to 0
      });

      if (!skipModal) {
        setShowPriceModal({
          title: t("ENTER_PRICE_BETWEEN_COMMISSION_PRICE_RANGE"),
          show: true,
        });
      }
    }
    setIsFocusOut({
      regularPrice: true,
      offerPrice: false,
    });
  };

  const handleCloseModal = () => {
    setShowPriceModal({ title: "", show: false });
  };

  const handleOpenNewTab = (id) => {
    window.open(`/${currentLocale}${ROUTES.SHIPPING_TEM}/${id}`);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <InputField
            name="productName"
            type="text"
            label={t("NAME")}
            placeholder={t("ENTER_PRODUCT_NAME")}
            register={register}
            validationRules={validationRules.productName}
            errors={errors}
          />
          <div className="flex items-center justify-between mt-6 mb-4">
            <span className="font-medium text-lightBlack text-[18px]">
              {t("MAKE_LIMITED_OFFERS")}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsMakeOffer(!isMakeOffer);
                !isMakeOffer && setValue("offerPrice", ""),
                  setIsFocusOut({
                    regularPrice: true,
                    offerPrice: false,
                  });
                setofferPrice({
                  price: 0,
                  percentage: 0,
                });
                setStartDate("");
                setEndDate("");
              }}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                isMakeOffer ? "bg-darkpink" : "bg-gress"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  isMakeOffer ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
          {isMakeOffer && (
            <div className="flex flex-row gap-8 justify-between mb-4 mt-3 mobile:flex-col">
              <div className="w-[100%] datePickerProduct">
                <div className="block text-[14px] font-medium text-lightBlack mb-1">
                  {t("START_DATE")}
                </div>
                <DatePicker
                  onFocus={(e) => {
                    e.preventDefault(); // Stops iOS keyboard from appearing
                    e.target.blur(); // Forces input to lose focus
                  }}
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  minDate={new Date()}
                  maxDate={endDate}
                  className="border-[1px] border-[solid] pl-2 h-[50px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt w-[100%]"
                  placeholderText={t("START_DATE")}
                  dateFormat="yyyy-MM-dd"
                />
              </div>
              <div className="w-[100%] datePickerProduct">
                <div className="block text-[14px] font-medium text-lightBlack mb-1">
                  {t("END_DATE")}
                </div>
                <DatePicker
                  onFocus={(e) => {
                    e.preventDefault(); // Stops iOS keyboard from appearing
                    e.target.blur(); // Forces input to lose focus
                  }}
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  minDate={startDate || new Date()}
                  className="border-[1px] border-[solid] pl-2 h-[50px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt w-[100%]"
                  placeholderText={t("END_DATE")}
                  dateFormat="yyyy-MM-dd"
                />
              </div>

              <div className="w-[100%]">
                <div>
                  <label className="block text-[14px] font-medium text-lightBlack mb-1">
                    {t("OFFER_PRICE")}
                  </label>
                  <input
                    type={"text"}
                    placeholder={t("OFFER_PRICE")}
                    {...register("offerPrice", validationRules?.offerPrice)}
                    onInput={(e) => {
                      let input = e.target.value;

                      // Prevent '0' as the first digit unless followed by a decimal point
                      if (input.startsWith("0") && !input.startsWith("0.")) {
                        e.target.value = input.slice(1); // Remove the leading zero
                        return;
                      }

                      // Prevent invalid characters (e.g., multiple dots or non-numeric characters)
                      if (!/^\d*\.?\d*$/.test(input)) {
                        e.target.value = input.slice(0, -1); // Remove the invalid character
                        return;
                      }

                      // Split input into integer and decimal parts
                      if (input.includes(".")) {
                        const [integer, decimal] = input.split(".");

                        // Limit integer part to 5 digits
                        if (integer.length > 5) {
                          e.target.value =
                            integer.slice(0, 5) +
                            (decimal ? `.${decimal}` : "");
                          return;
                        }

                        // Limit decimal part to 2 digits
                        if (decimal.length > 2) {
                          e.target.value = `${integer}.${decimal.slice(0, 2)}`;
                          return;
                        }
                      } else {
                        // If no decimal, limit the entire input to 5 digits
                        if (input.length > 5) {
                          e.target.value = input.slice(0, 5);
                          return;
                        }
                      }
                    }}
                    onBlur={(e) => handleValidateOffer(e.target.value)}
                    className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
                  />
                </div>

                {isFocusOut?.offerPrice || offerPrice?.percentage ? (
                  <div>
                    <span className="text-[14px] font-normal text-blackShade">
                      {t("OFFER_SELLING_PRICE")} :
                    </span>
                    <b className="text-[14px] font-semibold text-darkBlue">
                      {" "}
                      {offerPrice?.price}
                    </b>{" "}
                    <span className="text-[13px] text-lightBlack">
                      ({offerPrice?.percentage}%)
                    </span>
                  </div>
                ) : (
                  ""
                )}

                {errors["offerPrice"] && (
                  <span className="text-red-600 text-[12px]">
                    {t(errors["offerPrice"].message)}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="mb-5">
            <div>
              <label className="block text-[14px] font-medium text-lightBlack mb-1">
                {t("REGULAR_PRICE")}
              </label>
              <input
                type={"text"}
                placeholder={t("ENTER_PRICE")}
                {...register("regularPrice", validationRules.regularPrice)}
                onInput={(e) => {
                  let input = e.target.value;

                  // Allow '0' as the first digit if followed by a decimal point or if it's the only digit
                  if (
                    input.startsWith("0") &&
                    input.length > 1 &&
                    !input.startsWith("0.")
                  ) {
                    e.target.value = input.slice(1); // Remove the leading zero
                    return;
                  }

                  // Prevent invalid characters (e.g., multiple dots or non-numeric characters)
                  if (!/^\d*\.?\d*$/.test(input)) {
                    e.target.value = input.slice(0, -1); // Remove the invalid character
                    return;
                  }

                  // Stop accepting input if it exceeds 99999.99
                  if (parseFloat(input) > 99999.99) {
                    e.target.value = input.slice(0, -1); // Remove the last character
                    return;
                  }

                  // Limit to 2 decimal places after the dot
                  if (input.includes(".")) {
                    const [integer, decimal] = input.split(".");
                    if (decimal.length > 2) {
                      e.target.value = `${integer}.${decimal.slice(0, 2)}`;
                    }
                  }
                }}
                onPaste={(e) => e.preventDefault()}
                onCopy={(e) => e.preventDefault()}
                onBlur={(e) => handleValidatePrice(e.target.value)}
                className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
              />
            </div>

            {isFocusOut.regularPrice || regularPrice.percentage ? (
              <div>
                <span className="text-[14px] font-normal text-blackShade">
                  {t("SELLING_PRICE")} :
                </span>
                <b className="text-[14px] font-semibold text-darkBlue">
                  {" "}
                  {regularPrice.price}
                </b>{" "}
                <span className="text-[13px] text-lightBlack">
                  ({regularPrice.percentage}%)
                </span>
              </div>
            ) : (
              ""
            )}

            {errors["regularPrice"] && (
              <span className="text-red-600 text-[12px]">
                {t(errors["regularPrice"].message)}
              </span>
            )}
          </div>
          <InputField
            name="sku"
            type="text"
            label={t("SKU")}
            placeholder={t("ENTER_SKU")}
            register={register}
            validationRules={validationRules.sku}
            errors={errors}
            maxLength={50}
          />
          <label className="block text-[14px] font-medium text-lightBlack mb-1">
            {t("DELIVERY_AREA")}
          </label>
          <div className="p-4 border-[1px] border-gray-300 rounded-[8px] mb-5">
            <div className="relative w-auto mb-5" ref={dropdownRef}>
              <label className="block text-[14px] font-medium text-lightBlack mb-1">
                {t("PROVINCE")}
              </label>
              <button
                type="button"
                onClick={toggleDropdown}
                className="w-full min-h-[49px] py-[6px] text-[14px] font-normal text-grey px-[12px] border border-whitesh rounded-[8px] text-left cursor-pointer"
              >
                <div className="flex justify-between items-center pr-5">
                  <div className="flex flex-wrap">
                    {selectedProvinceID.size > 0 ? (
                      <>
                        {Array.from(selectedProvinceID)
                          .slice(0, 2)
                          .map((id) => {
                            const province = provinceList?.find(
                              (cat) => cat.provinceID === id
                            );

                            if (!province) return null;
                            return (
                              <span
                                key={province?.provinceID}
                                className="bg-navyBlue text-white mb-1 text-[14px] font-normal rounded-[2px] py-[4px] px-[5px] flex items-center"
                                style={{
                                  border: "1px solid navyBlue",
                                  marginRight: "4px",
                                }}
                              >
                                {province?.name}
                                <icons.RxCross2
                                  size={16}
                                  className="ml-1 cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeSelectedCategory(
                                      province?.provinceID
                                    );
                                  }}
                                />
                              </span>
                            );
                          })}
                      </>
                    ) : (
                      <span>{t("SELECT_PROVINCE")}</span>
                    )}
                  </div>

                  {selectedProvinceID.size > 2 && (
                    <span className="text-[14px] text-grey">
                      +{selectedProvinceID.size - 2}
                    </span>
                  )}
                </div>
                <icons.IoMdArrowDropdown
                  size={28}
                  className="absolute text-lightGray right-2 top-12 transform -translate-y-1/2"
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
                      className="mr-4 checkbox"
                    />

                    {isAllSelected ? t("UN_SELECT") : t("SELECT")}
                  </label>

                  {provinceList?.map((val) => (
                    <label
                      key={val.provinceID}
                      className={`flex items-center py-[6px] px-[10px] cursor-pointer ${
                        val.provinceID === "all" ? "border-b border-gress" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedProvinceID.has(val.provinceID)}
                        onChange={() => handleCategoryToggle(val.provinceID)}
                        className="mr-4 checkbox !text-white"
                      />
                      {val.name}
                    </label>
                  ))}
                </div>
              )}
              {showError.province && (
                <span className="text-red-600 text-[12px]">
                  {t("PROVINCE_SELECT")}
                </span>
              )}
            </div>

            <div className="relative w-auto mb-5" ref={dropdownRef2}>
              <label className="block text-[14px] font-medium text-lightBlack mb-1">
                {t("MUNICIPALITY")}
              </label>
              <button
                type="button"
                onClick={toggleDropdown2}
                className="w-full min-h-[49px] py-[6px] text-[14px] font-normal text-grey px-[12px] border border-whitesh rounded-[8px] text-left cursor-pointer"
              >
                <div className="flex justify-between items-center pr-5">
                  <div className="flex flex-wrap">
                    {selectedMunicipalityID?.size > 0 ? (
                      Array.from(selectedMunicipalityID)
                        .slice(0, 2)
                        .map((id) => {
                          const municipal = municipality?.find(
                            (cat) => cat.id === id
                          );

                          if (!municipal) return null;

                          return (
                            <span
                              key={municipal.id || `municipal-${index}`}
                              className="bg-navyBlue text-white mb-1 text-[14px] font-normal rounded-[2px] py-[4px] px-[5px] flex items-center"
                              style={{
                                border: "1px solid navyBlue",
                                marginRight: "4px",
                              }}
                            >
                              {municipal?.municipalities}
                              {municipal?.province_name &&
                                ` (${municipal?.province_name})`}
                              <icons.RxCross2
                                size={16}
                                className="ml-1 cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeSelectedCategory2(municipal?.id);
                                }}
                              />
                            </span>
                          );
                        })
                    ) : (
                      <span>{t("SELECT_MUNICIPALITY")}</span>
                    )}
                  </div>

                  {selectedMunicipalityID.size > 2 && (
                    <span className="text-[14px] text-grey">
                      +{selectedMunicipalityID.size - 2}
                    </span>
                  )}
                </div>
                <icons.IoMdArrowDropdown
                  size={28}
                  className="absolute text-lightGray right-2 top-12 transform -translate-y-1/2"
                />
              </button>

              {isOpen2 && (
                <div
                  className="absolute pt-[6px] left-0 mt-[10px] w-full max-h-[250px] overflow-auto bg-white border border-gress rounded-[3px] shadow-md z-10"
                  style={{ boxShadow: "0 1px 5px #959595" }}
                >
                  {municipality.length ? (
                    <label className="flex items-center py-[6px] px-[10px] cursor-pointer border-b border-gress">
                      <input
                        type="checkbox"
                        checked={isAllSelected2}
                        onChange={handleSelectAllToggle2}
                        className="mr-4 checkbox"
                      />

                      {isAllSelected2 ? t("UN_SELECT") : t("SELECT")}
                    </label>
                  ) : (
                    <label className="text-xl font-medium pl-4">
                      {t("NO_DATA_AVAILABLE")}
                    </label>
                  )}

                  {municipality?.map((val) => (
                    <label
                      key={val.id}
                      className={`flex items-center py-[6px] px-[10px] cursor-pointer ${
                        val.id === "all" ? "border-b border-gress" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedMunicipalityID.has(val.id)}
                        onChange={() => handleCategoryToggle2(val.id)}
                        className="mr-4 checkbox"
                      />
                      <span className="flex-1 break-words">
                        {`${val.municipalities}`} {`(${val.province_name})`}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {showError.municipality && (
                <span className="text-red-600 text-[12px]">
                  {t("MUNICIPALITY_SELECT")}
                </span>
              )}
            </div>
          </div>

          {!isFoodType && (
            <div className="relative w-full mb-[20px]" id="sgipping">
              <label className="block text-[14px] font-medium text-lightBlack">
                {t("CONDITION")}
              </label>
              <select
                className={styles.filterSelect}
                {...register("condition", {
                  required: t("PLS_SELECT_CONDITION"),
                })}
              >
                <option value="">{t("SELECT_CONDITION")}</option>
                {selectCondition?.map((shipping) => (
                  <option key={shipping.id} value={shipping.id}>
                    {shipping.name}
                  </option>
                ))}
              </select>
              {errors["condition"] && (
                <span className="text-red-600 text-[12px]">
                  {errors["condition"].message}
                </span>
              )}
              <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
            </div>
          )}
          <div className="relative w-full mb-[20px]" id="deliType">
            <label className="block text-[14px] font-medium text-lightBlack">
              {t("DELIVERY_TYPE")}
            </label>

            <select
              className={styles.filterSelect}
              {...register("deliveryType", {
                required: t("PLS_SELECT_DELIVERY_TYPE"),
              })}
              value={selectedValue}
              onChange={handleChange}
            >
              <option value="">{t("SELECT_DELIVERY_TYPE")}</option>
              {deliveryType?.map((shipping) => (
                <option
                  key={shipping.id}
                  value={shipping.id}
                  disabled={shipping.id === "2" && internationalStatus === "0"}
                >
                  {shipping.name}
                </option>
              ))}
            </select>
            {errors["deliveryType"] && (
              <span className="text-red-600 text-[12px]">
                {errors["deliveryType"].message}
              </span>
            )}
            <icons.MdArrowDropDown className="absolute right-1 top-11 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />

            {/* Conditionally render the View Template button */}
            {(selectedValue === "1" || selectedValue === "2") && (
              <div className="flex justify-end w-full">
                <p
                  className="mt-2 text-darkpink  font-normal"
                  onClick={() => handleOpenNewTab(selectedValue)}
                >
                  {t("VIEW_TEMPLATE")}
                </p>
              </div>
            )}
          </div>
          <div className="flex gap-6 mobile:flex-col">
            <div className="w-[100%] datePickerProduct">
              <div className="block text-[14px] font-medium text-lightBlack">
                {t("SHOW_LIST_TILL")}
              </div>
              <DatePicker
                onFocus={(e) => {
                  e.preventDefault(); // Stops iOS keyboard from appearing
                  e.target.blur(); // Forces input to lose focus
                }}
                selected={listTillDate}
                onChange={(date) => setListTillDate(date)}
                minDate={new Date()}
                className="border-[1px] border-[solid] pl-2 h-[50px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt w-[100%]"
                placeholderText={t("SELECT_DATE")}
                dateFormat="yyyy-MM-dd"
              />
            </div>
          </div>
          <div className="flex items-center justify-between mt-6 mb-4">
            <span className="font-semibold text-lightBlack text-[15px]">
              {t("PRODUCT_IN_STOCKS")}
            </span>
            <button
              type="button"
              onClick={() => updateToggleStatus("inStocks")}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                toggleStatus.inStocks ? "bg-darkpink" : "bg-gress"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  toggleStatus.inStocks ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
          <div className="flex items-center justify-between mt-6 mb-4">
            <span className="font-semibold text-lightBlack text-[15px]">
              {t("ADD_TO_FEATURE_PRODUCT")}
            </span>
            <button
              type="button"
              onClick={() => updateToggleStatus("addToFeature")}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                toggleStatus.addToFeature ? "bg-darkpink" : "bg-gress"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  toggleStatus.addToFeature ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
          <div className="flex items-center justify-between mt-6 mb-4">
            <span className="font-semibold text-lightBlack text-[15px]">
              {t("ADD_SELLER_WARRANTY")}
            </span>
            <button
              type="button"
              onClick={() => updateToggleStatus("addSellerWarranty")}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                toggleStatus.addSellerWarranty ? "bg-darkpink" : "bg-gress"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  toggleStatus.addSellerWarranty ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
          {toggleStatus.addSellerWarranty && (
            <div className="relative w-full mb-[20px]" id="sgipping">
              <select
                className={styles.filterSelect}
                {...register("warranty", {
                  required: t("PLS_SELECT_WARRANTY"),
                })}
                onChange={(e) => {
                  register("warranty").onChange(e); // Call the React Hook Form handler
                }}
              >
                <option value="">{t("SELECT_WARRANTY")}</option>
                {warrantyData?.map((data) => (
                  <option
                    key={data.warrantyDurationID}
                    value={data.warrantyDurationID}
                  >
                    {data.duration}
                  </option>
                ))}
              </select>
              {errors["warranty"] && (
                <span className="text-red-600 text-[12px]">
                  {errors["warranty"].message}
                </span>
              )}
              <icons.MdArrowDropDown className="absolute right-1 top-6 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
            </div>
          )}
          <div className="flex items-center justify-between mt-6 mb-4">
            <span className="font-semibold text-lightBlack text-[15px]">
              {t("ALLOW_MAKE_AND_OFFER")}
            </span>
            <button
              type="button"
              onClick={() => updateToggleStatus("allowOffer")}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                toggleStatus.allowOffer ? "bg-darkpink" : "bg-gress"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  toggleStatus.allowOffer ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
          {selectedValue !== "3" && (
            <div className="flex items-center justify-between mt-6 mb-4">
              <span className="font-semibold text-lightBlack text-[15px]">
                {t("RETURN_IS_AVAILABLE")}
              </span>
              <button
                type="button"
                onClick={() => updateToggleStatus("isReturnAvailable")}
                className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                  toggleStatus.isReturnAvailable ? "bg-darkpink" : "bg-gress"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                    toggleStatus.isReturnAvailable ? "translate-x-6" : ""
                  }`}
                ></span>
              </button>
            </div>
          )}
          {selectedValue !== "3" && toggleStatus.isReturnAvailable && (
            <div className="mb-5">
              <div>
                <input
                  type={"text"}
                  placeholder={t("MAXIMUM_DAY_OF_RETURNING")}
                  {...register("returnDays", validationRules.returnDays)}
                  maxLength={3}
                  onInput={(e) => {
                    let input = e.target.value;

                    // Prevent leading zero
                    if (input.startsWith("0")) {
                      e.target.value = input.slice(1); // Remove the leading zero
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
              {errors["returnDays"] && (
                <span className="text-red-600 text-[12px]">
                  {t(errors["returnDays"].message)}
                </span>
              )}
            </div>
          )}
          <div>
            <div className="font-semibold text-blackTxt text-[20px] mt-5">
              {t("CONTAIN_OF_PACKAGE")}
            </div>
            <div className="flex justify-end">
              <button
                className="bg-[#ffe5ee] text-darkpink text-[15px] font-semibold py-2 px-4 rounded-lg "
                type="button"
                onClick={() => handleAddPackage()}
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
              className="w-full h-[50px] p-2 border-[1px] border-whitesh rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] mt-5"
            />
            <div>
              {packages?.map((val, ind) => {
                return (
                  <div
                    key={ind}
                    className="w-full h-[50px] p-3 border-[1px] border-gray-300 rounded-[8px] focus:border-4 mt-2 flex justify-between gap-4"
                  >
                    <div
                      className="text-[14px] text-blackTxt whitespace-nowrap overflow-x-auto w-full"
                      style={{ scrollbarWidth: "none" }}
                    >
                      {val}
                    </div>
                    <div className="bg-[#f0efef] rounded-full w-[32px] h-[32px] flex items-center justify-center">
                      <icons.RxCross2
                        size={24}
                        color="#a0a0a0"
                        className="cursor-pointer"
                        onClick={() => handleDeletePackage(val, ind)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
                {t("NEXT")}
              </button>
            </div>
          </div>
        </div>
      </form>
      <PriceModal
        showPriceModal={showPriceModal}
        setShowPriceModal={setShowPriceModal}
        handleCloseModal={handleCloseModal}
      />
      <DeliveryTypeModal
        isModalOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
      />
    </div>
  );
}
