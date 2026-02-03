import ReturnPolicyPage from "@/app/[locale]/components/appComponents/ReturnPolicyPage";

import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("RETURN_POLICY_PAGE_TITLE"),
    description: t("RETURN_POLICY_PAGE_DESCRIPTION"),
  };
}

export default function ReturnPolicy() {
  return (
    <div>
      <ReturnPolicyPage />
    </div>
  );
}
