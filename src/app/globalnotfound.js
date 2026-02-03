import React from "react";
import Image from "next/image";
import Link from "next/link";
import { images } from "./[locale]/components/commonComponents/Images";
import { ROUTES } from "./utils/Constant";

//-----------function for page not found page-----------
const GlobalNotFound = () => {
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
          Oops! Page Not Be Found
        </h2>
        <p className="text-lightBlack font-normal text-[15px] leading-[26px]">
          Sorry but the page you are looking for does not exist, have been
          removed.
        </p>
        <p className="text-lightBlack font-normal text-[15px] leading-[26px]">
          name changed or is temporarily unavailable
        </p>

        <div className="mt-7 mb-[50]">
          <Link
            href={ROUTES.HOME}
            className="text-[15px] font-normal text-white bg-darkBlue rounded-[25px] px-5 py-4"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GlobalNotFound;
