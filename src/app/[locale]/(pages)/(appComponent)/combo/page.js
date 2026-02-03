import ComboPage from "@/app/[locale]/components/appComponents/ComboPage";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("COMBO_PAGE_TITLE"),
    description: t("COMBO_PAGE_DESCRIPTION"),
  };
}

//---------function for combo component ----------
export default function Combo() {
  const t = useTranslations();
  return (
    <div>
      <ComboPage />
    </div>
  );
}
