import ProductCategorypage from "@/app/[locale]/components/appComponents/ProductCategorypage";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations();

  return {
    title: t("PRODUCT_CATEGORY_PAGE_TITLE"),
    description: t("PRODUCT_CATEGORY_PAGE_DESCRIPTION"),
  };
}
//---------function for product detail component ----------
export default async function SupermarketCategory({ params }) {
  const slug = (await params).slug;

  return (
    <div>
      <ProductCategorypage slug={slug} />
    </div>
  );
}
