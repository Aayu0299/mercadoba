import SignUp from "@/app/[locale]/components/appComponents/SignUp";
import { USER_TYPE } from "@/app/utils/Constant";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("BUYER_SIGNUP_PAGE_TITLE"),
    description: t("BUYER_SIGNUP_PAGE_DESCRIPTION"),
  };
}

export default function page() {
  return <SignUp type={USER_TYPE.BUYER} />;
}
