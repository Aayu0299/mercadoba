"use client";

import { getBannerImage } from "@/app/services/APIClient";
import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useLoader } from "@/app/contexts/LoaderContext";
import Image from "next/image";
import { STATUS_CODES } from "@/app/utils/statusCode";

function BannerListCom() {
  const carouselRef = useRef(null);
  const [bannerList, setBannerList] = useState([]);
  const { setLoading } = useLoader();
  const [activeIndex, setActiveIndex] = useState(0);

  // handle effect when the slide changes in banner image
  const handleBeforeChange = (newIndex) => {
    setActiveIndex(newIndex);
  };

  const handleButtonClick = (link) => {
    window.open(link, "_blank");
  };

  // Custom Arrow for home banner
  const CustomArrow = ({ onClick, direction }) => (
    <div
      onClick={onClick}
      className={`custom-arrow ${direction === "left" ? "left-0" : "right-0"}`}
      style={{
        height: "40px",
        width: "40px",
        position: "absolute",
        top: "50%",
        background: "rgb(255, 255, 255)",
        color: "#c53163",
        fontSize: "26px",
        padding: 0,
        margin: -15,
        textAlign: "center",
        transform: "translateY(-50%)",
        borderRadius: "50%",
        boxShadow: "0 3px 10px rgb(147, 147, 147)",
        cursor: "pointer",
        zIndex: 10,
      }}
    >
      <span>{direction === "left" ? "‹" : "›"}</span>
    </div>
  );

  //slider for banner images
  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    draggable: true,
    autoplay: true,
    autoplaySpeed: 3000,
    beforeChange: handleBeforeChange,
    customPaging: (index) => (
      <div
        className={`custom-dot ${
          index === activeIndex ? "custom-dot-active" : ""
        }`}
      />
    ),
    nextArrow: <CustomArrow direction="right" />,
    prevArrow: <CustomArrow direction="left" />,
  };

  //====== function for get banner image api==========
  const getBannerList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getBannerImage();
      if (response.status_code === STATUS_CODES.SUCCESS) {
        setBannerList(response?.data?.banner_list);
      }
    } catch (error) {
      console.error("Failed to fetch banner images:", error);
    } finally {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getBannerList();
  }, [getBannerList]);

  return (
    <div>
      {bannerList && (
        <div className="relative w-full">
          <Slider
            ref={carouselRef}
            {...sliderSettings}
            className="w-full"
            nextArrow={<CustomArrow direction="right" />}
            prevArrow={<CustomArrow direction="left" />}
          >
            {bannerList?.length > 0 &&
              bannerList?.map((item, index) => (
                <div key={index} className="relative w-full h-[330px]">
                  <div className="bannerImg relative w-full h-full overflow-hidden rounded-[15px] min-h-[330px] max-h-[330px]">
                    <Image
                      src={`${item?.banner_image_url}${item?.banner_image}`}
                      alt="banner image"
                      fill
                      className="object-cover h-full w-full"
                      style={{ opacity: 0.9 }}
                      priority
                    />
                    <div className="absolute top-0 left-0 w-full h-full bg-black opacity-50 rounded-[15px]"></div>
                  </div>
                  <div className="absolute left-8 top-[80%] transform -translate-y-1/2 bg-white rounded-lg shadow-lg">
                    <button
                      onClick={() => handleButtonClick(item?.tag_link)}
                      className="bg-white text-lightBlackShade font-medium text-[16px] py-[10px] px-[16px] text-center rounded-[8px]"
                    >
                      {item?.title}
                    </button>
                  </div>
                </div>
              ))}
          </Slider>
        </div>
      )}
    </div>
  );
}

export default memo(BannerListCom);
