"use client";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { InputField } from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import styles from "./MyAccount.module.css";
import { useLoader } from "@/app/contexts/LoaderContext";
import Toster from "@/app/utils/Toaster";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { changePassword } from "@/app/services/APIClient";
import { ROUTES } from "@/app/utils/Constant";
import { useRouter } from "@/i18n/routing";
import { handleLogout } from "@/app/redux/slices/authSlice";
import { setCookie } from "cookies-next";
import { useDispatch } from "react-redux";

//-------function for change password modal-------------
export default function PasswordChangeModal({
  changePasswordModal,
  setChangePasswordModal,
  passwordType,
}) {
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();
  const { setLoading } = useLoader();

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("old_password", formdata ? formdata?.oldPassword : "");
    postData.append("new_password", formdata ? formdata?.newPassword : "");
    postData.append(
      "confirm_password",
      formdata ? formdata?.confirmPassword : ""
    );
    try {
      setLoading(true);

      const response = await changePassword(postData);
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setChangePasswordModal(false);
        dispatch(handleLogout());
        router.push(ROUTES.LOGIN);
        setCookie("isAuthenticated", "");
        Toster(msg, "success");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleCancelButton = () => {
    setChangePasswordModal(false);
    reset();
  };

  return (
    <div>
      {changePasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[420px] rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            {/* Modal Header */}
            <div className="border-b">
              <h3 className="text-[clamp(20px,_3vw,_15px)] font-semibold text-black p-[15px]">
                {passwordType == 1 ? t("CHANGE_PASSWORD") : t("SET_PASSWORD")}
              </h3>
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="p-4 border-b">
                <p className="text-[1rem] font-normal leading-normal text-blackShade mb-4">
                  {passwordType == 1
                    ? t("CHANGE_PASWORD_PARA")
                    : t("SET_PASWORD_PARA")}
                </p>

                {passwordType == 1 && (
                  <InputField
                    name="oldPassword"
                    type="password"
                    label={t("OLD_PASS")}
                    placeholder={t("OLD_PASS_ENTER")}
                    register={register}
                    validationRules={validationRules?.oldPassword}
                    errors={errors}
                    maxLength={50}
                  />
                )}
                <InputField
                  name="newPassword"
                  type="password"
                  label={t("NEW_PASS")}
                  placeholder={t("NEW_PASS_ENTER")}
                  register={register}
                  validationRules={validationRules?.newPassword}
                  errors={errors}
                  maxLength={50}
                />

                <InputField
                  name="confirmPassword"
                  type="password"
                  label={t("CONFIRM_PASS")}
                  placeholder={t("CONFIRM_PASS_ENTER")}
                  register={register}
                  validationRules={{
                    ...validationRules?.confirmPassword,
                    validate: (value) =>
                      value === watch("newPassword") || "PASSWORD_NOT_MATCH",
                  }}
                  errors={errors}
                  watch={watch}
                  maxLength={50}
                />
              </div>

              <div className="flex justify-end space-x-3 p-3">
                <button
                  className={styles.cancelButton}
                  type="button"
                  onClick={handleCancelButton}
                >
                  {t("CLOSE")}
                </button>
                <button className={styles.submitButton} type="submit">
                  {t("UPDATE")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
