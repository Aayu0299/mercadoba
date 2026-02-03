"use client";

import { useEffect, useRef, useState } from "react";
import { images } from "../../commonComponents/Images";
import Image from "next/image";
import { icons } from "../../commonComponents/Icons";
import { useForm } from "react-hook-form";
import {
  CountryField,
  InputField,
  NumberField,
} from "../../commonComponents/InputField";
import { useTranslations } from "next-intl";
import { validationRules } from "@/app/utils/Validation";
import {
  getMunicipalityData,
  getProvinceData,
  updateAvtarImage,
  updateProfile,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import qs from "qs";
import { setUserInfo } from "@/app/redux/slices/authSlice";
import { useDispatch, useSelector } from "react-redux";
import { userUpdate } from "@/app/utils/firebase/FirebaseServices";

//------function for profile update-----------
export default function ProfileUpdate() {
  const t = useTranslations();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [provinceList, setProvinceList] = useState([]);
  const [selectedProvinceID, setSelectedProvinceID] = useState("");
  const [municipality, setMunicipality] = useState([]);
  const [selectedMunicipalityID, setSelectedMunicipalityID] = useState("");
  const { setLoading } = useLoader();
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userData = userInfo.user_detail;

  const [selectedCountry, setSelectedCountry] = useState({
    name: "United States",
    dialCode: "1",
    countryCode: "us",
  });

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm();

  const handleChange = (value, data) => {
    setSelectedCountry(data);
  };

  useEffect(() => {
    if (userData) {
      setValue("fullName", userData?.full_name || "");
      setValue("email", userData?.email || "");
      setValue("mobileNumber", userData?.mobile_number || "");
      setSelectedCountry(
        userData?.country
          ? {
              name: userData?.country,
              dialCode: userData?.phone_dial_code,
              countryCode: userData?.profile_country_code?.toLowerCase(),
            }
          : null
      );
      if (userData?.avatar) {
        setPreviewImage(userData?.avatar); // URL for preview
      }

      const userProvinceID = userData?.province || "";
      setSelectedProvinceID(userProvinceID);
      setValue("province", userData?.province || "");

      if (userProvinceID) {
        getMunicipalityList(userProvinceID);
      }
    }
  }, [userData, setValue]);

  // Handle municipality selection once the municipality array is populated
  useEffect(() => {
    if (municipality?.length > 0 && userData?.municipalities) {
      const userMunicipalityID = userData?.municipalities;

      const matchingMunicipality = municipality?.find((item) => {
        return item?.id === userMunicipalityID;
      });

      if (matchingMunicipality) {
        setSelectedMunicipalityID(matchingMunicipality.id);
        setValue("municipality", matchingMunicipality.id);
      }
    }
  }, [municipality, userData, setValue]);

  useEffect(() => {
    const sourceData = userInfo?.user_detail || userData; // Prioritize userInfo over userData

    if (municipality?.length > 0 && sourceData?.municipalities) {
      const userMunicipalityID = sourceData?.municipalities;

      // Find the matching municipality from the list
      const matchingMunicipality = municipality.find(
        (item) => item?.id === userMunicipalityID
      );

      if (matchingMunicipality) {
        setSelectedMunicipalityID(matchingMunicipality.id);
        setValue("municipality", matchingMunicipality.id);
      }
    }
  }, [municipality, userData, userInfo, setValue]);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    // Check if a file was selected
    if (!file) {
      return;
    }

    // Validate file type and size
    if (file?.type?.startsWith("image/") && file.size <= 5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result); // Set base64 image for preview
      };
      reader.readAsDataURL(file);

      // Prepare and send image to the API in binary form
      const formData = new FormData();
      formData.append("profile_picture", file);

      try {
        setLoading(true);
        const response = await updateAvtarImage(formData);
        const msg = response?.message;

        if (response?.status_code === STATUS_CODES.SUCCESS) {
          dispatch(
            setUserInfo({
              ...userInfo,
              user_detail: response?.data?.user_detail,
            })
          );

          const userDataStore = {
            avatar: response?.data?.user_detail?.avatar || "",
          };
          const userID = response?.data?.user_detail?.userID;

          // Add user to Firebase Database
          await userUpdate(userID, userDataStore);
          Toster(msg, "success");
          // getUserData();
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    }
  };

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

  // const { province, municipalities } = userInfo?.user_detail;

  // useEffect(() => {
  //   if (userInfo?.user_detail) {
  //     // Update userData keys directly
  //     userData = {
  //       ...userData,
  //       province,
  //       municipalities,
  //     };

  //     // Update province
  //     if (province) {
  //       setSelectedProvinceID(province);
  //       setValue("province", province);

  //       // Fetch updated municipality list for the province
  //       // getMunicipalityList(province);
  //     }

  //     // Update municipality
  //     if (municipalities) {
  //       setSelectedMunicipalityID(municipalities);
  //       setValue("municipality", municipalities);
  //     }
  //   }
  // }, [province, municipalities]);

  // ------function for province change--------
  const handleProvinceChange = (event) => {
    const provinceID = event.target.value;
    setSelectedProvinceID(provinceID);
    setValue("province", provinceID);
    clearErrors("province");
    if (provinceID) {
      getMunicipalityList(provinceID);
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
    getProvinceList();
  }, []);

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("full_name", formdata ? formdata?.fullName : "");
    postData.append("profile_address", null);
    postData.append(
      "profile_country_code",
      selectedCountry ? selectedCountry?.countryCode?.toUpperCase() : ""
    );
    postData.append("country", selectedCountry ? selectedCountry?.name : "");
    postData.append("province", selectedProvinceID ? selectedProvinceID : "");
    postData.append(
      "municipalities",
      selectedMunicipalityID ? selectedMunicipalityID : ""
    );
    postData.append("phone_number", formdata ? formdata?.mobileNumber : "");
    postData.append(
      "dial_code",
      selectedCountry ? selectedCountry?.dialCode : ""
    );
    postData.append(
      "country_code",
      selectedCountry ? selectedCountry?.countryCode?.toUpperCase() : ""
    );

    const dataObject = {};
    postData.forEach((value, key) => {
      dataObject[key] = value;
    });
    // Convert the object to URL-encoded string
    const urlEncodedData = qs?.stringify(dataObject);

    try {
      setLoading(true);
      const response = await updateProfile(urlEncodedData);
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        Toster(msg, "success");
        // getUserData();

        const { user_detail } = response?.data;

        const updatedUserDetail = {
          ...user_detail,
        };

        dispatch(setUserInfo({ ...userInfo, user_detail: updatedUserDetail }));

        const userDetails = response?.data?.user_detail;
        const userID = userDetails?.userID;
        // Prepare user data
        const userDataStore = {
          user_id: userID,
          full_name: userDetails?.full_name,
          email: userDetails?.email,
          user_type: userDetails?.user_type,
          avatar: userDetails?.avatar || "",
          notification_status: userDetails?.push_alert_status || false,
          firebase_token: "",
          business_name: "",
          online: "Online",
        };

        // Add user to Firebase Database
        await userUpdate(userID, userDataStore);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-bold mb-[5px] text-[clamp(20px,_3vw,_17px)] text-black">
        {t("PERSONAL_DETAIL")}
      </h2>
      <p className="text-accountGray text-[clamp(14px,_3vw,_10px)] mb-[20px]">
        {t("UPDATE_INFO")}
      </p>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="relative w-full max-w-[130px] h-[130px] mb-12 mx-auto">
          <Image
            src={previewImage || images?.user}
            alt="Profile"
            width={130}
            height={130}
            className="w-full max-w-[130px] h-[130px] rounded-full object-cover border-[2px] border-[#c2c2c2]"
            priority
          />
          <div
            className="absolute bottom-0 right-0 w-[40px] h-[40px] bg-white rounded-[50%] [box-shadow:0_0px_10px_rgb(98_101_172_/_77%)] flex justify-center items-center cursor-pointer"
            onClick={() => fileInputRef.current.click()}
          >
            <icons.FaCamera className="text-darkpink text-[19px] " />
          </div>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="fullName"
              type="text"
              label={t("FULLNAME")}
              placeholder={t("ENTER_FULLNAME")}
              register={register}
              maxLength={30}
              validationRules={validationRules.fullName}
              errors={errors}
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            <InputField
              name="email"
              type="text"
              label={t("EMAIL")}
              placeholder={t("ENTER_EMAIL")}
              register={register}
              validationRules={validationRules.email}
              errors={errors}
              disabled={true}
            />
          </div>
        </div>
        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6">
            {" "}
            <NumberField
              name="mobileNumber"
              type="text"
              label={t("MOBILE_NUMBER")}
              placeholder={t("ENTER_MOBILE_NUMBER")}
              register={register}
              validationRules={validationRules.mobileNumber}
              errors={errors}
              selectedCountry={selectedCountry}
              maxLength={15}
            />
          </div>
          <div className="col-span-12 md:col-span-6">
            {" "}
            <CountryField
              label={t("COUNTRY")}
              handleChange={handleChange}
              selectedCountry={selectedCountry}
            />
          </div>
        </div>

        <div className="grid grid-cols-12 sm:gap-x-5 desktop:gap-x-7">
          <div className="col-span-12 md:col-span-6 mb-[20px]">
            <label className="block text-[14px] font-medium text-blackTxt">
              {t("PROVINCE")}
            </label>
            <div className="relative w-full">
              <select
                className="appearance-none w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] bg-white"
                {...register("province", {
                  required: t("PROVINCE_SELECT"),
                })}
                value={selectedProvinceID} // Bind the selected value to state
                onChange={handleProvinceChange}
              >
                <option key={0} value="">
                  {t("SELECT_PROVINCE")}
                </option>
                {provinceList?.length > 0 &&
                  provinceList?.map((item, index) => (
                    <option key={index + 1} value={item.provinceID}>
                      {item.name}
                    </option>
                  ))}
              </select>
              <icons.IoMdArrowDropdown
                size={24}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
            {errors.province && (
              <p className="text-red-500 text-[12px] mt-1">
                {errors.province.message}
              </p>
            )}
          </div>
          <div className="col-span-12 md:col-span-6 mb-[20px]">
            <label className="block text-[14px] font-medium text-blackTxt">
              {t("MUNICIPALITY")}
            </label>
            <div className="relative w-full">
              <select
                className="appearance-none w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] bg-white"
                {...register("municipality", {
                  required: t("MUNICIPALITY_SELECT"),
                })}
                value={selectedMunicipalityID}
                onChange={(e) => {
                  handleMunicipalityChange(e);
                  setSelectedMunicipalityID(e.target.value); // Update state
                }}
              >
                <option key={0} value="">
                  {t("SELECT_MUNICIPALITY")}
                </option>
                {municipality?.length > 0 &&
                  municipality?.map((item, index) => (
                    <option key={index + 1} value={item.id}>
                      {item.municipalities}
                    </option>
                  ))}
              </select>
              <icons.IoMdArrowDropdown
                size={24}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none"
              />
            </div>
            {errors.municipality && (
              <p className="text-red-500 text-[12px] mt-1">
                {errors.municipality.message}
              </p>
            )}
          </div>
        </div>
        <button
          className="text-[15px] font-normal rounded-[25px] px-4 py-2 transform hover:scale-95 hover:[transition:all_ease-in-out_.3s] bg-darkBlue text-white hover:darkBlue disabled:bg-gray-400 disabled:text-gray-700 disabled:cursor-not-allowed mb-[20px]"
          type="submit"
        >
          {t("UPDATE_ACCOUNT")}
        </button>
      </form>
    </div>
  );
}
