import LoginPage from "../../components/appComponents/LoginPage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("LOGIN_PAGE_TITLE"),
    description: t("LOGIN_PAGE_DESCRIPTION"),
  };
}

export default function page() {
  return <LoginPage />;
}
