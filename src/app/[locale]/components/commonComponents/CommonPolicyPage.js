"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getPolicyContent } from "@/app/services/APIClient";
import { useLocale, useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";

export default function CommonPolicyPage({ policyType }) {
  const currentLocale = useLocale();

  const t = useTranslations();

  const { setLoading } = useLoader();

  const [policyData, setPolicyData] = useState(null);

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getPolicyContent();
      if (response?.content) {
        let data;

        switch (policyType) {
          case "returnPolicy":
            data = response?.content?.retun_policy || [];
            break;
          case "privacyPolicy":
            data = response?.content?.policy || [];
            break;
          case "termsCondition":
            data = response?.content?.termAndCondition || [];
            break;
          default:
            data = [];
        }

        // Match the data based on `lang === currentLocale`
        const matched = (data || []).find(
          (item) => item.lang === currentLocale
        );
        setPolicyData(matched);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching policy content:", error);
      setLoading(false);
    }
  }, [policyType, currentLocale, setLoading]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  let Heading = "";

  if (policyType === "returnPolicy") {
    Heading = "RETURN_POLICY";
  } else if (policyType === "privacyPolicy") {
    Heading = "PRIVACY";
  } else if (policyType === "termsCondition") {
    Heading = "TERMS";
  }

  return (
    <div className="mt-[-100px]">
      <h1 className="capitalize text-[20px] font-semibold flex justify-center">
        {t(Heading)}
      </h1>

      {policyData?.option_value ? (
        <div
          className="policy-content mt-5"
          dangerouslySetInnerHTML={{ __html: policyData.option_value }}
        />
      ) : (
        ""
      )}
    </div>
  );
}
