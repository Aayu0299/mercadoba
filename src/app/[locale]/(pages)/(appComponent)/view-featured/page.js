import ViewFeaturedProductList from "@/app/[locale]/components/appComponents/homePage/ViewFeaturedProductList";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("FEATURED_PRODUCT_PAGE_TITLE"),
    description: t("FEATURED_PRODUCT_PAGE_DESCRIPTION"),
  };
}

export default function page() {
  return (
    <div>
      <ViewFeaturedProductList />
    </div>
  );
}
