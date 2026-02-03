import React from "react";
import SellPage from "@/app/[locale]/components/appComponents/SellPage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("SELL_PAGE_TITLE"),
    description: t("SELL_PAGE_DESCRIPTION"),
  };
}

export default function Sell() {
  return (
    <div>
      <SellPage />
    </div>
  );
}
