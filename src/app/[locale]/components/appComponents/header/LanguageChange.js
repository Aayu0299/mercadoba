"use client";
import { useLocale } from "next-intl";
import Image from "next/image";
import { usePathname, useRouter } from "@/i18n/routing";
import { images } from "../../commonComponents/Images";
import { useEffect, useState, useRef, useCallback } from "react";
import { setCookie } from "cookies-next";
import { updateLanguage } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useSelector } from "react-redux";

// function for localization chnge dropdown
export default function LanguageChange() {
  const currentLocale = useLocale();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { setLoading } = useLoader();
  const [currentLanguage, setCurrentLanguage] = useState(null);

  const availableLocales = ["en", "es"];
  const dropdownRef = useRef(null);
  const toggleDropdown = () => setIsOpen(!isOpen);
  const handleSelection = (locale) => {
    router.replace(pathname, { locale: locale });
    setCurrentLanguage(locale);
    setIsOpen(false); // Close the dropdown after selection
  };

  /* Update user language when user logged in */
  const changeLanguage = useCallback(
    async (language) => {
      if (userInfo?.user_detail?.authtoken && currentLanguage) {
        const postData = new FormData();
        postData.append("language", language);
        try {
          setLoading(true);
          const response = await updateLanguage(postData);
          if (response?.status_code === STATUS_CODES.SUCCESS) {
            Toster(response?.message, "success");
          }
        } catch (error) {
          setLoading(false);
        }
      }
    },
    [setLoading, userInfo, currentLanguage]
  );

  useEffect(() => {
    changeLanguage(currentLanguage);
  }, [currentLanguage, changeLanguage]);

  useEffect(() => {
    if (currentLocale) {
      setCookie("localLanguage", currentLocale);
      localStorage.setItem("localLanguage", currentLocale);
    }
  }, [currentLocale]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="relative inline-block text-left mr-[15px]"
      ref={dropdownRef}
    >
      <button
        onClick={toggleDropdown}
        className="flex items-center text-white text-[15px] cursor-pointer rounded-[5px] !ml-0 font-normal px-[0] py-[10px]"
      >
        <Image
          src={currentLocale === "es" ? images.esImg : images.ukImg}
          alt={currentLocale === "es" ? "Spain Flag" : "USA Flag"}
          className="mr-[5px] w-[41px] border-[2px] border-[solid] border-white rounded-[50%] h-[41px]"
        />

        {currentLocale === "es" ? "Spanish" : "English"}
      </button>

      {isOpen && (
        <div className="absolute right-[-33px] mt-2 z-[9] origin-top-right w-32 bg-white border border-[rgba(0,0,0,.15)] rounded-[.25rem]">
          <div className="py-1">
            {availableLocales.map((locale) => (
              <button
                key={locale}
                onClick={() => handleSelection(locale)}
                className="flex items-center text-blackShade hover:bg-gray-200 pl-[10px] pr-[27px] py-[8px] text-[16px]"
              >
                <Image
                  src={locale === "es" ? images.esImg : images.ukImg}
                  alt="language"
                  className="w-[25px] h-[25px] rounded-full object-cover mr-3"
                />
                {locale === "es" ? "Spanish" : "English"}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
