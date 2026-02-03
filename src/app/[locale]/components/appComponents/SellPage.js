"use client";

import { useTranslations } from "next-intl";
import { sellData } from "../commonComponents/MockData";
import { images } from "../commonComponents/Images";
import Image from "next/image";
import { getCookie } from "cookies-next";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";

//---------function for Sell component ----------
export default function SellPage() {
  const t = useTranslations();
  const dataList = sellData(t);
  const router = useRouter();
  const isAuthenticated = getCookie("isAuthenticated");

  return (
    <div className="commonPadding">
      <div className="relative top-[50px] w-full" style={{ height: "500px" }}>
        <Image
          src={images.sellBanner}
          alt="background"
          className="absolute inset-0 w-full h-full object-cover brightness-50 md:brightness-100"
          style={{ zIndex: -1 }}
        />
        <div
          className="absolute top-[130px] sm:top-[130px] md:top-[120px] lg:top-[200px] xl:top-[150px] left-4 sm:left-8 
                      md:left-12 lg:left-14 xl:left-12 w-[50%] sm:w-[40%] md:w-[350px] lg:w-[450px] xl:w-[450px] px-4"
        >
          <h1 className="text-[45px] leading-[normal] font-extrabold text-darkpink">
            {t("SELL_YOU_PRODUCTS")}
          </h1>
          <p
            className="text-[16px] mt-4 text-white font-semibold
             md:font-normal md:text-blackShade lg:text-blackShade
             xl:text-blackShade md:text-justify lg:text-justify xl:text-justify line-clamp-3 sm:line-clamp-3 md:line-clamp-none"
          >
            {t("BOOST_YOUR_SALES_WITH")}
          </p>

          {!isAuthenticated && (
            <div className="pt-4">
              <button
                type="button"
                className="bg-darkBlue text-[14px] rounded-full font-bold text-white px-5 py-2
                        sm:px-6 sm:py-3 mt-2 hover:bg-darkBlueGray hover:scale-95 focus:outline-none"
                onClick={() => router.push(ROUTES.SELLER_SIGNUP)}
              >
                {t("SIGN_UP")}
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="w-full mt-[100px]">
        <h2 className="text-[22px] font-semibold text-center text-darkpink mb-1 block relative">
          {t("INTRODUCTION_TO_MERCADOBA_SELLING")}
        </h2>
        <div className="mx-auto w-[30px] h-[4px] bg-darkBlue rounded-[10px]"></div>
        <div className="w-full sm:w-1/2 mx-auto">
          <p className="text-[16px] text-blackShade mt-4 text-center">
            {t("EXPLORE_NEW_OPPORTUNITIES")}
          </p>
        </div>
      </div>

      <div className="pt-12">
        <div className="grid gap-8 grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {dataList &&
            dataList?.map((item, index) => (
              <div
                key={index}
                className="w-full sm:w-full md:w-full lg:max-w-sm p-6 bg-white border rounded-3xl border-gray-200 shadow dark:bg-gray-800
                dark:border-gray-700 flex flex-col items-center text-center"
              >
                <div className="flex justify-center mb-3 pt-5 border w-14 h-14 bg-BrightGray items-center rounded-full">
                  {item.icon}
                </div>
                <h5 className="mb-2 text-xl font-semibold tracking-tight dark:text-white text-darkpink pt-4">
                  {item.title}
                </h5>
                <p className="mb-3 font-normal text-[15px] text-darkGray pt-2">
                  {item.desc}
                </p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
