"use client";
import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import {
  addProvince,
  getMunicipalityData,
  getProvinceData,
  updateLocation,
} from "@/app/services/APIClient";
import { useEffect, useState } from "react";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useForm } from "react-hook-form";
import { USER_TYPE } from "@/app/utils/Constant";
import { clearCartList, setUserInfo } from "@/app/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { getCookie } from "cookies-next";

//-------function for header icons-------------
export default function LocationModal({
  isModalOpen,
  closeModal,
  province,
  roll,
  openSuccessModal,
}) {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const dispatch = useDispatch();
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const isAuthenticated = getCookie("isAuthenticated");
  const userInfo = useSelector((state) => state.auth.userInfo);
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    getProvinceList();
  }, []);

  // ------function for province change--------
  const handleProvinceChange = async (event) => {
    const provinceID = event.target.value;

    setSelectedProvinceID(provinceID);
    setValue("province", provinceID);
    clearErrors("province");

    // Reset municipality when province changes
    setSelectedMunicipalityID("");
    setValue("municipality", "");

    if (provinceID) {
      await getMunicipalityList(provinceID);
    }
  };

  // ------function for municipality change--------
  const handleMunicipalityChange = (event) => {
    const municipalityID = event.target.value;

    setSelectedMunicipalityID(municipalityID);
    setValue("municipality", municipalityID);
    clearErrors("municipality");
  };

  useEffect(() => {
    if (userInfo) {
      const userProvinceID = userInfo?.user_detail?.province || "";
      setSelectedProvinceID(userProvinceID);
      setValue("province", userProvinceID || "");

      if (userProvinceID) {
        getMunicipalityList(userProvinceID);
      }
    }
  }, [userInfo, setValue]);

  useEffect(() => {
    if (municipality?.length > 0 && userInfo?.user_detail?.municipalities) {
      const userMunicipalityID = userInfo?.user_detail?.municipalities;

      const matchingMunicipality = municipality?.find((item) => {
        return item?.id === userMunicipalityID;
      });

      if (matchingMunicipality) {
        setSelectedMunicipalityID(matchingMunicipality?.id);
        setValue("municipality", matchingMunicipality.id);
      }
    }
  }, [municipality, userInfo, setValue]);

  // ------function for get banner image api--------
  const getProvinceList = async () => {
    try {
      const response = await getProvinceData();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setProvinceList(response?.data?.province);
      }
    } catch (error) {}
  };

  const getMunicipalityList = async (provinceID) => {
    const params = { province_ids: provinceID };
    try {
      const response = await getMunicipalityData(params);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setMunicipality(response?.data?.municipalities);
      }
    } catch (error) {}
  };

  const onSubmit = () => {
    roll === USER_TYPE.BUYER && (province === "" || province === null)
      ? createApi()
      : updateApi();
  };

  const createApi = async () => {
    const postData = new FormData();
    postData.append("province", selectedProvinceID);
    postData.append("municipality_id", selectedMunicipalityID);
    try {
      setLoading(true);
      const response = await addProvince(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        const { user_detail } = response?.data;

        const updatedUserDetail = {
          ...user_detail,
          authtoken: isAuthenticated || userInfo.authtoken,
        };

        dispatch(setUserInfo({ ...userInfo, user_detail: updatedUserDetail }));

        closeModal();
        openSuccessModal();
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const updateApi = async () => {
    const postData = new FormData();
    postData.append("province_id", selectedProvinceID);
    postData.append("municipality_id", selectedMunicipalityID);
    try {
      setLoading(true);
      const response = await updateLocation(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        dispatch(clearCartList());
        const updatedUserDetail = {
          ...userInfo.user_detail,
          province: response?.data?.provinceID,
          municipalities: response?.data?.municipalityID,
          province_name: response?.data?.name,
          municipalities_name: response?.data?.municipalities,
        };

        dispatch(setUserInfo({ ...userInfo, user_detail: updatedUserDetail }));

        closeModal();
        setSelectedProvinceID("");
        setSelectedMunicipalityID("");

        window.location.reload();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[420px] rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b  p-4 ">
              <h3 className="text-[clamp(20px,_3vw,_15px)] font-medium">
                {" "}
                {t("CHOOSE_LOCATION")}
              </h3>
              {roll === USER_TYPE.BUYER &&
              (province === "" || province === null) ? (
                ""
              ) : (
                <icons.ImCross
                  onClick={closeModal}
                  className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack cursor-pointer"
                />
              )}
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mt-4 p-5 ">
                <p className="text-black text-[14px] font-medium mb-2">
                  {t("SELECT_PROVINCE")}
                </p>
                <select
                  className="w-full border border-gray-300 p-2 rounded focus:outline-none"
                  {...register("province", {
                    required: t("PROVINCE_SELECT"),
                  })}
                  onChange={handleProvinceChange}
                  value={selectedProvinceID}
                >
                  <option key={0} value="">
                    {t("PROVINCE_SELECT")}
                  </option>
                  {provinceList?.length > 0 &&
                    provinceList?.map((item, index) => (
                      <option key={index + 1} value={item.provinceID}>
                        {item.name}
                      </option>
                    ))}
                </select>
                {errors.province && (
                  <p className="text-red-500 text-[12px] mt-1">
                    {errors.province.message}
                  </p>
                )}

                <p className="text-black text-[14px] font-medium mb-2 mt-5">
                  {t("SELECT_MUNICIPALITY")}
                </p>
                <select
                  className="w-full border border-gray-300 p-2 rounded focus:outline-none"
                  {...register("municipality", {
                    required: t("MUNICIPALITY_SELECT"),
                  })}
                  value={selectedMunicipalityID} // Controlled by state
                  onChange={(e) => {
                    handleMunicipalityChange(e);
                    setSelectedMunicipalityID(e.target.value); // Update state
                  }}
                >
                  <option key={0} value="">
                    {t("MUNICIPALITY_SELECT")}
                  </option>
                  {municipality?.length > 0 &&
                    municipality?.map((item, index) => (
                      <option key={index + 1} value={item.id}>
                        {item.municipalities}
                      </option>
                    ))}
                </select>
                {errors.municipality && (
                  <p className="text-red-500 text-[12px] mt-1">
                    {errors.municipality.message}
                  </p>
                )}
              </div>
              {/* Modal Footer */}
              <div className="p-4 text-end">
                <button
                  className="text-[15px] font-normal rounded-[25px] px-4 py-2 transform hover:scale-95 hover:[transition:all_ease-in-out_.3s] bg-darkBlue text-white hover:darkBlue disabled:bg-gray-400 disabled:text-gray-700 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={
                    roll === USER_TYPE.BUYER &&
                    (province == "" || province == null) &&
                    (selectedProvinceID == "" || selectedMunicipalityID == "")
                  }
                >
                  {t("DONE")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
