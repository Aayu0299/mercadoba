"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useLoader } from "@/app/contexts/LoaderContext";
import { icons } from "../../commonComponents/Icons";
import Toster from "@/app/utils/Toaster";
import { useForm } from "react-hook-form";
import { editTemplate, getTransitTime } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";

export default function EditTemplate({
  isModalOpen,
  closeModal,
  template,
  isNational,
  apiSuccess,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    clearErrors,
  } = useForm();

  const t = useTranslations();
  const { setLoading } = useLoader();

  const [timeList, setTimeList] = useState([]);
  const [selectedValue, setSelectedValue] = useState("");

  // Prefill the form
  useEffect(() => {
    if (isModalOpen && template) {
      reset({
        province_name: template.province_name,
        fee_fixed: isNational
          ? template.fee_fixed_for_national
          : template.fee_fixed_for_international,
        fee_per_pound: isNational
          ? template.fee_per_pound_for_national
          : template.fee_per_pound_for_international,
        transit_time: template.transit_time_id,
        custom_fee: template.custom_fee || "",
      });

      setSelectedValue(
        template?.transit_time !== null ? template.transit_time_id : ""
      );
    }
  }, [isModalOpen, template, reset, isNational]);

  const handleChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedValue(selectedValue);
    setValue("transit_time", selectedValue);

    // Clear error if a valid value is selected
    if (selectedValue) {
      clearErrors("transit_time");
    }
  };

  const fetchTimeList = useCallback(async () => {
    const params = {
      type: isNational ? 1 : 2,
    };
    try {
      setLoading(true);
      const response = await getTransitTime(params);
      if (response) {
        setTimeList(response?.data);
        if (template && template.transit_time_id === null) {
          setSelectedValue("");
        } else if (template && template.transit_time_id) {
          setSelectedValue(template.transit_time_id);
        }
      }
    } catch (error) {
      console.error("Error fetching transit times:", error);
    } finally {
      setLoading(false);
    }
  }, [isNational, setLoading, template]);

  useEffect(() => {
    fetchTimeList();
  }, [fetchTimeList]);

  const onSubmit = async (data) => {
    const postData = new FormData();
    postData.append("template_type", isNational ? 1 : 2);
    postData.append(
      "seller_shipping_template_id",
      template?.seller_shipping_template_id
    );
    postData.append("province_id", template?.province_id);
    postData.append("transit_time", data.transit_time);

    if (isNational) {
      postData.append("fee_fixed_for_national", data.fee_fixed);
      postData.append("fee_per_pound_for_national", data.fee_per_pound);
    } else {
      postData.append("fee_fixed_for_international", data.fee_fixed);
      postData.append("fee_per_pound_for_international", data.fee_per_pound);
      postData.append("custom_fee", data.custom_fee || "");
    }

    try {
      setLoading(true);
      const response = await editTemplate(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        closeModal();
        apiSuccess();
      }
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[350px] sm:max-w-[500px] rounded-[15px]">
            {/* Modal Header */}
            <div className="flex justify-between border-b border-borderGrey p-4 ">
              <h3 className="text-[20px] font-medium">
                {isNational
                  ? t("EDIT_NATIONAL_TEMPLATE")
                  : t("EDIT_INTERNATIONAL_TEMPLATE")}
              </h3>
              <icons.ImCross
                onClick={closeModal}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack"
              />
            </div>

            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="px-5 mt-4">
                {/* Province Name */}
                <p className="text-grey text-[14px] font-medium mb-2">
                  {t("PROVINCE")}
                </p>
                <input
                  {...register("province_name")}
                  readOnly
                  className="w-full h-[40px] text-sm text-grey border border-whitesh bg-white p-2 rounded focus:outline-none mb-5"
                />

                {/* SHIPPING_ORDER */}
                <p className="text-grey text-[14px] font-medium mb-2">
                  {t("SHIPPING_ORDER")}
                </p>
                <div className="mb-5">
                  <input
                    {...register("fee_fixed", {
                      required: t("SHIPPING_ORDER_REQUIRED"),
                    })}
                    type="text"
                    placeholder={t("SHIPPING_ORDER_PLACEHOLDR")}
                    onInput={(e) => {
                      e.target.value = e.target.value
                        .replace(/[^0-9.]/g, "") // Allow only numbers and "."
                        .replace(/^(\d{5})\d*/g, "$1") // Limit to 5 digits before "."
                        .replace(/(\.\d{2})\d*/g, "$1") // Allow only 2 digits after "."
                        .replace(/(\..*)\./g, "$1"); // Prevent multiple "."
                    }}
                    className="w-full h-[40px] text-sm text-grey border border-whitesh bg-white p-2 rounded focus:outline-none focus:shadow-[0_0_0_0.2rem_#6265ac40]"
                  />
                  {errors.fee_fixed && (
                    <p className="text-red-500 text-xs pt-2">
                      {errors.fee_fixed.message}
                    </p>
                  )}
                </div>

                {/* SHIPPING_POUND */}
                <p className="text-grey text-[14px] font-medium mb-2">
                  {t("SHIPPING_POUND")}
                </p>
                <div className="mb-5">
                  <input
                    {...register("fee_per_pound", {
                      required: t("SHIPPING_POUND_REQUIRED"),
                    })}
                    type="text"
                    placeholder={t("SHIPPING_POUND_PLACEHOLDR")}
                    onInput={(e) => {
                      e.target.value = e.target.value
                        .replace(/[^0-9.]/g, "") // Allow only numbers and "."
                        .replace(/^(\d{5})\d*/g, "$1") // Limit to 5 digits before "."
                        .replace(/(\.\d{2})\d*/g, "$1") // Allow only 2 digits after "."
                        .replace(/(\..*)\./g, "$1"); // Prevent multiple "."
                    }}
                    className="w-full h-[40px] text-sm text-grey border border-whitesh bg-white p-2 rounded focus:outline-none focus:shadow-[0_0_0_0.2rem_#6265ac40] "
                  />
                  {errors.fee_per_pound && (
                    <p className="text-red-500 text-xs pt-2">
                      {errors.fee_per_pound.message}
                    </p>
                  )}
                </div>

                {/* Transit Time */}
                <p className="text-grey text-[14px] font-medium mb-2 pl-1">
                  {t("TRANSIT_TIME")}
                </p>
                <div className="mb-5">
                  <select
                    {...register("transit_time", {
                      required: t("TRANSIT_TIME_REQUIRED"),
                    })}
                    className="w-full text-grey h-[40px] text-sm border border-whitesh bg-white p-2 rounded focus:outline-none focus:shadow-[0_0_0_0.2rem_#6265ac40]"
                    value={selectedValue}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      {t("TRANSIT_TIME_PLACEHOLDR")}
                    </option>
                    {timeList?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.transit_time}
                      </option>
                    ))}
                  </select>
                  {errors.transit_time && (
                    <p className="text-red-500 text-xs pt-2">
                      {errors.transit_time.message}
                    </p>
                  )}
                </div>

                {!isNational && (
                  <>
                    <p className="text-grey text-[14px] font-medium mb-2">
                      {t("CUSTOM_FEE")}
                    </p>
                    <div className="mb-5">
                      <input
                        {...register("custom_fee", {
                          required: t("CUSTOM_FEE_REQUIRED"),
                        })}
                        type="text"
                        placeholder={t("CUSTOM_FEE_PLACEHOLDR")}
                        onInput={(e) => {
                          e.target.value = e.target.value
                            .replace(/[^0-9.]/g, "") // Allow only numbers and "."
                            .replace(/^(\d{5})\d*/g, "$1") // Limit to 5 digits before "."
                            .replace(/(\.\d{2})\d*/g, "$1") // Allow only 2 digits after "."
                            .replace(/(\..*)\./g, "$1"); // Prevent multiple "."
                        }}
                        className="w-full h-[40px] text-sm text-grey border border-whitesh bg-white p-2 rounded focus:outline-none focus:shadow-[0_0_0_0.2rem_#6265ac40]"
                      />
                      {errors.custom_fee && (
                        <p className="text-red-500 text-xs pt-2">
                          {errors.custom_fee.message}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-4 py-2 text-end">
                <button
                  className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-4 py-2"
                  type="submit"
                >
                  {t("SAVE")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
