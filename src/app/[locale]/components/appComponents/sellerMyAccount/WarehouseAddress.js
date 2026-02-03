"use client";

import { useTranslations } from "next-intl";
import styles from "../myAccount/MyAccount.module.css";
import { icons } from "../../commonComponents/Icons";
import UserAddressModal from "../modal/UserAddressModal";
import { useCallback, useEffect, useState } from "react";
import {
  deleteWarehouseAddress,
  getMunicipalityData,
  getProvinceData,
  wareHouseAddressList,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { LIMIT, ROUTES } from "@/app/utils/Constant";
import DeleteAlertModal from "../myAccount/DeleteAlert";
import Toster from "@/app/utils/Toaster";
import { useRouter } from "@/i18n/routing";

//--------function for warehouse address---------------
export default function WarehouseAddress() {
  const t = useTranslations();
  const router = useRouter();
  const { setLoading } = useLoader();
  const [isAddress, setIsAddress] = useState(false);
  const [address, setAddress] = useState([]);
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const [offset, setOffset] = useState(0);
  const limit = LIMIT.TEN;
  const [totalRecords, setTotalRecords] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const getaddressDetails = useCallback(
    async (offset) => {
      const params = {
        province: selectedProvinceID,
        municipalities: selectedMunicipalityID,
        limit: limit,
        offset: offset,
      };
      try {
        setIsLoading(true);
        setLoading(true);
        const response = await wareHouseAddressList(params);
        if (response?.status_code === STATUS_CODES.SUCCESS) {
          if (response?.data?.warehouseAddress?.list) {
            setAddress(
              (prevProducts) =>
                offset === 0
                  ? response?.data?.warehouseAddress?.list // Replace products if offset is 0
                  : [...prevProducts, ...response?.data?.warehouseAddress?.list] // Append for subsequent offsets
            );
            setTotalRecords(response?.data?.warehouseAddress?.totalCount || 0);
          } else {
            setTotalRecords("");
          }
        }
        setLoading(false);
        setIsLoading(false);
      } catch (error) {
        setLoading(false);
        setIsLoading(false);
      }
    },
    [selectedProvinceID, selectedMunicipalityID, setLoading, limit]
  );

  useEffect(() => {
    setAddress([]);
    setOffset(0);
    getaddressDetails(0);
  }, [getaddressDetails]);

  useEffect(() => {
    if (offset > 0) {
      getaddressDetails(offset);
    }
  }, [offset, getaddressDetails]);

  const handleLoadMore = () => {
    if (!isLoading && address?.length < totalRecords) {
      setOffset((prevOffset) => prevOffset + 1);
    }
  };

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
    setAddress([]);
    setOffset(0);
    getMunicipalityList(provinceID);
  };

  const handleMunicipalityChange = (event) => {
    const municipalityID = event.target.value;
    setSelectedMunicipalityID(municipalityID);
    setAddress([]);
    setOffset(0);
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

  const handleClearFilters = () => {
    setSelectedProvinceID("");
    setSelectedMunicipalityID("");
    setAddress([]);
    setOffset(0);
    getaddressDetails(0);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      const response = await deleteWarehouseAddress(id);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        getaddressDetails(0);
        setDeleteModal(false);
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    router.push(
      {
        pathname: ROUTES.EDIT_WAREHOUSE_ADDRESS,
      },
      undefined,
      { shallow: true }
    );

    // Store the full item in sessionStorage (or context for better management)
    sessionStorage.setItem("editWarehouseData", JSON.stringify(item));
  };

  return (
    <div className={styles.mainBox}>
      <div className="sm:flex justify-between items-center">
        <div className="mb-[20px]">
          <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
            {t("SAVED_ADDRESS")}
          </h2>
          <p className="text-accountGray text-[clamp(14px,_3vw,_10px)]">
            {t("UPDATE_ADDRESS")}
          </p>
        </div>
        <div
          className="flex justify-between items-center font-semibold text-[clamp(15px,_3vw,_10px)] px-[10px] py-[7px] border border-dashed border-lightGrayShade cursor-pointer hover:text-darkpink rounded-[5px]
           w-fit sm:w-full max-w-[150px] sm:max-w-[108px] mb-[20px]"
          onClick={() => setIsAddress(true)}
        >
          <icons.IoIosAddCircleOutline className="mr-[5px] text-[clamp(20px,_3vw,_15px)]" />
          {t("ADD_NEW")}
        </div>
      </div>

      <div>
        {/* Province Field */}
        <div>
          <label className="block mb-1 text-[1rem] font-normal leading-normal text-blackShade">
            {t("FILTER_PROVINCE")}
          </label>
          <select
            className="w-full border border-whitesh h-[50px] rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2 cursor-pointer"
            value={selectedProvinceID}
            onChange={handleProvinceChange}
          >
            <option value="" disabled>
              {t("SELECT_PROVINCE")}
            </option>
            {provinceList?.length > 0 &&
              provinceList?.map((item) => (
                <option key={item.provinceID} value={item.provinceID}>
                  {item.name}
                </option>
              ))}
          </select>
        </div>

        {/* Municipality Field */}
        <div>
          <label className="block mb-1 mt-4 text-[1rem] font-normal leading-normal text-blackShade">
            {t("FILTER_MUNCIPALITY")}
          </label>
          <select
            className="w-full border border-whitesh h-[50px] mb-4 rounded-[8px] focus:outline-none text-blackTxt text-[14px] bg-white px-2 cursor-pointer"
            value={selectedMunicipalityID}
            onChange={(e) => {
              handleMunicipalityChange(e);
              setSelectedMunicipalityID(e.target.value);
            }}
          >
            <option value="" disabled>
              {t("SELECT_MUNICIPALITY")}
            </option>
            {municipality?.length > 0 &&
              municipality?.map((item, index) => (
                <option key={index} value={item.id}>
                  {item.municipalities}
                </option>
              ))}
          </select>
        </div>
        <div className="text-right">
          <button
            className={`bg-blueShade border border-blueShade text-white text-base font-normal px-3 py-[6px] rounded hover:scale-[0.95] transition-all ease-in-out duration-300 `}
            onClick={handleClearFilters}
          >
            {t("CLEAR_FILTER")}
          </button>
        </div>
      </div>
      <div className="max-h-[560px] overflow-y-auto overflow-x-hidden border border-whitesh mr-[25px] mt-[15px] rounded-[6px] p-[10px] w-full">
        <div className="grid grid-cols-12 sm:gap-5 desktop:gap-5">
          {address?.length > 0 &&
            address?.map((item, index) => (
              <div
                className="col-span-12 md:col-span-6 sm:col-span-6 mb-[20px] sm:mb-0"
                key={index}
              >
                <div className="p-[20px] h-full w-full m-0 cursor-pointer bg-white rounded-[5px] border-[1px] border-[solid] border-[#e8e8e8] hover:scale-[1.02] transform transition-transform duration-300 shadow-tabShadow">
                  <h5 className="text-[clamp(13px,_3vw,_8px)] text-lightGrayShade font-medium">
                    {t("CONTACT_DETAIL")}{" "}
                    <strong className="text-darkBlue font-semibold text-[clamp(14px,_3vw,_9px)] break-words">
                      {item?.full_name} ({item?.phone_dial_code}){" "}
                      {item?.mobile_number}
                    </strong>
                  </h5>{" "}
                  <h5 className="text-[clamp(13px,_3vw,_8px)] text-lightGrayShade font-medium break-words">
                    {t("ADDRESS")} :{" "}
                    <strong className="text-darkBlue font-semibold text-[clamp(14px,_3vw,_9px)]">
                      {item?.warehouse_address}, {item?.city}, {item?.country},{" "}
                      {item?.zip_code}
                    </strong>
                  </h5>
                  <h5 className="text-[clamp(13px,_3vw,_8px)] text-lightGrayShade font-medium">
                    {t("PROVINCE")} :{" "}
                    <strong className="text-darkBlue font-semibold text-[clamp(14px,_3vw,_9px)]">
                      {item?.province}
                    </strong>
                  </h5>
                  <h5 className="text-[clamp(13px,_3vw,_8px)] text-lightGrayShade font-medium">
                    {t("MUNICIPALITY")} :{" "}
                    <strong className="text-darkBlue font-semibold text-[clamp(14px,_3vw,_9px)]">
                      {item?.municipalities}
                    </strong>
                  </h5>
                  <div className="flex w-full items-center border-t border-whitesh mt-[20px] pt-[10px]">
                    <div
                      className="text-[clamp(14px,_3vw,_9px)] font-semibold mr-[20px]"
                      onClick={() => handleEdit(item)}
                    >
                      {t("EDIT")}
                    </div>
                    <div
                      className="text-[clamp(14px,_3vw,_9px)] font-semibold mr-[20px] text-[#e61f1f]"
                      onClick={() => {
                        setDeleteModal(true);
                        setCurrentItemId(item?.id);
                      }}
                    >
                      {t("DELETE")}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {(!address || address?.length === 0) && (
          <div className="my-[70px]">
            <h2 className="text-[20px] text-grish mb-[.5rem] font-medium leading-[1.2] text-center">
              {t("NO_ADDRESS")}
            </h2>
          </div>
        )}

        {/* Load More Button */}
        <div className="text-center mt-4">
          {isLoading} {/* Add a spinner */}
          {totalRecords > address?.length && !isLoading && (
            <button
              className={`bg-darkBlue border border-darkBlue text-white text-base font-normal px-3 py-[6px] rounded`}
              onClick={handleLoadMore}
            >
              {t("LOAD_MORE")}
            </button>
          )}
        </div>
      </div>

      <UserAddressModal
        isModalOpen={isAddress}
        isModalClose={() => setIsAddress(false)}
        buttonText={t("SAVE")}
        getaddress={() => getaddressDetails(0)}
        callGetApi={true}
      />

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={currentItemId}
        handleDelete={handleDelete}
        text={t("THIS_ADDRESS")}
        buttonText={t("OK_BUTTON")}
      />
    </div>
  );
}
