"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getTemplate } from "@/app/services/APIClient";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

export default function ShippingTemplatePage() {
  const params = useParams();
  const id = params.id;

  const t = useTranslations();
  const { setLoading } = useLoader();

  const [templateList, setTemplateList] = useState([]);

  const fetchTemplateList = useCallback(async () => {
    const params = { type: id };
    try {
      setLoading(true);
      const response = await getTemplate(params);
      if (response) {
        setTemplateList(response?.data?.templateList || []);
      }
    } catch (error) {
      console.error("Error fetching template list:", error);
    } finally {
      setLoading(false);
    }
  }, [id, setLoading]);

  useEffect(() => {
    fetchTemplateList();
  }, [fetchTemplateList]);

  const isNational = id === "1";
  const heading = isNational
    ? t("NATIONAL_TEMPLATE")
    : t("INTERNATIONAL_TEMPLATE");

  return (
    <div className="commonPadding py-8 mt-4 sm:mt-[-6px]">
      <div className="px-[15px]">
        <h4 className="text-2xl font-medium mt-3 pb-6 flex justify-center items-center">
          {heading}
        </h4>

        {templateList?.length > 0 ? (
          templateList?.map((template) => (
            <div
              key={template.seller_shipping_template_id}
              className="rounded-[15px] mb-5 bg-white shadow-[0_0_10px_#0000001a] border border-greyLightShade"
            >
              {/* Province */}
              <p className="text-sm font-normal text-[#555] p-[13px]">
                {t("PROVINCE")} :{" "}
                <span className="text-[#252525] font-medium">
                  {template.province_name}
                </span>
              </p>

              {/* National Template */}
              {isNational ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#fff5f6] p-[13px] gap-2 sm:gap-0">
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_ORDER")} :{" "}
                      <span className="text-[#252525] font-medium">
                        ${template.fee_fixed_for_national}
                      </span>
                    </p>
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_POUND")} :{" "}
                      <span className="text-[#252525] font-medium">
                        ${template.fee_per_pound_for_national}
                      </span>
                    </p>
                  </div>
                  <p className="text-sm font-normal text-[#555] p-[13px]">
                    {t("TRANSIT_TIME")} :{" "}
                    <span className="text-[#252525] font-medium">
                      {template.transit_time}
                    </span>
                  </p>
                </>
              ) : (
                /* International Template */
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#fff5f6] p-[13px] gap-2 sm:gap-0">
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_ORDER")} :{" "}
                      <span className="text-[#252525] font-medium">
                        ${template.fee_fixed_for_international}
                      </span>
                    </p>
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_POUND")} :{" "}
                      <span className="text-[#252525] font-medium">
                        ${template.fee_per_pound_for_international}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-[13px] gap-2 sm:gap-0">
                    <p className="text-sm font-normal text-[#555]">
                      {t("TRANSIT_TIME")} :{" "}
                      <span className="text-[#252525] font-medium">
                        {template.transit_time}
                      </span>
                    </p>
                    <p className="text-sm font-normal text-[#555]">
                      {t("CUSTOM_FEE")} :{" "}
                      <span className="text-[#252525] font-medium">
                        ${template.custom_fee}
                      </span>
                    </p>
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500"></p>
        )}
      </div>
    </div>
  );
}
