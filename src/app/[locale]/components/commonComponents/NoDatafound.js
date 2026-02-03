import { usePathname } from "@/i18n/routing";
import { images } from "./Images";
import Image from "next/image";
import { ROUTES } from "@/app/utils/Constant";

export default function NoDatafound({ t }) {
  const pathname = usePathname();

  return (
    <div className="flex justify-center items-center w-full col-span-full ">
      <div
        className={`flex flex-col justify-center items-center ${
          pathname === ROUTES.SHOP ? "mt-[200px]" : "mt-[100px]"
        }`}
      >
        <Image
          src={images.emptyBag}
          alt="No products"
          className="mb-[10px] max-w-[75px]"
        />
        <h2 className="text-[20px] text-grish font-semibold mb-1">
          {pathname === ROUTES.SHOP || pathname === ROUTES.STORE
            ? t("NO_PRODUCT_FOUND")
            : t("NO_WISHLIST_FOUND")}
        </h2>
      </div>
    </div>
  );
}
