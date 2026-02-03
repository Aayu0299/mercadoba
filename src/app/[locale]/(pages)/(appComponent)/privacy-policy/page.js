import PrivacyPage from "@/app/[locale]/components/appComponents/PrivacyPage";

import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("PRIVACY_POLICY_PAGE_TITLE"),
    description: t("PRIVACY_POLICY_PAGE_DESCRIPTION"),
  };
}

export default function PrivacyPolicy() {
  return (
    <div>
      <PrivacyPage />
    </div>
  );
}
