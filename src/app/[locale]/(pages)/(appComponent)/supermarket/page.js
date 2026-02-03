import SupermarketPage from "@/app/[locale]/components/appComponents/SupermarketPage";
import { useTranslations } from "next-intl";

import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("SUPERMARKET_PAGE_TITLE"),
    description: t("SUPERMARKET_PAGE_DESCRIPTION"),
  };
}

//---------function for Supermarket component ----------
export default function Supermarket() {
  const t = useTranslations();
  return (
    <div>
      <SupermarketPage />
    </div>
  );
}
