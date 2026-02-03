import { getHomeCategoryList } from "@/app/services/APIClient";
import Image from "next/image";
import React, { useEffect, useState, useCallback, memo } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import {
  formatCategoryName,
  formatCategoryNameAdd,
} from "../../commonComponents/formateName";
import { useRouter } from "@/i18n/routing";

function HomeCategory() {
  const router = useRouter();
  const [homeCategoryList, setHomeCategoryList] = useState([]);
  const [categorySlideIndex, setCategorySlideIndex] = useState(0);
  const { setLoading } = useLoader();
  const slidesToShow = 8;
  const [isSliderEnabled, setIsSliderEnabled] = useState(false);

  // handle category left and right scroller
  const handleCategoryBeforeChange = (oldIndex, newIndex) => {
    setCategorySlideIndex(newIndex);
  };

  // Custom Arrow for home category
  const CustomArrowCategory = ({ onClick, direction, disabled }) => (
    <div
      onClick={disabled ? null : onClick}
      className={`custom-arrow ${direction === "left" ? "left-0" : "right-0"} 
        block lg:block ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      style={{
        height: "40px",
        width: "40px",
        position: "absolute",
        top: "50%",
        background: "rgb(255, 255, 255)",
        color: "#c53163",
        fontSize: "26px",
        padding: 0,
        margin: "-15px",
        textAlign: "center",
        transform: "translateY(-50%)",
        borderRadius: "50%",
        boxShadow: "0 3px 10px rgb(147, 147, 147)",
        cursor: disabled ? "not-allowed" : "pointer",
        zIndex: 10,
      }}
    >
      <span>{direction === "left" ? "‹" : "›"}</span>
    </div>
  );

  // category Slider settings
  const categorySliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    arrows: true,
    draggable: true,
    beforeChange: handleCategoryBeforeChange,
    nextArrow: (
      <CustomArrowCategory
        direction="right"
        disabled={
          typeof window !== "undefined" &&
          categorySlideIndex >=
            homeCategoryList.length -
              (window.innerWidth < 1024 ? 3 : slidesToShow)
        }
      />
    ),
    prevArrow: (
      <CustomArrowCategory
        direction="left"
        disabled={categorySlideIndex === 0}
      />
    ),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 6,
          slidesToScroll: 1,
          nextArrow: (
            <CustomArrowCategory
              direction="right"
              disabled={
                typeof window !== "undefined" &&
                categorySlideIndex >= homeCategoryList.length - 6
              }
            />
          ),
          prevArrow: (
            <CustomArrowCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 5,
          slidesToScroll: 1,
          nextArrow: (
            <CustomArrowCategory
              direction="right"
              disabled={
                typeof window !== "undefined" &&
                categorySlideIndex >= homeCategoryList.length - 3
              }
            />
          ),
          prevArrow: (
            <CustomArrowCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          nextArrow: (
            <CustomArrowCategory
              direction="right"
              disabled={
                typeof window !== "undefined" &&
                categorySlideIndex >= homeCategoryList.length - 3
              }
            />
          ),
          prevArrow: (
            <CustomArrowCategory
              direction="left"
              disabled={categorySlideIndex === 0}
            />
          ),
        },
      },
    ],
  };

  // Fetch home category list
  const getHomeCategory = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getHomeCategoryList();
      if (response.status_code == STATUS_CODES.SUCCESS) {
        setHomeCategoryList(response?.data?.category);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  // Check if slider should be enabled based on screen width or number of items
  const checkSliderEnabled = useCallback(() => {
    const screenWidth = window.innerWidth;
    if (screenWidth < 1024 || homeCategoryList?.length > slidesToShow) {
      setIsSliderEnabled(true);
    } else {
      setIsSliderEnabled(false);
    }
  }, [homeCategoryList]);

  useEffect(() => {
    if (homeCategoryList?.length === 0) {
      getHomeCategory();
    }
    setTimeout(() => {
      checkSliderEnabled();
    }, 100);
    window.addEventListener("resize", checkSliderEnabled);
    return () => window.removeEventListener("resize", checkSliderEnabled);
  }, [homeCategoryList.length, checkSliderEnabled, getHomeCategory]);

  const handleCategoryClick = (item) => {
    const formattedCategoryName = formatCategoryNameAdd(item?.name);
    const categoryUrl = `/supermarket/${formattedCategoryName}/${item.categoryID}`;
    router.push(categoryUrl);
  };

  return (
    <div>
      <div className="mt-10 pt-6 rounded-lg w-full max-w-7xl mx-auto border border-lightgreyS flex justify-center">
        {isSliderEnabled && homeCategoryList && homeCategoryList?.length > 0 ? (
          <Slider
            {...categorySliderSettings}
            className="custom-slider w-full gap-4"
          >
            {homeCategoryList &&
              homeCategoryList?.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center justify-center "
                  onClick={() => handleCategoryClick(item)}
                >
                  <div className="category-img-container ">
                    <Image
                      src={item?.image}
                      alt="category image"
                      width={78}
                      height={78}
                      layout="intrinsic"
                      className="ml-[24px] md:ml-[30px] sm:ml-[16px] rounded-full border border-[#e1e1e1] max-h-[78px] max-w-[78px]"
                    />
                  </div>
                  <p className="mt-2 mb-2 text-[15px] text-blackShade font-medium text-center">
                    {item?.name}
                  </p>
                </div>
              ))}
          </Slider>
        ) : (
          <div className="flex w-full justify-between gap-12 mx-auto px-10">
            {homeCategoryList &&
              homeCategoryList?.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center justify-center cursor-pointer"
                  onClick={() => handleCategoryClick(item)}
                >
                  <div className="category-img-container">
                    <Image
                      src={item?.image}
                      alt="category image"
                      width={78}
                      height={78}
                      layout="intrinsic"
                      className="rounded-full border border-[#e1e1e1] max-h-[78px] max-w-[78px]"
                    />
                  </div>
                  <p className="mt-2 mb-2 text-[15px] text-blackShade font-medium text-center">
                    {item?.name}
                  </p>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(HomeCategory);
