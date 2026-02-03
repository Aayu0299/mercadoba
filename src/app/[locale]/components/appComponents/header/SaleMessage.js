"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { getGlobalDiscount } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { usePathname } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";

export default function SaleMessage() {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const pathname = usePathname();

  const [message, setMessage] = useState("");

  const fetchGlobalDiscount = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getGlobalDiscount();

      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setMessage(response?.data?.global_discount_text || "");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    fetchGlobalDiscount();
  }, [fetchGlobalDiscount, pathname]);

  return (
    <div className="overflow-x-scroll sm:overflow-x-hidden scrollbar-hide">
      {message && Object.keys(message).length > 0 && (
        <div className="marquee-container flex items-center mt-9 sm:-mt-13 md:mt-14 lg:mt-0">
          <div className="animate-marquee text-white text-base font-bold">
            {message}
          </div>
        </div>
      )}
    </div>
  );
}
