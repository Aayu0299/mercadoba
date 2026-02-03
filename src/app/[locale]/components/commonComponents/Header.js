"use client";

import { usePathname } from "next/navigation";
import BottomHeader from "../appComponents/header/BottomHeader";
import TopHeader from "../appComponents/header/TopHeader";
import { ROUTES } from "@/app/utils/Constant";
import FireBaseNotification from "@/app/utils/firebase/FireBaseNotification";

//----------------function for header---------------
export default function Header() {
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
    <header className="ml-auto mr-auto fixed top-[0] w-full z-30">
      <FireBaseNotification />
      <TopHeader />
      <BottomHeader />
    </header>
  );
}
