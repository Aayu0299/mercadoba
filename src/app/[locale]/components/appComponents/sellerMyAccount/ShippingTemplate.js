"use client";

import { useTranslations } from "next-intl";
import styles from "../myAccount/MyAccount.module.css";
import { icons } from "../../commonComponents/Icons";
import { useCallback, useEffect, useState } from "react";
import {
  getTemplate,
  getTemplateStatus,
  updateStatus,
} from "@/app/services/APIClient";

import { useLoader } from "@/app/contexts/LoaderContext";
import EditTemplate from "../modal/EditTemplate";
import { STATUS_CODES } from "@/app/utils/statusCode";

//--------function for delivery option---------------
export default function ShippingTemplate() {
  const t = useTranslations();
  const [templateList, setTemplateList] = useState("");
  const [tabList, setTabList] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [toggleStatus, setToggleStatus] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const { setLoading } = useLoader();

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const openModal = (template) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTemplate(null);
  };

  const fetchTemplateList = useCallback(async () => {
    if (!activeTab) return;

    const params = { type: activeTab.template_type };
    try {
      setLoading(true);
      const response = await getTemplate(params);
      if (response) {
        setTemplateList(response?.data?.templateList);
      }
    } catch (error) {
      console.error("Error fetching template list:", error);
    } finally {
      setLoading(false);
    }
  }, [activeTab, setLoading]);

  useEffect(() => {
    fetchTemplateList();
  }, [fetchTemplateList]);

  const fetchTemplateSetting = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getTemplateStatus();
      if (response && response.data?.templateList?.length) {
        setTabList(response.data.templateList);

        setActiveTab(response.data.templateList[0]); // Set first tab as default
        setToggleStatus(
          response.data.templateList[1].status == "0" ? false : true
        );
      }
    } catch (error) {
      console.error("Error fetching template settings:", error);
    } finally {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    fetchTemplateSetting();
  }, [fetchTemplateSetting]);

  const handleToggle = async () => {
    const internationalTemplate = tabList.find((tab) => tab.template_type == 2);

    if (!internationalTemplate) {
      console.error("International template not found");
      return;
    }

    const tempId = {
      template_id: internationalTemplate?.template_id,
    };

    try {
      setLoading(true);
      const response = await updateStatus(tempId);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setToggleStatus(!toggleStatus);
      }
    } catch (error) {
      console.error("API call failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.mainBox}>
      <h2 className="font-bold text-[clamp(20px,_3vw,_17px)] text-black mb-5">
        {t("SHIPPING_TEMPLATE")}
      </h2>

      {/* Dynamic Tabs */}
      <div className="tabs mb-4 border border-[#e1e1e1] rounded-[6px] flex flex-wrap">
        {tabList?.map((tab) => (
          <button
            key={tab.template_id}
            className={`tab-button ${
              activeTab?.template_id === tab.template_id
                ? "active text-purpleShade"
                : "text-lightBlack"
            } w-1/2 px-4 py-2 text-sm leading-[1.7] text-center`}
            onClick={() => handleTabClick(tab)}
          >
            {tab.template_type == 1
              ? t("NATIONAL_TEMPLATE")
              : t("INTERNATIONAL_TEMPLATE")}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div
        className="tab-content h-[900px] overflow-auto p-2"
        style={{ scrollbarWidth: "thin" }}
      >
        {activeTab?.template_type === "2" && (
          <div className="flex justify-between items-center rounded-lg p-[12px] bg-white shadow-[0_0_4px_#00000033] mb-4">
            <p className="text-base font-normal text-blackShade">
              {t("DO_YOU_ENABLE")}
            </p>
            <button
              type="button"
              className={`relative w-[60px] h-[30px] rounded-full transition-colors duration-300 ${
                toggleStatus ? "bg-[#994985]" : "bg-darkGray"
              }`}
              onClick={() => handleToggle()}
            >
              <span
                className={`absolute top-[5px] left-2.5 h-5 w-5 bg-white rounded-full shadow transition-all duration-300 ${
                  toggleStatus ? "translate-x-6" : ""
                }`}
              ></span>
            </button>
          </div>
        )}

        {toggleStatus || activeTab?.template_type === "1" ? (
          <div className="px-[10px] sm:px-[15px]">
            {templateList && templateList.length > 0 ? (
              templateList?.map((template) => (
                <div
                  key={template.seller_shipping_template_id}
                  className="rounded-[15px] mb-5 bg-white shadow-[0_0_10px_#0000001a] border border-[#f2f2f2]"
                >
                  <div className="flex justify-between items-center p-[10px]">
                    <p className="text-sm font-normal text-[#555]">
                      {t("PROVINCE")} :{" "}
                      <span className="text-[#252525] font-medium">
                        {template.province_name}
                      </span>
                    </p>
                    <span>
                      <icons.PiNotePencilDuotone
                        size={24}
                        className="z-10 text-[24px] cursor-pointer h-[16px] w-[16px] leading-[43px] rounded-full text-center text-darkBlackShade"
                        onClick={() => openModal(template)}
                      />
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#fff5f6] p-[10px] gap-2 sm:gap-0">
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_ORDER")} :{" "}
                      <span className="text-[#252525] font-medium">
                        $
                        {activeTab?.template_type === "1"
                          ? template.fee_fixed_for_national
                          : template.fee_fixed_for_international}
                      </span>
                    </p>
                    <p className="text-sm font-normal text-[#555]">
                      {t("SHIPPING_POUND")} :{" "}
                      <span className="text-[#252525] font-medium">
                        $
                        {activeTab?.template_type === "1"
                          ? template.fee_per_pound_for_national
                          : template.fee_per_pound_for_international}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-[10px] gap-2 sm:gap-0">
                    <p className="text-sm font-normal text-[#555]">
                      {t("TRANSIT_TIME")} :{" "}
                      <span className="text-[#252525] font-medium">
                        {template.transit_time}
                      </span>
                    </p>
                    {activeTab?.template_type === "2" && (
                      <p className="text-sm font-normal text-[#555]">
                        {t("CUSTOM_FEE")} :{" "}
                        <span className="text-[#252525] font-medium">
                          ${template.custom_fee}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="w-full text-center text-blackShade font-bold"></p>
            )}
          </div>
        ) : (
          activeTab?.template_type === "2" && (
            <p className="w-full text-center text-blackShade font-bold">
              {t("INTERNATIONAL_DISSABLED")}
            </p>
          )
        )}
      </div>

      <EditTemplate
        isModalOpen={isModalOpen}
        closeModal={closeModal}
        template={selectedTemplate}
        isNational={activeTab?.template_type === "1"}
        apiSuccess={fetchTemplateList}
      />
    </div>
  );
}
