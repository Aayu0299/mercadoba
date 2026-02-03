import LimitedProductList from "@/app/[locale]/components/appComponents/homePage/LimitedProductList";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("LIMITED_PRODUCT_PAGE_TITLE"),
    description: t("LIMITED_PRODUCT_PAGE_DESCRIPTION"),
  };
}

export default function page() {
  return (
    <div>
      <LimitedProductList />
    </div>
  );
}
