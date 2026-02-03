import Slider from "react-slick";
import ProductCard from "./ProductCard";
import { icons } from "../commonComponents/Icons";
import Image from "next/image";
import { images } from "./Images";
import { useRouter } from "@/i18n/routing";
import { getCookie } from "cookies-next";
import { CATEGORY_TYPE } from "@/app/utils/Constant";

const ProductSlider = ({
  products,
  t,
  handleAddToWishlist,
  handleAddToCart,
  handleRemoveProductCart,
  cartStatus,
}) => {
  const router = useRouter(); // Initialize the router

  const isAuthenticated = getCookie("isAuthenticated");

  const navigateToProductDetail = (product) => {
    const productDetailUrl = `/product-detail/${product?.productID}`;
    router.push(productDetailUrl);
  };

  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  // Conditionally render slider if there are more than 4 products
  if (products?.length < 4) {
    return (
      <div className="flex flex-wrap justify-start gap-4">
        {products?.map((product) => (
          <div
            key={product.productID}
            className="flex-shrink-0 w-full sm:w-1/2 md:w-1/3 lg:w-1/4 px-2"
          >
            <ProductCard
              key={product.productID}
              product={product}
              t={t}
              handleAddToWishlist={handleAddToWishlist}
              handleAddToCart={handleAddToCart}
              handleRemoveProductCart={handleRemoveProductCart}
              cartStatus={cartStatus}
              showCartButton={false}
              showCategory={true}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative">
      <Slider {...settings}>
        {products?.map((product) => (
          <div key={product.productID} className="px-2">
            <div
              onClick={() => navigateToProductDetail(product)}
              className="relative rounded-[15px] border border-[#ebebeb] bg-white overflow-hidden group"
            >
              {/* Condition Label */}
              {product?.category_type != CATEGORY_TYPE.FOOD && (
                <div
                  className={`absolute top-4 left-4 z-10 text-white text-xs font-semibold text-center rounded-full border border-white w-[42px] h-[42px] flex items-center justify-center shadow-[0_1px_6px_rgba(0,0,0,0.23)] ${
                    parseInt(product.condition_id) === 2
                      ? "bg-purple"
                      : "bg-navy"
                  }`}
                >
                  {parseInt(product.condition_id) === 2 ? t("USED") : t("NEW")}
                </div>
              )}

              <div className="p-[10px]">
                {/* Product Image */}
                <div className="w-full relative overflow-hidden rounded-[15px]">
                  <Image
                    src={
                      product.feature_image
                        ? `${product.feature_image_url}${product.feature_image}`
                        : images.bike
                    }
                    alt="product"
                    width={244}
                    height={304}
                    layout="responsive"
                    className="rounded-[15px] h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  />
                </div>

                {/* Product Category */}
                <p className="text-[14px] mt-2 font-medium text-pink px-[15px] overflow-hidden whitespace-nowrap text-ellipsis">
                  {product?.category_name}
                </p>

                {/* Product Name */}
                <h3 className="cursor-pointer text-[19px] px-[15px] font-semibold mt-[5px] mb-[10px] text-darkBlack overflow-hidden whitespace-nowrap text-ellipsis">
                  {product?.name}
                </h3>

                <div className="flex justify-between items-center">
                  {/* Product Price */}
                  <span className="text-[18px] px-[15px] font-bold text-darkBlue">
                    {product?.offer_selling_price &&
                    parseInt(product?.offer_selling_price) !== 0 &&
                    parseFloat(product?.discount_percent) > 0 &&
                    parseInt(product?.offer_start_end) === 1 ? (
                      <>
                        {`${product?.currency_symbol}${product?.offer_selling_price}`}
                        <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                          {`${product?.currency_symbol}${product?.selling_price}`}
                        </span>
                      </>
                    ) : parseInt(product?.offer_selling_price) === 0 &&
                      parseFloat(product?.discount_percent) > 0 &&
                      parseInt(product?.offer_start_end) === 1 ? (
                      <>
                        {`${product?.currency_symbol}${product?.offer_price}`}
                        <span className="text-[14px] text-grayishBlue line-through ml-2 font-semibold">
                          {`${product?.currency_symbol}${product?.selling_price}`}
                        </span>
                      </>
                    ) : (
                      `${product?.currency_symbol}${product?.selling_price}`
                    )}
                  </span>

                  {/* Discount Label */}
                  {product?.discount_percent > 0 && (
                    <span className="ml-0.5 px-2 py-1 bg-darkpink text-white text-[11px] md:text-[12px] font-semibold rounded-[4px] flex items-center justify-center whitespace-nowrap">
                      {`${t("SAVE")} ${parseFloat(
                        product?.discount_percent
                      ).toFixed(0)}%`}
                    </span>
                  )}
                </div>

                <div
                  className=" flex items-center justify-between sm:truncate"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <div className="flex justify-between items-center w-full px-[8px] py-2">
                    <p className="text-darkBlack text-sm font-medium ml-2">
                      {isAuthenticated
                        ? parseInt(product?.delivery_type) == 3
                          ? t("PICKUP_IN")
                          : t("DELIVERY") + " " + product?.transit_time
                        : parseInt(product?.delivery_type) == 3
                        ? t("PICKUP_IN")
                        : t("FAST_SHIPPING")}
                    </p>

                    {parseInt(product?.in_stock) === 1 && (
                      <span className="ml-2 py-1 text-green text-[15px] font-medium flex items-center justify-center whitespace-nowrap">
                        {t("IN_STOCK")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

// Custom Next Arrow
const SampleNextArrow = (props) => {
  const { className, style, onClick, currentSlide, slideCount } = props;
  const isDisabled = currentSlide === slideCount - 4; // Adjust logic based on visible slides

  return (
    <div
      className={`absolute top-[-50px] right-0 p-2 z-20 text-white text-[18px] cursor-pointer rounded-[3px] 
      bg-darkBlue ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
      style={{ ...style }}
      onClick={!isDisabled ? onClick : null}
    >
      <icons.IoIosArrowForward />
    </div>
  );
};

// Custom Previous Arrow
const SamplePrevArrow = (props) => {
  const { className, style, onClick, currentSlide } = props;
  const isDisabled = currentSlide === 0;

  return (
    <div
      className={`absolute top-[-50px] right-[40px] p-2 z-20 text-white text-[18px] cursor-pointer rounded-[3px] 
      bg-darkBlue ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
      style={{ ...style }}
      onClick={!isDisabled ? onClick : null}
    >
      <icons.IoIosArrowBack />
    </div>
  );
};

export default ProductSlider;
