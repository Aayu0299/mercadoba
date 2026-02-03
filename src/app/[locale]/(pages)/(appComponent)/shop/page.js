import ShopPage from "@/app/[locale]/components/appComponents/shop/ShopPage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("SHOP_PAGE_TITLE"),
    description: t("SHOP_PAGE_DESCRIPTION"),
  };
}

//---------function for Home component ----------
export default function Supermarket() {
  return <ShopPage />;
}
