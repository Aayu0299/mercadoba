import { images } from "./Images";
import Image from "next/image";

export default function NoWishlistFound({t}) {
  return (
    <div className="flex justify-center items-center w-full col-span-full my-[70px]">
      <div className="flex flex-col justify-center items-center">
        <Image
          src={images.emptyHeart}
          alt="No products"
          className="mb-[10px] max-w-[100px]"
        />
        <h2 className="text-[20px] text-grish font-semibold">
          {t("NO_WISHLIST_FOUND")}
        </h2>
      </div>
    </div>
  );
}
