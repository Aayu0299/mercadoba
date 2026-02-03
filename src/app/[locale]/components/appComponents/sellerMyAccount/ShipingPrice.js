"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import {
  addShippingCharge,
  deleteShippingCharge,
  getMunicipalityData,
  getProvinceData,
  shippingChargeList,
  updateShippingCharge,
} from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { icons } from "../../commonComponents/Icons";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import DeleteAlertModal from "../myAccount/DeleteAlert";
import styles from "../myAccount/MyAccount.module.css";

//--------function for shiping price---------------
export default function ShipingPrice() {
  const t = useTranslations();
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const { setLoading } = useLoader();
  const [shippingList, setShipingList] = useState([]);
  const [deleteModal, setDeleteModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm();

  const handlePriceChange = (shippingID, e) => {
    const newPrice = e.target.value;
    setShipingList((prev) =>
      prev?.map((shippingItem) =>
        shippingItem.shippingID === shippingID
          ? { ...shippingItem, editPrice: newPrice }
          : shippingItem
      )
    );
  };

  const handleEdit = (item) => {
    setShipingList((prev) =>
      prev?.map((shippingItem) =>
        shippingItem.shippingID === item.shippingID
          ? { ...shippingItem, isEdit: true }
          : shippingItem
      )
    );
  };

  const handleCancel = (item) => {
    setShipingList((prev) =>
      prev?.map((shippingItem) =>
        shippingItem.shippingID === item.shippingID
          ? {
              ...shippingItem,
              isEdit: false,
              editPrice: item.shipping_charges,
            }
          : shippingItem
      )
    );
  };

  const handleSave = async (data) => {
    const postData = new FormData();
    postData.append("province_id", data ? data?.province_id : "");
    postData.append("municipalities", data ? data?.municipalityId : "");
    postData.append("shipping_charges", data ? data?.editPrice : "");
    postData.append("shipping_id", data ? data?.shippingID : "");
    try {
      setLoading(true);
      const response = await updateShippingCharge(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        reset();
        setShipingList((prev) =>
          prev?.map((item) =>
            item.shippingID === data.shippingID
              ? {
                  ...item,
                  isEdit: false,
                  shipping_charges: parseFloat(data?.editPrice).toFixed(2),
                }
              : item
          )
        );
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  // ------function for get province list api--------
  const getProvinceList = async () => {
    try {
      const response = await getProvinceData();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setProvinceList(response?.data?.province);
      }
    } catch (error) {}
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

  // ------function for province change--------
  const handleProvinceChange = (event) => {
    const provinceID = event.target.value;
    setSelectedProvinceID(provinceID);
    setValue("province", provinceID);
    clearErrors("province");
    if (provinceID) {
      getMunicipalityList(provinceID);
    }
  };

  // ------function for municipality change--------
  const handleMunicipalityChange = (event) => {
    const municipalityID = event.target.value;
    setSelectedMunicipalityID(municipalityID);
    setValue("municipality", municipalityID);
    clearErrors("municipality");
  };

  useEffect(() => {
    getProvinceList();
  }, []);

  // ------function for get shipping charge list api--------
  const getShippingCharge = useCallback(async () => {
    const params = {
      shippingId: "",
      offset: "",
    };
    try {
      setLoading(true);
      const response = await shippingChargeList(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setShipingList(
          response?.data?.map((item) => ({
            ...item,
            isEdit: false,
            editPrice: item?.shipping_charges,
          }))
        );
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getShippingCharge();
  }, [getShippingCharge]);

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("province_id", selectedProvinceID);
    postData.append("municipalities", selectedMunicipalityID);
    postData.append("shipping_charges", formdata ? formdata?.price : "");
    try {
      setLoading(true);
      const response = await addShippingCharge(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        reset();
        getShippingCharge();
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleDelete = async (itemId) => {
    const postData = new FormData();
    postData.append("shipping_id", itemId);
    try {
      setLoading(true);
      const response = await deleteShippingCharge(postData);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        getShippingCharge();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mainBox}>
      <h2 className="font-bold mb-[20px] text-[clamp(20px,_3vw,_17px)] text-black">
        {t("SHIPING_PRICE_LB")}
      </h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7 gap-y-7 items-end">
          <div className="col-span-12 md:col-span-4">
            <label className="block text-[14px] font-medium text-blackTxt mb-[3px]">
              {t("PROVINCE")}
            </label>
            <div className="relative w-full">
              <select
                className="appearance-none w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] bg-white"
                {...register("province", {
                  required: t("PROVINCE_SELECT"),
                })}
                value={selectedProvinceID}
                onChange={handleProvinceChange}
              >
                <option key={0} value="">
                  {t("SELECT_PROVINCE")}
                </option>
                {provinceList?.length > 0 &&
                  provinceList?.map((item, index) => (
                    <option key={index + 1} value={item.provinceID}>
                      {item.name}
                    </option>
                  ))}
              </select>
              <icons.IoMdArrowDropdown
                size={24}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
            {errors.province && (
              <p className="text-red-500 text-[12px] mt-1">
                {errors.province.message}
              </p>
            )}
          </div>
          <div className="col-span-12 md:col-span-4">
            <label className="block text-[14px] font-medium text-blackTxt mb-[3px]">
              {t("MUNICIPALITY")}
            </label>
            <div className="relative w-full">
              <select
                className="appearance-none w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] bg-white"
                {...register("municipality", {
                  required: t("MUNICIPALITY_SELECT"),
                })}
                value={selectedMunicipalityID}
                onChange={(e) => {
                  handleMunicipalityChange(e);
                  setSelectedMunicipalityID(e.target.value);
                }}
              >
                <option key={0} value="">
                  {t("SELECT_MUNICIPALITY")}
                </option>
                {municipality?.length > 0 &&
                  municipality.map((item, index) => (
                    <option key={index + 1} value={item.id}>
                      {item.municipalities}
                    </option>
                  ))}
              </select>
              <icons.IoMdArrowDropdown
                size={24}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
            {errors.municipality && (
              <p className="text-red-500 text-[12px] mt-1">
                {errors.municipality.message}
              </p>
            )}
          </div>
          <div className="col-span-12 md:col-span-2">
            <label className="block text-[14px] font-medium text-blackTxt mb-[3px]">
              {t("LB_CONTENT")}
            </label>

            <input
              type={"text"}
              {...register("price", {
                required: t("ENTER_PRICE"),
              })}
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

                // Limit the value to 10
                if (parseFloat(input) > 10) {
                  e.target.value = 10;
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
              placeholder={t("ENTER_OFFER")}
              className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
            />
            {errors.price && (
              <p className="text-red-500 text-[12px] mt-1">
                {errors.price.message}
              </p>
            )}
          </div>
          <div className="col-span-12 md:col-span-2">
            <button
              className="flex items-center font-semibold mb-[4px] text-[clamp(15px,_3vw,_10px)] text-[#666666] px-[10px] py-[10px] border border-dashed border-lightGrayShade cursor-pointer hover:text-darkpink rounded-[5px]"
              type="submit"
            >
              <icons.IoIosAddCircleOutline className="mr-[5px] text-[clamp(20px,_3vw,_15px)]" />
              {t("ADD")}
            </button>
          </div>
        </div>
      </form>
      <div className="mt-[30px]">
        {shippingList?.length > 0 ? (
          shippingList?.map((item, index) => (
            <div
              className="flex justify-between items-center mt-4 pb-[10px]"
              key={index}
            >
              <h4 className="text-[clamp(16px,_3vw,_10px)] font-semibold text-blackTxt sm:min-w-[150px] tab:min-w-0 smallmobile:text-[10px] tab:text-[12px]">
                {item?.province_name}
              </h4>
              <h4 className="text-[clamp(16px,_3vw,_10px)] font-semibold text-blackTxt sm:min-w-[150px] tab:min-w-0 smallmobile:text-[10px] tab:text-[12px]">
                {item?.municipality_name}
              </h4>
              {!item.isEdit ? (
                item?.shipping_charges && (
                  <p className="text-[clamp(16px,_3vw,_10px)] font-semibold text-darkBlue smallmobile:text-[10px] tab:text-[12px]">
                    {item?.currency_symbol} {item?.shipping_charges}
                  </p>
                )
              ) : (
                <div className="flex items-center">
                  <p className="text-[clamp(16px,_3vw,_10px)] font-semibold text-darkBlue smallmobile:text-[10px]">
                    $
                  </p>
                  <input
                    type="text"
                    value={item.editPrice}
                    onChange={(e) => handlePriceChange(item.shippingID, e)}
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

                      // Limit the value to 10
                      if (parseFloat(input) > 10) {
                        e.target.value = 10;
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
                    placeholder={t("ENTER")}
                    className="w-full max-w-[60px] min-w-[60px] h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] mx-2 font-medium tab:min-w-[45px] tab:max-w-[45px]"
                  />
                  <p className="text-[clamp(16px,_3vw,_10px)] font-semibold text-darkBlue smallmobile:text-[10px]">
                    {t("LB")}
                  </p>
                </div>
              )}

              <div className="flex items-center">
                {!item.isEdit ? (
                  <div className="relative group">
                    <div
                      className="w-[36px] h-[36px] ml-[7px] mr-[7px] cursor-pointer text-[#0153b4] bg-[#0153b417] rounded-[5px] flex items-center justify-center hover:bg-[#0153b433] transition-colors duration-200 smallmobile:w-[30px] smallmobile:h-[30px]"
                      onClick={() => handleEdit(item)}
                    >
                      <icons.FaEdit className="text-[18px] font-semibold text-[#0153b4] smallmobile:text-[14px]" />
                    </div>
                    <div className="absolute left-1/2 bottom-[26px] mb-2 w-max -translate-x-1/2 rounded bg-gray-800 px-3 py-1 text-sm text-white opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100">
                      {t("EDIT")}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="relative group">
                      <div
                        className="flex items-center justify-center w-[36px] h-[36px] ml-[7px] mr-[7px] text-[#53aa53] bg-[#53aa531f] rounded-[5px] cursor-pointer smallmobile:w-[30px] smallmobile:h-[30px]"
                        onClick={() => handleSave(item)}
                      >
                        <icons.FaSave className="text-[18px] font-semibold text-[#53aa53] smallmobile:text-[14px]" />
                      </div>
                      <div className="absolute left-1/2 bottom-[26px] -translate-x-1/2 mb-2 w-max bg-gray-800 text-white text-sm px-3 py-1 rounded shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        {t("SAVE")}
                      </div>
                    </div>

                    <div className="relative group">
                      <div
                        className="flex items-center justify-center w-[36px] h-[36px] mr-[7px] bg-[#ebebeb] text-lightBlack rounded-[5px] cursor-pointer smallmobile:w-[30px] smallmobile:h-[30px]"
                        onClick={() => handleCancel(item)}
                      >
                        <icons.ImCross className="text-[14px] font-semibold text-lightBlack smallmobile:text-[14px]" />
                      </div>
                      <div className="absolute left-1/2 bottom-[26px] -translate-x-1/2 mb-2 w-max bg-gray-800 text-white text-sm px-3 py-1 rounded shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        {t("CANCEL")}
                      </div>
                    </div>
                  </>
                )}

                {/* Delete icon is always visible */}
                <div className="relative group">
                  <div
                    className="flex items-center justify-center w-[36px] h-[36px] mr-[7px] bg-[#c5316324] rounded-[5px] cursor-pointer smallmobile:w-[30px] smallmobile:h-[30px]"
                    onClick={() => {
                      setDeleteModal(true);
                      setCurrentItemId(item?.shippingID);
                    }}
                  >
                    <icons.FaRegTrashCan className="text-[18px] font-semibold text-[#c53163c7] smallmobile:text-[14px]" />
                  </div>
                  <div className="absolute left-1/2 bottom-[26px] -translate-x-1/2 mb-2 w-max bg-gray-800 text-white text-sm px-3 py-1 rounded shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {t("DELETE")}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="my-[40px]">
            <h2 className="text-[20px] text-grish mb-[.5rem] font-medium leading-[1.2] text-center">
              {t("NO_FOUND")}
            </h2>
          </div>
        )}
      </div>

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={currentItemId}
        handleDelete={handleDelete}
        text="?"
        buttonText={t("OK_BUTTON")}
      />
    </div>
  );
}
