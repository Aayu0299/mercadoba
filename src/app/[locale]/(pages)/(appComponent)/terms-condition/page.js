import TermsConditionPage from "@/app/[locale]/components/appComponents/TermsConditionPage";

import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("TERMS_CONDITION_PAGE_TITLE"),
    description: t("TERMS_CONDITION_PAGE_DESCRIPTION"),
  };
}

export default function TermsAndCondition() {
  return (
    <div>
      <TermsConditionPage />
    </div>
  );
}
