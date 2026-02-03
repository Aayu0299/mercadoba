"use client";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { footerLinks } from "./MockData";
import { icons } from "../commonComponents/Icons";
import { DEATAILS, ROUTES } from "@/app/utils/Constant";
import { usePathname } from "next/navigation";

//---------function for footer component ----------
export default function Footer() {
  const t = useTranslations();
  const FooterData = footerLinks(t);
  const currentYear = new Date().getFullYear();

  const pathname = usePathname();

  const hideFooterRoutes = [
    ROUTES.TERMS_CONDITION,
    ROUTES.PRIVACY_POLICY,
    ROUTES.RETURN_POLICY,
  ];

  // Check if the current page is one of the pages to hide the footer
  const isFooterHidden = hideFooterRoutes.some((page) =>
    pathname?.endsWith(page)
  );

  // If the footer should be hidden, return null to not render it
  if (isFooterHidden) {
    return null; // Don't render footer
  }

  return (
    <footer className="w-full px-[0]">
      <div className="px-[0] py-[30px] pb-12 bg-whiteShade">
        <div className="commonPadding grid grid-cols-1 md:grid-cols-3 text-center">
          <div>
            <div className="w-[65px] h-[65px] border-[1px] mb-[10px] mx-auto border-dashed border-darkBlue rounded-[50%]">
              <icons.FiTruck className="text-darkBlue text-center text-[30px] m-[15px]" />
            </div>
            <h1 className="mb-[10px] text-[20px] font-bold capitalize leading-[1.1] text-black mt-[8px]">
              {t("SHIPMENTS")}
            </h1>
          </div>
          <div>
            <div className="w-[65px] h-[65px] border-[1px] mb-[10px] mx-auto border-dashed border-darkBlue rounded-[50%]">
              <icons.TfiHeadphoneAlt className="text-darkBlue text-center text-[30px] m-[15px]" />
            </div>
            <h2 className="mb-[10px] text-[20px] font-bold capitalize leading-[1.1] text-black mt-[8px]">
              {t("CUSTOMER_SERVICE")}
            </h2>
            <span className="text-lightGray font-medium text-[15px]">
              {t("ONLINE_SUPPORT")}
            </span>
            <br></br>
            <span className="text-lightGray font-medium text-[15px]">
              {DEATAILS.NUMBER}
            </span>
            <br></br>

            <span className="relative text-lightGray font-medium text-[15px] before:content-['mercadobausa'] after:content-['@gmail.com']"></span>
          </div>
          <div>
            <div className="w-[65px] h-[65px] border-[1px] mb-[10px] mx-auto border-dashed border-darkBlue rounded-[50%]">
              <icons.FiCreditCard className="text-darkBlue text-center text-[30px] m-[15px]" />
            </div>
            <h2 className="mb-[10px] text-[20px] font-bold capitalize leading-[1.1] text-black mt-[8px]">
              {t("SECURE_PAYMENT")}
            </h2>
            <span className="text-lightGray font-medium text-[15px]">
              {t("SECURE_TEXT")}
            </span>
          </div>
        </div>
      </div>
      <div className="commonPadding flex justify-between flex-col md:flex-row items-center border-t-[1px_solid_#e8e8e8] py-[10px]">
        <p className="text-lightBlack text-[15px]">
          {t("RESERVED_TEXT")}
          <span className="text-darkpink ">
            {" "}
            ©{currentYear} {t("MERCADOBA")}
          </span>
        </p>
        <nav className="flex justify-center mx-[10px] my-0 gap-2">
          {FooterData?.map((item, index) => (
            <div key={index} className="mt-2 mb-2">
              <Link
                href={item.link}
                className="text-lightBlack font-extrabold  text-[clamp(10px,_3vw,_14px)]"
              >
                {item.label} {item.extraText || ""}
              </Link>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
