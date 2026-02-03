"use client";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { icons } from "../../../commonComponents/Icons";
import styles from "./Product.module.css";
import Toster from "@/app/utils/Toaster";

export default function PickupAddress({
  activeStep,
  setActiveStep,
  steps,
  setSteps,
  provinceList,
  municipality,
  selectedProvinceID,
  selectedMunicipalityID,
  selectedMunicipalities,
  setSelectedMunicipalities,
  warehouseAddresses,
  setSelectedWarehouses,
  productDetail,
}) {
  const t = useTranslations();

  // Filter provinces based on selectedProvinces
  const filteredProvinces = provinceList.filter((province) =>
    selectedProvinceID.has(province.provinceID)
  );

  // new code
  const handleSelectChange = (provinceID, value) => {
    // Update selected municipalities
    setSelectedMunicipalities((prev) => ({
      ...prev,
      [provinceID]: value, // Update the selected value for the specific provinceID
    }));

    if (value == "") {
      return;
    }

    // Update selected warehouse IDs
    setSelectedWarehouses((prev) => {
      const newWarehouses = new Set(prev);

      // Find the previous value for the same provinceID (if it exists) and remove it
      const previousValue = selectedMunicipalities[provinceID];
      if (previousValue) {
        newWarehouses.delete(previousValue);
      }

      // Add the new value
      newWarehouses.add(value);

      // Return the updated array of warehouse IDs
      return Array.from(newWarehouses);
    });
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
    setActiveStep(steps[index - 1]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isValid = filteredProvinces.every(
      (province) => selectedMunicipalities[province.provinceID]
    );

    if (isValid) {
      const index = steps.findIndex((x) => x.key === activeStep.key);
      setSteps((prevStep) =>
        prevStep?.map((x) => {
          if (x.key === activeStep.key) x.isDone = true;
          return x;
        })
      );
      setActiveStep(steps[index + 1]);
    } else {
      Toster(t("WAREHOUSE_ARE_STILL_UNSELECTED"), "error");
      return;
    }
  };

  useEffect(() => {
    if (productDetail?.pickup_options?.length > 0) {
      const prefilledMunicipalities = {};
      const prefilledWarehouses = new Set();

      productDetail.pickup_options.forEach((option) => {
        prefilledMunicipalities[option.provinceID] = option.warehouseData.wa_id;
        prefilledWarehouses.add(option.warehouseData.wa_id);
      });

      setSelectedMunicipalities(prefilledMunicipalities);
      setSelectedWarehouses(Array.from(prefilledWarehouses)); // Convert Set to Array
    }
  }, [productDetail, setSelectedMunicipalities, setSelectedWarehouses]);

  const [openDropdown, setOpenDropdown] = useState(null);

  return (
    <div>
      <div className="text-[20px] font-medium mb-4">
        {t("ADD_WAREHOUSE_ADDRESS")}
      </div>
      <form onSubmit={handleSubmit}>
        <div className="w-full flex flex-wrap gap-[20px]">
          {provinceList
            .filter((province) => selectedProvinceID.has(province.provinceID))
            .map((province) => (
              <div
                className="w-[calc(50%-10px)] mobile:w-full relative mb-4"
                key={province.provinceID}
              >
                <label className="block text-[14px] font-medium text-lightBlack mb-2">
                  {province.name}
                </label>
                <div
                  className={styles.filterSelect}
                  onClick={() =>
                    setOpenDropdown(
                      openDropdown === province.provinceID
                        ? null
                        : province.provinceID
                    )
                  }
                >
                  <span className="flex items-center truncate text-[14px] h-[50px]">
                    {selectedMunicipalities[province.provinceID]
                      ? warehouseAddresses.find(
                          (addr) =>
                            addr.wa_id ===
                            selectedMunicipalities[province.provinceID]
                        )
                        ? `${
                            warehouseAddresses.find(
                              (addr) =>
                                addr.wa_id ===
                                selectedMunicipalities[province.provinceID]
                            ).warehouse_address
                          }, ${
                            warehouseAddresses.find(
                              (addr) =>
                                addr.wa_id ===
                                selectedMunicipalities[province.provinceID]
                            ).city
                          }`
                        : t("SELECT_ADDRESS_TEXT")
                      : t("SELECT_ADDRESS_TEXT")}
                  </span>
                  <icons.MdArrowDropDown className="absolute right-1 top-14 transform -translate-y-1/2 text-lightGray text-[35px] pointer-events-none" />
                </div>

                {openDropdown === province.provinceID && (
                  <ul className="absolute left-0 mt-0.5 w-full bg-white border border-gray-300 shadow-md max-h-40 overflow-auto z-10 rounded-lg">
                    <li
                      className={`px-3 py-1 text-[14px] truncate ${
                        selectedMunicipalities[province.provinceID]
                          ? "text-gray-400 cursor-not-allowed"
                          : "cursor-pointer hover:bg-gray-100"
                      }`}
                      title={t("SELECT_ADDRESS_TEXT")}
                      onClick={() => {
                        if (!selectedMunicipalities[province.provinceID]) {
                          handleSelectChange(
                            province.provinceID,
                            e.target.value
                          );
                          setOpenDropdown(null);
                        }
                      }}
                    >
                      {t("SELECT_ADDRESS_TEXT")}
                    </li>
                    {warehouseAddresses
                      .filter(
                        (address) =>
                          address.wa_province_id === province.provinceID
                      )
                      .map((address) => (
                        <li
                          key={address.wa_id}
                          className="px-3 py-1 hover:bg-gray-100 cursor-pointer text-[14px] truncate"
                          title={`${address.warehouse_address}, ${address.city}`}
                          onClick={() => {
                            handleSelectChange(
                              province.provinceID,
                              address.wa_id
                            );
                            setOpenDropdown(null);
                          }}
                        >
                          {`${address.warehouse_address}, ${address.city}`}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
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
    </div>
  );
}
