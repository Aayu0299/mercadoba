"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { memo } from "react";
import { getSupermarketBanner } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";

function BannerComponent() {
  const { setLoading } = useLoader();

  const [isImage, setImage] = useState(null);

  // function for get banner image api
  const getBannerList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getSupermarketBanner();
      setImage(response?.data?.banner);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching banner:", error);
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getBannerList();
  }, [getBannerList]);

  return (
    <div className="relative w-full h-[330px] mt-8 px-4">
      <div className="relative w-full h-full overflow-hidden rounded-[15px]">
        {isImage && (
          <Image
            src={isImage}
            alt="banner"
            fill
            className="object-cover h-full w-full rounded-[15px]"
            style={{ opacity: 0.9 }}
            priority
          />
        )}
        <div className="absolute top-0 left-0 w-full h-full bg-black opacity-50 rounded-[15px]"></div>
      </div>
    </div>
  );
}

export default memo(BannerComponent);
