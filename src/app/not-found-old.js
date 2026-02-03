import React from "react";
import Image from "next/image";
import { images } from "./[locale]/components/commonComponents/Images";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";

//-----------function for page not found page-----------
const GlobalNotFound = () => {
  const t = useTranslations();

  return (
    <div className="commonPadding mt-[100px]">
      <div className="mt-[100px]">
        <div className="flex items-center justify-center">
          <strong className="text-[146px] font-bold m-0 text-black">4</strong>
          <Image
            src={images.notFound}
            alt="img"
            width={1000}
            height={1000}
            className="w-full max-w-[110px] h-[120px]"
          />

          <strong className="text-[146px] font-bold m-0 text-black">4</strong>
        </div>
      </div>
      <div className="text-center">
        <h2 className="text-[22px] font-bold mt-[0] mx-[0] mb-[10px] uppercase text-black">
          {t("NOTFOUND_OOPS")}
        </h2>
        <p className="text-lightBlack font-normal text-[15px] leading-[26px]">
          {t("NOTFOUND_PARA")}
        </p>
        <p className="text-lightBlack font-normal text-[15px] leading-[26px]">
          {t("NOTFOUND_PARAS")}
        </p>

        <div className="mt-7 mb-[50]">
          <Link
            href="/"
            className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-5 py-4"
          >
            {t("BACK_HOMPAGE")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GlobalNotFound;
