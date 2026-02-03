import Home from "./components/appComponents/homePage/Home";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("HOME_PAGE_TITLE"),
    description: t("HOME_PAGE_DESCRIPTION"),
  };
}

//---------function for Home component ----------
export default function Main() {
  return (
    <>
      <Home />
    </>
  );
}
