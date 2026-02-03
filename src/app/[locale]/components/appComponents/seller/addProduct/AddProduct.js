"use client";

import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import CategoryInfo from "./CategoryInfo";
import VideoModal from "./VideoModal";
import { useForm } from "react-hook-form";
import BasicInfo from "./BasicInfo";
import PickupAddress from "./PickupAddress";
import VariantInfo from "./VariantInfo";
import ProductImage from "./ProductImage";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  getProductDetailData,
  wareHouseAddress,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";

export default function AddProduct() {
  const t = useTranslations();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userId = userInfo?.user_detail?.userID;
  const params = useParams();
  const productID = params.id;
  const [categories, setCategories] = useState([]);
  const [isFoodType, setIsFoodType] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [varients, setVarients] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [steps, setSteps] = useState([
    {
      key: "CATEGORY_INFO",
      label: "ADD_PRODUCT_CATEGORY",
      isDone: true,
    },
    {
      key: "BASIC_INFO",
      label: "PRODUCT_BASIC_INFO",
      isDone: false,
    },
    {
      key: "PRODUCT_VARIANT_INFO",
      label: "ADD_PRODUCT_VARIANT",
      isDone: false,
    },
    {
      key: "PRODUCT_IMAGE",
      label: "ADD_PRODUCT_IMAGE",
      isDone: false,
    },
  ]);

  const [activeStep, setActiveStep] = useState(steps[0]);
  const [categoryData, setCategoryData] = useState();

  // basic info
  const [formData, setFormData] = useState({});
  const [warrantyData, setWarrantyData] = useState([]);
  const [isMakeOffer, setIsMakeOffer] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [provinceList, setProvinceList] = useState([]);
  const [municipality, setMunicipality] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState(new Set());
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState(
    new Set()
  );
  const [selectedShipping, setSelectedShipping] = useState(1);
  const [listTillDate, setListTillDate] = useState("");
  const [toggleStatus, setToggleStatus] = useState({
    inStocks: false,
    addToFeature: false,
    addSellerWarranty: true,
    isReturnAvailable: false,
    acceptCOD: false,
    allowOffer: false,
    allowPickup: false,
    allowDelivery: true,
  });
  const [packages, setPackages] = useState([]);
  const [adminCommission, setAdminCommission] = useState();
  const [regularPrice, setRegularPrice] = useState({
    price: "",
    percentage: "",
  });
  const [offerPrice, setofferPrice] = useState({
    price: "",
    percentage: "",
  });

  const [productDetail, setProductDetail] = useState(null);
  const [selectedValue, setSelectedValue] = useState("");
  const [isBack, setIsBack] = useState(false);

  //pick up address
  const [selectedMunicipalities, setSelectedMunicipalities] = useState({});

  //add variant and price
  const [variantData, setVariantData] = useState([]);

  //product image
  const [productImage, setProductImage] = useState([]);
  const [productFeatures, setProductFeatures] = useState([]);
  const [warehouseAddresses, setWarehouseAddresses] = useState([]);
  const [selectedWarehouses, setSelectedWarehouses] = useState([]);
  const { setLoading } = useLoader();

  // Fetch warehouse addresses based on selected provinces
  const getWareHouseAddress = useCallback(async () => {
    const postData = new FormData();
    postData.append("provinces", Array.from(selectedProvinceID).join(","));
    try {
      setLoading(true);
      const response = await wareHouseAddress(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setWarehouseAddresses(response?.data?.warehouseAddress || []);
      }
    } catch (error) {
      // Optional: handle error
    } finally {
      setLoading(false);
    }
  }, [setLoading, selectedProvinceID]); // Include anything used inside the function

  useEffect(() => {
    getWareHouseAddress();
  }, [getWareHouseAddress]); // Now safe

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm();

  const handleWatchVideo = () => {
    setShowModal(true);
  };

  // function for get product detail
  const getProductDetail = useCallback(async () => {
    if (!productID) return;

    const params = { userID: userId };
    try {
      setLoading(true);
      const response = await getProductDetailData(productID, params);
      if (response) {
        setProductDetail(response?.data?.product_detail);
      }
    } catch (error) {
      console.error("Error fetching product detail:", error);
    } finally {
      setLoading(false);
    }
  }, [productID, setLoading]);

  useEffect(() => {
    if (productID) {
      getProductDetail();
    }
  }, [productID, getProductDetail]);

  return (
    <>
      <div className="commonPadding commonTopSpace mb-6">
        {!productID && (
          <div className="flex justify-center items-center gap-4 mb-4">
            <div className="text-darkpink">{t("LEARN_ADD_PRO_VIDEO")}</div>
            <div>
              <button
                className="bg-darkBlue text-white text-[15px] font-normal py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95"
                onClick={() => handleWatchVideo()}
              >
                {t("WATCH_VIDEO")}
              </button>
            </div>
          </div>
        )}
        <div className="box rounded-xl shadow-boxShad">
          <div className="steps">
            <ul className="nav">
              {steps?.map((step, i, arr) => {
                return (
                  <li
                    key={i}
                    className={`${
                      activeStep.key === step.key ? "active" : ""
                    } ${step.isDone ? "done" : ""} ${
                      i == 0 ? "rounded-tl-lg" : ""
                    }`}
                  >
                    <div
                      className={`${
                        i == 0 ? "rounded-tl-lg" : ""
                      } flex flex-col gap-1 justify-center`}
                    >
                      <span className="text-[16px] font-semibold minDesktop:text-[14px]">
                        {t(step.key)}
                      </span>
                      <span className="text-[12px] font-normal">
                        {t(step.label)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="step-component">
            {activeStep.key == "CATEGORY_INFO" && (
              <CategoryInfo
                categories={categories}
                setCategories={setCategories}
                selectedCategories={selectedCategories}
                setSelectedCategories={setSelectedCategories}
                brands={brands}
                setBrands={setBrands}
                selectedVariant={selectedVariant}
                setSelectedVariant={setSelectedVariant}
                varients={varients}
                setVarients={setVarients}
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                steps={steps}
                setSteps={setSteps}
                register={register}
                setValue={setValue}
                handleSubmit={handleSubmit}
                errors={errors}
                clearErrors={clearErrors}
                categoryData={categoryData}
                setCategoryData={setCategoryData}
                productDetail={productID ? productDetail : null}
                setVariantData={setVariantData}
                isBack={isBack}
                setIsBack={setIsBack}
                setIsFoodType={setIsFoodType}
              />
            )}
            {activeStep.key == "BASIC_INFO" && (
              <BasicInfo
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                steps={steps}
                setSteps={setSteps}
                register={register}
                setValue={setValue}
                handleSubmit={handleSubmit}
                errors={errors}
                clearErrors={clearErrors}
                isMakeOffer={isMakeOffer}
                setIsMakeOffer={setIsMakeOffer}
                setProductDetail={setProductDetail}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                provinceList={provinceList}
                setProvinceList={setProvinceList}
                municipality={municipality}
                setMunicipality={setMunicipality}
                selectedProvinceID={selectedProvinceID}
                setSelectedProvinceID={setSelectedProvinceID}
                selectedMunicipalityID={selectedMunicipalityID}
                setSelectedMunicipalityID={setSelectedMunicipalityID}
                selectedShipping={selectedShipping}
                setSelectedShipping={setSelectedShipping}
                listTillDate={listTillDate}
                setListTillDate={setListTillDate}
                toggleStatus={toggleStatus}
                setToggleStatus={setToggleStatus}
                packages={packages}
                setPackages={setPackages}
                warrantyData={warrantyData}
                setWarrantyData={setWarrantyData}
                adminCommission={adminCommission}
                setAdminCommission={setAdminCommission}
                regularPrice={regularPrice}
                setRegularPrice={setRegularPrice}
                offerPrice={offerPrice}
                setofferPrice={setofferPrice}
                setFormData={setFormData}
                productDetail={productID ? productDetail : null}
                selectedValue={selectedValue}
                setSelectedValue={setSelectedValue}
                isBack={isBack}
                setIsBack={setIsBack}
                isFoodType={isFoodType}
              />
            )}
            {activeStep?.key == "PICKUP_ADDRESS" && (
              <PickupAddress
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                steps={steps}
                setSteps={setSteps}
                provinceList={provinceList}
                municipality={municipality}
                selectedProvinceID={selectedProvinceID}
                selectedMunicipalityID={selectedMunicipalityID}
                selectedMunicipalities={selectedMunicipalities}
                setSelectedMunicipalities={setSelectedMunicipalities}
                warehouseAddresses={warehouseAddresses}
                setWarehouseAddresses={setWarehouseAddresses}
                selectedWarehouses={selectedWarehouses}
                setSelectedWarehouses={setSelectedWarehouses}
                productDetail={productID ? productDetail : null}
              />
            )}
            {activeStep?.key == "PRODUCT_VARIANT_INFO" && (
              <VariantInfo
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                steps={steps}
                setSteps={setSteps}
                varients={varients}
                variantData={variantData}
                setVariantData={setVariantData}
                adminCommission={adminCommission}
                categoryData={categoryData}
                formData={formData}
                isMakeOffer={isMakeOffer}
                selectedVariant={selectedVariant}
                setSelectedVariant={setSelectedVariant}
              />
            )}
            {activeStep?.key == "PRODUCT_IMAGE" && (
              <ProductImage
                activeStep={activeStep}
                setActiveStep={setActiveStep}
                steps={steps}
                setSteps={setSteps}
                productImage={productImage}
                setProductImage={setProductImage}
                register={register}
                setValue={setValue}
                handleSubmit={handleSubmit}
                errors={errors}
                isMakeOffer={isMakeOffer}
                productFeatures={productFeatures}
                setProductFeatures={setProductFeatures}
                formData={formData}
                setFormData={setFormData}
                selectedProvinceID={selectedProvinceID}
                selectedMunicipalityID={selectedMunicipalityID}
                selectedShipping={selectedShipping}
                toggleStatus={toggleStatus}
                listTillDate={listTillDate}
                startDate={startDate}
                endDate={endDate}
                packages={packages}
                regularPrice={regularPrice}
                offerPrice={offerPrice}
                variantData={variantData}
                warehouseAddresses={warehouseAddresses}
                setWarehouseAddresses={setWarehouseAddresses}
                selectedWarehouses={selectedWarehouses}
                setSelectedProvinceID={setSelectedProvinceID}
                selectedValue={selectedValue}
                setSelectedValue={setSelectedValue}
                productDetail={productID ? productDetail : null}
                productID={productID}
              />
            )}
          </div>
        </div>
      </div>

      <VideoModal showModal={showModal} setShowModal={setShowModal} />
    </>
  );
}
