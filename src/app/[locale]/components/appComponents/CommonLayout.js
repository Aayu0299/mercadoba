"use client";

import { ToastContainer } from "react-toastify";
import { LoaderProvider } from "@/app/contexts/LoaderContext";
import Footer from "../commonComponents/Footer";
import Header from "../commonComponents/Header";
import "react-toastify/dist/ReactToastify.css";
import SaleMessage from "./header/SaleMessage";
import { usePathname } from "@/i18n/routing";
import { ROLL, ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { useSelector } from "react-redux";

// function for layout page
export default function CommonLayout({ children }) {
  const pathname = usePathname();
  const authData = useSelector((state) => state?.auth);
  const roll = authData?.userInfo?.user_detail?.user_type;

  const hideSaleMessage = [
    ROUTES.SELL,
    ROUTES.CHAT,
    ROUTES.TERMS_CONDITION,
    ROUTES.PRIVACY_POLICY,
    ROUTES.RETURN_POLICY,
    ROUTES.MY_ACCOUNT,
    ROUTES.MY_CARTLIST,
    ROUTES.MY_WISHLIST,
    ROUTES.LOGIN,
    ROUTES.BUYER_SIGNUP,
    ROUTES.SELLER_SIGNUP,
    ROUTES.EDIT_ADDRESS,
    ROUTES.MY_ORDER,
    ROUTES.TRASH_CHAT,
  ];

  return (
    <div className="flex flex-col min-h-screen ">
      <LoaderProvider>
        <Header />
        <main className="flex-grow w-full mt-[158px] pb-[20px] mx-auto">
          {!hideSaleMessage.includes(pathname) &&
            !pathname.startsWith(ROUTES.CHECKOUT) &&
            !pathname.startsWith(ROUTES.PAYMENT) &&
            !pathname.startsWith(ROUTES.MY_ORDER_DETAILS) &&
            roll !== USER_TYPE.SELLER && <SaleMessage />}
          {children}
        </main>
        <Footer />
      </LoaderProvider>
      <ToastContainer />
    </div>
  );
}
