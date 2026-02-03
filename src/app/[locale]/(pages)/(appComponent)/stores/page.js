import StorePage from "@/app/[locale]/components/appComponents/StorePage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("STORE_PAGE_TITLE"),
    description: t("STORE_PAGE_DESCRIPTION"),
  };
}

//---------function for Home component ----------
export default function Stores() {
  return <StorePage />;
}
