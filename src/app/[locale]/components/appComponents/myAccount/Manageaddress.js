"use client";

import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { deleteAddress, getAddressDetails } from "@/app/services/APIClient";
import UserAddressModal from "../modal/UserAddressModal";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import Toster from "@/app/utils/Toaster";
import DeleteAlertModal from "./DeleteAlert";

//------function for Manage address-----------
export default function ManageAddress({}) {
  const t = useTranslations();
  const router = useRouter();
  const [address, setAddress] = useState([]);
  const { setLoading } = useLoader();
  const [isAddress, setIsAddress] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const getaddressDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAddressDetails();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setAddress(response?.data?.address_list);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  }, [setLoading]);

  useEffect(() => {
    getaddressDetails();
  }, [getaddressDetails]);

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      const response = await deleteAddress(id);
      const msg = response?.message;
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        getaddressDetails();
        setDeleteModal(false);
      } else {
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    router.push(
      {
        pathname: ROUTES.EDIT_ADDRESS,
      },
      undefined,
      { shallow: true }
    );

    // Store the full item in sessionStorage (or context for better management)
    sessionStorage.setItem("editAddressData", JSON.stringify(item));
  };

  return (
    <div>
      <div className="sm:flex justify-between items-center">
        <div className="mb-[20px]">
          <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
            {t("SAVED_ADDRESS")}
          </h2>
          <p className="text-accountGray text-[clamp(14px,_3vw,_10px)]">
            {t("UPDATE_ADDRESS")}
          </p>
        </div>
        <div
          className="flex justify-between items-center font-semibold text-[clamp(15px,_3vw,_10px)] px-[10px] py-[7px] border border-dashed border-lightGrayShade cursor-pointer text-[#666666] hover:text-darkpink rounded-[5px]
          w-fit sm:w-auto max-w-[150px] mb-[20px]"
          onClick={() => setIsAddress(true)}
        >
          <icons.IoIosAddCircleOutline className="mr-[5px] text-[clamp(20px,_3vw,_15px)]" />
          {t("ADD_NEW")}
        </div>
      </div>
      <div className="grid grid-cols-12 sm:gap-5 desktop:gap-5">
        {address?.length > 0 &&
          address?.map((item, index) => (
            <div
              className="col-span-12 md:col-span-6 sm:col-span-6 mb-[20px] sm:mb-0"
              key={index}
            >
              <div className="p-[20px] h-full w-full m-0 cursor-pointer bg-white rounded-[5px] border-[1px] border-[solid] border-[#e8e8e8] hover:scale-[1.02] transform transition-transform duration-300 hover:shadow-tabShadow">
                <h1 className="capitalize text-[clamp(16px,_3vw,_10px)] font-bold text-blackTxt mb-[12px] break-words">
                  {item?.name}
                </h1>
                <p className="text-[clamp(13px,_3vw,_8px)] text-lightBlack mb-[14px] break-words">
                  {item?.house_number}, {item?.city}, {item?.country}
                </p>
                <h5 className="text-[clamp(13px,_3vw,_8px)] text-lightGrayShade font-medium">
                  {t("CONTACT_NO")} :{" "}
                  <strong className="text-darkBlue font-semibold text-[clamp(14px,_3vw,_9px)]">
                    {item?.phone_dial_code && item?.mobile_number
                      ? `${item.phone_dial_code}-${item.mobile_number}`
                      : item?.phone_dial_code || item?.mobile_number || ""}
                  </strong>
                </h5>
                <div className="flex w-full items-center border-t border-whitesh mt-[20px] pt-[10px]">
                  <div
                    className="text-[clamp(14px,_3vw,_9px)] text-lightBlack font-semibold mr-[20px]"
                    onClick={() => handleEdit(item)}
                  >
                    {t("EDIT")}
                  </div>
                  <div
                    className="text-[clamp(14px,_3vw,_9px)] font-semibold mr-[20px] text-[#e61f1f]"
                    onClick={() => {
                      setDeleteModal(true);
                      setCurrentItemId(item?.addressID);
                    }}
                  >
                    {t("DELETE")}
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
      {address?.length == 0 ||
        (address == undefined && (
          <div className="my-[70px]">
            <h2 className="text-[20px] text-grish mb-[.5rem] font-medium leading-[1.2] text-center">
              {t("NO_ADDRESS")}
            </h2>
          </div>
        ))}

      <UserAddressModal
        isModalOpen={isAddress}
        isModalClose={() => setIsAddress(false)}
        buttonText={t("SAVE")}
        getaddress={getaddressDetails}
        callGetApi={true}
      />

      <DeleteAlertModal
        deleteModal={deleteModal}
        setDeleteModal={setDeleteModal}
        currentItemId={currentItemId}
        handleDelete={handleDelete}
        text={t("THIS_ADDRESS")}
        buttonText={t("OK_BUTTON")}
      />
    </div>
  );
}
