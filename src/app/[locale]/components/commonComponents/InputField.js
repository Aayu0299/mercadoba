import { ROUTES } from "@/app/utils/Constant";
import { managePlusSign } from "@/app/utils/manageConstant";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

export function InputField({
  type = "text",
  label,
  name,
  register,
  validationRules,
  maxLength = null,
  placeholder,
  errors,
  disabled = false,
  watch,
  required = false,
  numberOnly = false,
  uppercase = false,
}) {
  const t = useTranslations();
  return (
    <div className="mb-5">
      <div>
        <label className="block text-[14px] font-medium text-blackTxt mb-1">
          {label}
          {required && (
            <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
              *
            </span>
          )}
        </label>
        <input
          id={name}
          type={type}
          placeholder={placeholder}
          {...register(name, {
            ...validationRules,
            validate: validationRules.validate
              ? (value) => validationRules.validate(value, { watch })
              : undefined,
          })}
          maxLength={maxLength}
          onInput={(e) => {
            // Remove leading spaces
            e.target.value = e.target.value.replace(/^\s+/, "");

            // Allow only numbers if numberOnly is true
            if (numberOnly) {
              e.target.value = e.target.value.replace(/[^0-9]/g, "");
            }
            if (uppercase) {
              e.target.value = e.target.value.toUpperCase();
            }
          }}
          disabled={disabled}
          autoComplete="off"
          className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
        />
      </div>
      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}

export function CheckBoxField({
  type = "checkbox",
  label,
  name,
  register,
  validationRules,
  placeholder,
  errors,
  defaultChecked = false,
  redirect = false,
}) {
  const t = useTranslations();
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <input
          id={name}
          type={type}
          placeholder={placeholder}
          {...register(name, validationRules)}
          className="w-5 h-5 cursor-pointer checkbox"
          defaultChecked={defaultChecked}
        />
        <div>
          <label
            className="block text-[16px] font-normal cursor-pointer"
            htmlFor={name}
          >
            {redirect ? (
              <Link href={ROUTES.TERMS_CONDITION}>{label}</Link>
            ) : (
              label
            )}
          </label>
        </div>
      </div>
      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}

export function NumberField({
  type = "text",
  label,
  name,
  register,
  validationRules,
  maxLength = null,
  placeholder,
  errors,
  selectedCountry,
}) {
  const t = useTranslations();

  const handleKeyPress = (e) => {
    // Allow only numbers (0-9) and block all other input
    const charCode = e.which || e.keyCode;
    if (charCode < 48 || charCode > 57) {
      e.preventDefault();
    }
  };

  return (
    <div className="mb-5">
      <label className="block text-[14px] font-medium text-blackTxt">
        {label}
      </label>
      <div className="flex text-center justify-center">
        <div className="h-[50px] w-[52px] rounded-[4px] bg-[#e9ecef] flex text-center justify-center border-[1px] border-[solid] border-[#ced4da] text-[#495057]">
          <div className="m-auto">
            {managePlusSign(selectedCountry ? selectedCountry?.dialCode : "")}
          </div>
        </div>
        <div className="h-[50px] w-[100%]">
          <input
            type={type}
            {...register(name, validationRules)}
            placeholder={placeholder}
            maxLength={maxLength}
            onKeyPress={handleKeyPress}
            className="w-full p-3 border border-gray-300 rounded placeholder:text-sm focus:border-4 focus:border-whitesh focus:outline-none box-border h-[50px] text-blackTxt text-[14px]"
          />
        </div>
      </div>
      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}

export function CountryField({ label, selectedCountry, handleChange }) {
  return (
    <>
      <label className="block text-sm font-medium text-blackTxt">{label}</label>
      <div className="flex items-center mb-5">
        <div className="flex-shrink-0">
          <PhoneInput
            country={selectedCountry?.countryCode || "us"}
            onChange={handleChange}
            enableSearch={true}
            containerClass="h-[50px]"
            inputClass="hidden"
            style={{ width: "32px !important" }}
          />
        </div>
        <div className="flex-1 h-[50px] flex items-center gap-2 px-4 border border-gray-300 rounded-md shadow-sm">
          <span className="font-normal ml-8 text-blackTxt text-[14px]">
            {selectedCountry?.name}
          </span>
        </div>
      </div>
    </>
  );
}

export function CountryNumberField({
  label,
  name,
  register,
  validationRules,
  errors,
  setValue,
  clearErrors,
  setCountryData,
  countryData,
  mobileNumber,
  required = false,
}) {
  const t = useTranslations();
  const handleChange = (value, country) => {
    const phoneNumber = value?.replace(country?.dialCode, "").trim(); // Remove dial code from value

    // Set only the phone number (no dial code)
    setValue(name, phoneNumber);
    setCountryData({
      dialCode: country?.dialCode,
      countryName: country?.name,
      countryCode: country?.countryCode,
    });
    if (phoneNumber.length >= 5 && phoneNumber.length <= 12) {
      clearErrors(name);
    }
  };

  return (
    <div className="mb-5">
      <label className="block text-[14px] font-medium text-blackTxt mb-1">
        {label}
        {required && (
          <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
            *
          </span>
        )}
      </label>
      <div className="relative flex items-center">
        <PhoneInput
          country={"us"}
          enableSearch={true}
          countryCodeEditable={false}
          inputClass="!w-full border border-whitesh !h-[50px] rounded-[8px] text-blackTxt text-[14px] bg-white px-3 !rounded-[8px]"
          containerStyle={{ width: "100%", height: "50px" }}
          {...register(name, validationRules)}
          onChange={(value, country) => handleChange(value, country)}
          value={
            countryData
              ? countryData?.dialCode?.toString() + mobileNumber?.toString()
              : ""
          }
        />
      </div>

      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}

export function TextArea({
  type = "text",
  label,
  name,
  register,
  validationRules,
  maxLength = null,
  placeholder,
  errors,
  disabled = false,
  rows = 3,
  onChange,
}) {
  const t = useTranslations();
  return (
    <div className="mb-5">
      {/* <div className="px-3 py-2"> */}
      <div className="">
        <label className="block text-[14px] font-medium text-lightBlack mb-1">
          {label}
        </label>
        <textarea
          id={name}
          type={type}
          placeholder={placeholder}
          {...register(name, validationRules)}
          maxLength={maxLength}
          rows={rows}
          onInput={(e) => {
            e.target.value = e.target.value?.replace(/^\s+/, ""); // Remove leading spaces
          }}
          onChange={onChange}
          disabled={disabled}
          className="w-full  h-auto  p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px] placeholder:text-lightBlack"
        ></textarea>
      </div>
      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}

export function InputFieldAmount({
  type = "text",
  label,
  name,
  register,
  validationRules,
  maxLength = null,
  placeholder,
  errors,
  disabled = false,
  watch,
  required = false,
}) {
  const t = useTranslations();
  return (
    <div className="mb-5">
      <div>
        <label className="block text-[14px] font-medium text-lightBlack mb-1">
          {label}
          {required && (
            <span className="font-semibold text-[red] text-[17px] align-middle ml-[5px]">
              *
            </span>
          )}
        </label>
        <input
          id={name}
          type={type}
          placeholder={placeholder}
          {...register(name, {
            ...validationRules,
            validate: validationRules.validate
              ? (value) => validationRules.validate(value, { watch })
              : undefined,
          })}
          maxLength={maxLength}
          onInput={(e) => {
            e.target.value = e.target.value
              .replace(/[^0-9.]/g, "") // Remove any non-numeric characters except for the decimal point
              .replace(/^(\d*\.\d{2})\d*/, "$1"); // Limit the decimal part to 2 digits
            if ((e.target.value.match(/\./g) || []).length > 1) {
              e.target.value = e.target.value.replace(/\.+$/, "");
            }
          }}
          disabled={disabled}
          className="w-full h-[50px] p-2 border-[1px] border-gray-300 rounded-[8px] focus:border-4 focus:border-whitesh focus:outline-none box-border placeholder:text-sm text-blackTxt text-[14px]"
        />
      </div>
      {errors[name] && (
        <span className="text-red-600 text-[12px]">
          {t(errors[name].message)}
        </span>
      )}
    </div>
  );
}
