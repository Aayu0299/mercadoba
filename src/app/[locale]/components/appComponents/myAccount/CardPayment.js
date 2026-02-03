"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { deletePaymentCard, getCardList } from "@/app/services/APIClient";
import { useRouter } from "@/i18n/routing";
import Toster from "@/app/utils/Toaster";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import StripePayModal from "../modal/StripePayModal";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import DeleteAlertModal from "./DeleteAlert";
import CardVerifyModal from "../modal/CardVerifyModal";

//------function for Manage address-----------
export default function CardPayment({}) {
  const publishKey = process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY;
  const stripePromise = loadStripe(publishKey);

  const t = useTranslations();
  const router = useRouter();
  const [isCardList, setIsCardList] = useState([]);
  const [isVerify, setVerify] = useState();
  const { setLoading } = useLoader();
  const [isModal, setIsModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const [verifyModal, setVerifyModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [stripeCardId, setStripeCardId] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("stripeCardId") || "";
    }
    return "";
  });

  const fetchCardList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCardList();
      if (response) {
        setIsCardList(response?.data?.card_list || []);
        setVerify(response?.data?.varification_status);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching payment types:", error);
      setLoading(false);
    }
  }, [router, setLoading]);

  useEffect(() => {
    fetchCardList();
  }, [fetchCardList]);

  const appendNewCard = useCallback((newCard) => {
    setIsCardList((prevList) => [newCard, ...prevList]);
  }, []);

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      const response = await deletePaymentCard(id);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        fetchCardList();
        setDeleteModal(false);
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="sm:flex justify-between items-center">
        <div className="mb-[20px]">
          <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
            {t("SAVED_CARD")}
          </h2>
          <p className="text-accountGray text-[clamp(14px,_3vw,_10px)]">
            {t("UPDATE_PAYMENT")}
          </p>
        </div>
        <div
          className="flex justify-between items-center font-semibold text-[clamp(15px,_3vw,_10px)] px-[10px] py-[7px] border border-dashed border-lightGrayShade cursor-pointer text-[#666666] hover:text-darkpink rounded-[5px]
           w-fit max-w-[150px] mb-[20px]"
          onClick={() => setIsModal(true)}
        >
          <icons.IoIosAddCircleOutline className="mr-[5px] text-[clamp(20px,_3vw,_15px)]" />
          {t("ADD_NEW")}
        </div>
      </div>
      {isCardList?.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[10px] sm:gap-[15px] w-full mt-4">
          {isCardList?.map((card) => (
            <div
              key={card?.card_id || card?.cardID}
              className="relative mb-[10px] flex flex-col justify-between p-3 bg-white border border-greyLightShade rounded-[12px] border-l-[3px] cursor-pointer"
            >
              {/* Background Image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={images.background}
                  alt="Card Background"
                  fill
                  className="object-cover rounded-[12px]"
                />
              </div>

              <div className="relative z-10">
                {/* Row 1: Image and Delete Icon */}
                <div className="flex justify-between items-center gap-4">
                  <div className="p-1.5 rounded-[10px] bg-transparent w-[60px] h-[50px] flex items-center justify-center">
                    <Image src={images.bmspay} alt="Payment Method" />
                  </div>
                  <icons.RiDeleteBin6Line
                    className="text-darkRed cursor-pointer text-[24px]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteModal(true);
                      setCurrentItemId(card?.card_id || card?.cardID);
                    }}
                  />
                </div>

                {/* Row 2: Card Number and Radio Button */}
                <div className="flex justify-between items-center gap-4 mt-2">
                  <p className="font-medium text-base text-white">
                    XXXX XXXX XXXX {card?.card_last_4_digits}
                  </p>
                  {isVerify == 1 || card?.admin_card_varification == true ? (
                    card?.is_verified == 1 ? (
                      <p className="font-medium text-[12px] text-[#14cda8] cursor-not-allowed">
                        {t("VERIFY_STATUS")}
                      </p>
                    ) : card?.is_expired == "1" ? (
                      <p className="font-medium text-[14px] text-[#ff4d4f] cursor-not-allowed">
                        {t("EXPIRED")}
                      </p>
                    ) : (
                      <p
                        className="font-medium text-[14px] text-[#F29339]"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVerifyModal(true);
                          setCurrentItemId(card?.card_id || card?.cardID);
                        }}
                      >
                        {t("VERIFY")}
                      </p>
                    )
                  ) : card?.is_verified == 1 ? (
                    <p className="font-medium text-[12px] text-[#14cda8] cursor-not-allowed">
                      {t("VERIFY_STATUS")}
                    </p>
                  ) : card?.is_expired == "1" ? (
                    <p className="font-medium text-[14px] text-[#ff4d4f] cursor-not-allowed">
                      {t("EXPIRED")}
                    </p>
                  ) : (
                    ""
                  )}
                </div>

                {/* Row 3: Expiry Date and Card Brand */}
                <div className="flex justify-between items-center gap-4 mt-2">
                  <p className="text-[13px] font-normal text-[#B5B5B5]">
                    {t("EXPIRES")}
                    {"  "}
                    <span className="font-semibold text-white pl-1">
                      {card?.card_expiry_month}/{card?.card_expiry_year}
                    </span>
                  </p>
                  <p className="uppercase text-[23px] font-bold text-white">
                    {card?.card_brand_type}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="my-[70px]">
          <h2 className="text-[20px] text-grish mb-[.5rem] font-medium leading-[1.2] text-center">
            {t("NO_DATA")}
          </h2>
        </div>
      )}
      <Elements stripe={stripePromise}>
        <StripePayModal
          isOpens={isModal}
          closedModal={() => setIsModal(false)}
          setStripeCardId={setStripeCardId}
          appendNewCard={appendNewCard}
        />
      </Elements>

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={currentItemId}
        handleDelete={handleDelete}
        text={t("THIS_CARD")}
        buttonText={t("OK_BUTTON")}
      />

      <CardVerifyModal
        verifyModal={verifyModal}
        onClose={() => setVerifyModal(false)}
        currentItemId={currentItemId}
        fetchCardList={fetchCardList}
      />
    </div>
  );
}
