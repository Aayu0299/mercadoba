"use client";
import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import { useCallback, useEffect, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { getReportTitle, postReportProduct } from "@/app/services/APIClient";
import { useForm } from "react-hook-form";
import { validationRules } from "@/app/utils/Validation";
import { getCookie } from "cookies-next";
import Toster from "@/app/utils/Toaster";

//-------function for header icons-------------
export default function ReportModal({ isModalOpen, closeModal, productID }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm();

  const t = useTranslations();
  const { setLoading } = useLoader();

  const isAuthenticated = getCookie("isAuthenticated");

  const [isReport, setIsReport] = useState([]);

  const [selectedValue, setSelectedValue] = useState("");

  const handleChange = (event) => {
    setSelectedValue(event.target.value);
    clearErrors("title_id"); // Clear error when user selects an option
  };

  // function for get category list api
  const getTitleList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getReportTitle();
      setIsReport(response?.data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    if (isModalOpen && isAuthenticated) {
      getTitleList();
    }
  }, [isModalOpen, isAuthenticated, getTitleList]);

  // report product api
  const onSubmit = async (formdata) => {
    if (!selectedValue) {
      setError("title_id", { type: "manual", message: t("TITLE_REQUIRED") });
      return;
    }

    const postData = new FormData();
    postData.append("product_id", productID);
    postData.append("description", formdata.description);
    postData.append("title_id", selectedValue);
    try {
      setLoading(true);
      const response = await postReportProduct(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(response?.message, "success");
        reset();
        setSelectedValue("");
        closeModal();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[350px] sm:max-w-[500px] rounded-[15px]">
            {/* {/ Modal Header /} */}
            <div className="flex justify-between items-center border-b border-borderGrey  p-4 ">
              <h3 className="text-[20px] font-medium mx-auto">
                {" "}
                {t("REPORT")}
              </h3>
              <icons.ImCross
                onClick={() => {
                  closeModal();
                  setSelectedValue("");
                }}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack"
              />
            </div>
            {/* {/ Modal Content /} */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mt-4 p-5 ">
                <div className="w-[80px] h-[80px] mx-auto text-center bg-greybg rounded-[50%] text-lightBlack text-[32px] flex items-center justify-center mb-5">
                  <icons.ImFileText2 fill="#666" className="w-auto h-auto" />
                </div>
                <p className="text-blackShade text-base font-normal text-center px-[45px] mb-[42px]">
                  {t("REPORT_TEXT")}
                </p>

                {/* Title */}
                <p className="text-grey text-[14px] font-medium mb-[3px] pl-1">
                  {t("TITLE")}
                </p>
                <div className="mb-5">
                  <select
                    className="w-full text-grey h-[50px] text-sm border-b border-greyborder bg-white p-1 rounded focus:outline-none "
                    value={selectedValue}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      {t("SELECT_TITLE")}
                    </option>
                    {isReport?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>

                  {errors.title_id && (
                    <p className="text-red-500 text-sm pt-1">
                      {t("TITLE_REQUIRED")}
                    </p>
                  )}
                </div>

                {/* Description */}
                <p className="text-grey text-[14px] font-medium mb-[3px]">
                  {t("DESC")}
                </p>
                <input
                  placeholder={t("ENTER_DESCRIPTION")}
                  {...register("description", validationRules.description)}
                  maxLength={200}
                  className="w-full h-[50px] text-sm text-grey border-b border-greyborder bg-white p-1 rounded focus:outline-none mb-2"
                />
                {errors.description && (
                  <p className="text-red-500 text-sm">
                    {t(errors.description.message)}
                  </p>
                )}
              </div>
              {/* {/ Modal Footer /} */}
              <div className="p-4 text-end">
                <button
                  className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-4 py-2"
                  type="submit"
                >
                  {t("SUBMIT")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
