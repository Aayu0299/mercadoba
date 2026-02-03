"use client";

import { useTranslations } from "next-intl";
import {
  getMunicipalityData,
  getProvinceData,
  updateWarehouseAddress,
} from "@/app/services/APIClient";
import { useCallback, useEffect, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useForm } from "react-hook-form";
import {
  CountryNumberField,
  InputField,
} from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import styles from "../myAccount/MyAccount.module.css";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";
import qs from "qs";
import Toster from "@/app/utils/Toaster";

//------function for update warehouse address fleld-----------
export default function EditWarehouseAddress() {
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const [countryData, setCountryData] = useState({
    dialCode: "",
    countryName: "",
    countryCode: "",
  });
  const [addressData, setAddressData] = useState(null);
  const [mobileNumber, setMobileNumber] = useState("");
  const warehouseId = addressData?.id;

  useEffect(() => {
    // Retrieve data from sessionStorage
    const storedData = sessionStorage.getItem("editWarehouseData");
    if (storedData) {
      setAddressData(JSON.parse(storedData));
    } else {
      router.push(ROUTES.SELLER_ACCOUNT);
    }
  }, [router]);

  // ------function for get Province list api--------
  const getProvinceList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getProvinceData();
      setLoading(false);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setProvinceList(response?.data?.province);
      }
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getProvinceList();
  }, [getProvinceList]);

  const handleProvinceChange = (event) => {
    const provinceID = event.target.value;
    setSelectedProvinceID(provinceID);
    setValue("province", provinceID);
    clearErrors("province");
    getMunicipalityList(provinceID);
  };

  const handleMunicipalityChange = (event) => {
    const municipalityID = event.target.value;
    setSelectedMunicipalityID(municipalityID);
    setValue("municipality", municipalityID);
    clearErrors("municipality");
  };

  const getMunicipalityList = async (provinceID) => {
    const params = { province_ids: provinceID };
    try {
      const response = await getMunicipalityData(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setMunicipality(response?.data?.municipalities);
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (addressData) {
      setValue("fullName", addressData?.full_name || "");
      setValue("fullAddress", addressData?.warehouse_address || "");
      setValue("city", addressData?.city || "");
      setValue("zipCode", addressData?.zip_code || "");

      const phoneNumber = addressData?.mobile_number || "";
      setValue("mobileNumber", phoneNumber);
      setMobileNumber(phoneNumber);

      setCountryData(
        addressData?.country
          ? {
              countryName: addressData?.country,
              dialCode: addressData?.phone_dial_code,
              countryCode: addressData?.country_code?.toLowerCase(),
            }
          : null
      );

      const userProvinceID = addressData?.province_id || "";
      setSelectedProvinceID(userProvinceID);
      setValue("province", addressData?.province_id || "");

      if (userProvinceID) {
        getMunicipalityList(userProvinceID);
      }
    }
  }, [addressData, setValue]);

  // Handle municipality selection once the municipality array is populated
  useEffect(() => {
    if (municipality?.length > 0 && addressData?.municipalities_id) {
      const userMunicipalityID = addressData?.municipalities_id;
      const matchingMunicipality = municipality?.find((item) => {
        return item?.id === userMunicipalityID;
      });

      if (matchingMunicipality) {
        setSelectedMunicipalityID(matchingMunicipality.id);
        setValue("municipality", matchingMunicipality.id);
      }
    }
  }, [municipality, addressData, setValue]);

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata ? formdata?.fullName : "");
    postData.append("mobile_number", formdata ? formdata?.mobileNumber : "");
    postData.append(
      "phone_dial_code",
      countryData?.dialCode?.startsWith("+")
        ? countryData.dialCode
        : `+${countryData?.dialCode || ""}`
    );
    postData.append("address", formdata ? formdata?.fullAddress : "");
    postData.append("city", formdata ? formdata?.city : "");
    postData.append("country", countryData ? countryData?.countryName : "");
    postData.append(
      "country_code",
      countryData ? countryData?.countryCode?.toUpperCase() : ""
    );
    postData.append("province", selectedProvinceID);
    postData.append("municipalities", selectedMunicipalityID);
    postData.append("zip_code", formdata ? formdata?.zipCode : "");
    postData.append("address_id", warehouseId);

    const dataObject = {};
    postData.forEach((value, key) => {
      dataObject[key] = value;
    });

    const urlEncodedData = qs?.stringify(dataObject);

    try {
      setLoading(true);
      const response = await updateWarehouseAddress(urlEncodedData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        router.push(ROUTES.SELLER_ACCOUNT);
        reset();
        sessionStorage.setItem("activeTab", true);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className="commonPadding commonTopSpace">
      <div className="p-[20px] shadow-switchShadow rounded-[15px] bg-white w-full md:max-w-[50%] mx-auto mb-[30px]">
        <div className="bg-white w-full max-w-[500px] rounded-[15px] mx-auto">
          <h2 className="text-[24px] text-blackTxt font-semibold mb-[25px]">
            {t("EDIT_ADDRESS")}
          </h2>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
              <h2 className="mt-[10px] text-[18px] mb-[.5rem] font-medium leading-[1.2]">
                {t("CONTACT_DETAIL")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name Field */}
                <div>
                  <InputField
                    name="fullName"
                    type="text"
                    label={t("FULLNAME")}
                    placeholder={t("ENTER_FULLNAME")}
                    register={register}
                    maxLength={50}
                    validationRules={validationRules.fullName}
                    errors={errors}
                    required={true}
                  />
                </div>
                {/* Mobile Number Field */}
                <div>
                  <CountryNumberField
                    label={t("MOBILE_NUMBER")}
                    name="mobileNumber"
                    register={register}
                    errors={errors}
                    validationRules={validationRules.mobileNumber}
                    setValue={setValue}
                    clearErrors={clearErrors}
                    setCountryData={setCountryData}
                    countryData={countryData}
                    mobileNumber={mobileNumber}
                    required={true}
                  />
                </div>
              </div>
            </div>
            <h2 className="text-blackTxt mb-[15px] mt-[10px] text-[18px] font-medium leading-[1.2]">
              {t("ADDRESS")} :
            </h2>
            <div className="mb-3">
              <InputField
                name="fullAddress"
                type="text"
                label={t("FULLADDRESS")}
                placeholder={t("ENTER_ADDRESS")}
                register={register}
                maxLength={100}
                validationRules={validationRules.fullAddress}
                errors={errors}
                required={true}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {/* City Field */}
                <InputField
                  name="city"
                  type="text"
                  label={t("CITY")}
                  placeholder={t("ENTER_CITY")}
                  register={register}
                  maxLength={50}
                  validationRules={validationRules.city}
                  errors={errors}
                  required={true}
                />

                <div className="w-full">
                  <InputField
                    name="zipCode"
                    type="text"
                    label={t("ZIP_CODE")}
                    placeholder={t("ENTER_BUSINESS_ZIP")}
                    register={register}
                    maxLength={10}
                    validationRules={validationRules.zipCode}
                    errors={errors}
                    required={true}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {/* Province Field */}
                <div>
                  <label className="block font-medium text-lightBlack mb-1 text-[14px]">
                    {t("PROVINCE")}
                    <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
                      *
                    </span>
                  </label>
                  <select
                    className="w-full border border-whitesh h-[50px] rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2"
                    {...register("province", {
                      required: t("PROVINCE_SELECT"),
                    })}
                    value={selectedProvinceID} // Bind the selected value to state
                    onChange={handleProvinceChange} // Call the handler on change
                  >
                    <option value="" key={0}>
                      {t("SELECT_TEXT")}
                    </option>
                    {provinceList?.length > 0 &&
                      provinceList?.map((item, index) => (
                        <option key={index + 1} value={item?.provinceID}>
                          {item?.name}
                        </option>
                      ))}
                  </select>
                  {errors.province && (
                    <p className="text-red-500 text-[12px] mt-1">
                      {errors.province.message}
                    </p>
                  )}
                </div>
                {/* Municipality Field */}
                <div>
                  <label className="block font-medium text-lightBlack mb-1 text-[14px]">
                    {t("MUNICIPALITY")}
                    <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
                      *
                    </span>
                  </label>
                  <select
                    className="w-full border border-whitesh h-[50px] rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2"
                    {...register("municipality", {
                      required: t("MUNICIPALITY_SELECT"),
                    })}
                    value={selectedMunicipalityID} // Controlled by state
                    onChange={(e) => {
                      handleMunicipalityChange(e);
                      setSelectedMunicipalityID(e.target.value); // Update state
                    }}
                  >
                    <option key={0} value="">
                      {t("SELECT_TEXT")}
                    </option>
                    {municipality?.length > 0 &&
                      municipality?.map((item, index) => (
                        <option key={index + 1} value={item?.id}>
                          {item?.municipalities}
                        </option>
                      ))}
                  </select>
                  {errors.municipality && (
                    <p className="text-red-500 text-[12px] mt-1">
                      {errors.municipality.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center">
              <button
                className={styles.backButton}
                type="button"
                onClick={() => {
                  router.push(ROUTES.SELLER_ACCOUNT);
                  sessionStorage.setItem("activeTab", true);
                }}
              >
                {t("BACK")}
              </button>
              <button className={styles.saveButton} type="submit">
                {t("SAVE")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
