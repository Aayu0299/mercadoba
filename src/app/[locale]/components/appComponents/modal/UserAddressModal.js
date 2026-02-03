"use client";
import { useTranslations } from "next-intl";
import {
  AddWarehouseAddress,
  getMunicipalityData,
  getProvinceData,
  postUserAddress,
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
import Toster from "@/app/utils/Toaster";
import { fetchUserAddress } from "@/app/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { usePathname } from "@/i18n/routing";
import { ROUTES } from "@/app/utils/Constant";

//-------function for add address-------------
export default function UserAddressModal({
  isModalOpen,
  isModalClose,
  buttonText,
  getaddress,
  callGetApi,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const dispatch = useDispatch();
  const { setLoading } = useLoader();
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const pathname = usePathname("");
  const [countryData, setCountryData] = useState({
    dialCode: "",
    countryName: "",
    countryCode: "",
  });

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

  // after province selected munciplity list
  const getMunicipalityList = async (provinceID) => {
    const params = { province_ids: provinceID };
    try {
      const response = await getMunicipalityData(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setMunicipality(response?.data?.municipalities);
      }
    } catch (error) {}
  };

  const onSubmit = (formdata) => {
    pathname == ROUTES.SELLER_ACCOUNT
      ? wareHouseAddressApi(formdata)
      : addressApi(formdata);
  };

  // user address api
  const addressApi = async (formdata) => {
    const postData = new FormData();
    postData.append("name", formdata ? formdata?.fullName : "");
    postData.append("phone_number", formdata ? formdata?.mobileNumber : "");
    postData.append(
      "dial_code",
      countryData?.dialCode?.startsWith("+")
        ? countryData.dialCode
        : `+${countryData?.dialCode || ""}`
    );
    postData.append("house_number", formdata ? formdata?.fullAddress : "");
    postData.append("city", formdata ? formdata?.city : "");
    postData.append("country", countryData ? countryData?.countryName : "");
    postData.append(
      "country_code",
      countryData ? countryData?.countryCode : ""
    );
    postData.append("add_province", selectedProvinceID);
    postData.append("municipalities", selectedMunicipalityID);
    // postData.append("type", 1);
    try {
      setLoading(true);
      const response = await postUserAddress(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        isModalClose();
        dispatch(fetchUserAddress());
        reset();
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");
        setCountryData("");
        if (callGetApi && getaddress) {
          Toster(msg, "success");
          getaddress();
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  // warehouse adress api
  const wareHouseAddressApi = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata ? formdata?.fullName : "");
    postData.append("mobile_number", formdata ? formdata?.mobileNumber : "");
    postData.append("zip_code", formdata ? formdata?.zipCode : "");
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
    try {
      setLoading(true);
      const response = await AddWarehouseAddress(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        isModalClose();
        dispatch(fetchUserAddress());
        reset();
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");
        setCountryData("");
        Toster(msg, "success");
        getaddress();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleCancelButton = () => {
    isModalClose();
    reset();
    setSelectedProvinceID("");
    setSelectedMunicipalityID("");
    setCountryData("");
  };

  return (
    <div>
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50 overflow-y-auto">
          <div className="bg-white w-full max-w-[500px] mt-[30px] rounded-[15px] sm:mx-auto m-3 self-start">
            {/* Modal Header */}
            <h3 className="text-[20px] font-medium p-4 border-b ">
              {t("ADD_ADDRESS")}
            </h3>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="p-4 pb-[30px]">
                <div>
                  <h2 className="text-[18px] font-medium text-blackTxt mb-[15px]">
                    {t("CONTACT_DETAIL")}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 sm:gap-4 mb-5">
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
                        required={true}
                      />
                    </div>
                  </div>
                </div>

                {pathname != ROUTES.SELLER_ACCOUNT && (
                  <h2 className="text-[18px] font-medium text-blackTxt mb-[15px]">
                    {t("ADDRESS")} :
                  </h2>
                )}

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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1 sm:gap-4 mb-5">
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

                    {pathname == ROUTES.SELLER_ACCOUNT && (
                      <div className="w-full">
                        <InputField
                          name="zipCode"
                          type="text"
                          label={t("ZIP_CODE")}
                          placeholder={t("ENTER_ZIP")}
                          register={register}
                          maxLength={10}
                          validationRules={validationRules.zipCode}
                          errors={errors}
                          required={true}
                        />
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4 mb-5">
                    {/* Province Field */}
                    <div>
                      <label className="block font-medium text-blackTxt mb-1 text-[14px]">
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
                        value={selectedProvinceID}
                        onChange={handleProvinceChange}
                      >
                        <option value="" disabled>
                          {t("SELECT_TEXT")}
                        </option>
                        {provinceList?.length > 0 &&
                          provinceList?.map((item) => (
                            <option
                              key={item.provinceID}
                              value={item.provinceID}
                            >
                              {item.name}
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
                      <label className="block font-medium text-blackTxt mb-1 text-[14px]">
                        {t("MUNICIPALITY")}
                        <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
                          *
                        </span>
                      </label>

                      {municipality?.length > 0 ? (
                        <select
                          className="w-full border border-whitesh h-[50px] rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2"
                          {...register("municipality", {
                            required: t("MUNICIPALITY_SELECT"),
                          })}
                          value={selectedMunicipalityID}
                          onChange={(e) => {
                            handleMunicipalityChange(e);
                            setSelectedMunicipalityID(e.target.value);
                          }}
                        >
                          <option value="" disabled>
                            {t("SELECT_TEXT")}
                          </option>
                          {municipality?.length > 0 &&
                            municipality?.map((item, index) => (
                              <option key={index} value={item.id}>
                                {item.municipalities}
                              </option>
                            ))}
                        </select>
                      ) : (
                        <div className="w-full flex justify-center flex-col border border-whitesh h-[50px] rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2">
                          {t("SELECT_TEXT")}
                        </div>
                      )}

                      {errors.municipality && (
                        <p className="text-red-500 text-[12px] mt-1">
                          {errors.municipality.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {/* Modal Footer */}
              <div className="p-3 text-end flex flex-wrap justify-end items-center border-t border-borderGrey">
                <button
                  className="text-[15px] font-semibold text-white bg-greyBackGround rounded-[25px] px-4 py-2 m-1"
                  type="button"
                  onClick={handleCancelButton}
                >
                  {t("CANCEL")}
                </button>
                <button
                  className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-5 py-2 m-1"
                  type="submit"
                >
                  {buttonText}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
