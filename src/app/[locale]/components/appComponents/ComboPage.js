"use client";

import { useTranslations } from "next-intl";
import BannerComponent from "../commonComponents/BannerComponent";
import ProductListComponent from "../commonComponents/ProductListComponent";
import { getComboCategoryKey } from "@/app/services/APIClient";
import HomeCategory from "./homePage/HomeCategory";

export default function ComboPage() {
  const t = useTranslations();

  return (
    <div className="commonPadding commonTopSpace">
      <BannerComponent />

      <HomeCategory />

      <ProductListComponent
        selectedCategories={""}
        getCategoryKey={getComboCategoryKey}
      />
    </div>
  );
}
