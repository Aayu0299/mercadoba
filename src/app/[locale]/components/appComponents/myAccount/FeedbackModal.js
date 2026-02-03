"use client";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { TextArea } from "../../commonComponents/InputField";
import { validationRules } from "@/app/utils/Validation";
import styles from "./MyAccount.module.css";
import Toster from "@/app/utils/Toaster";
import { leaveFeedback } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";

//-------function for feedback modal-------------
export default function FeedbackModal({ feedbackModal, setFeedbackModal }) {
  const t = useTranslations();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const { setLoading } = useLoader();

  const onSubmit = async (formdata) => {
    const postData = new FormData();
    postData.append("feedback", formdata ? formdata?.feedback : "");

    try {
      setLoading(true);
      const response = await leaveFeedback(postData);
      const msg = response?.message;
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        setFeedbackModal(false);
        reset();
        Toster(msg, "success");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleCancelButton = () => {
    setFeedbackModal(false);
    reset();
  };

  return (
    <div>
      {feedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[420px] rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            {/* Modal Header */}
            <div className="border-b">
              <h3 className="text-[clamp(20px,_3vw,_15px)] font-semibold text-black p-[15px]">
                {t("LEAVE_FEEDBACK")}
              </h3>
            </div>
            {/* Modal Content */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="p-4 border-b">
                <p className="text-[14px] text-slateGray max-w-[390px] mx-[auto] my-[0] leading-[26px] text-center mb-4">
                  {t("FEEDBACK_PARA")}
                </p>

                <div className="mb-5">
                  <div>
                    <TextArea
                      name="feedback"
                      type="textarea"
                      label=""
                      placeholder={t("WRITE_FEEDBACK")}
                      register={register}
                      validationRules={validationRules.feedback}
                      errors={errors}
                      rows={8}
                    />
                  </div>
                  {errors[name] && (
                    <span className="text-red-600 text-[12px]">
                      {t(errors[name].message)}
                    </span>
                  )}
                </div>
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
                  {t("SUBMIT")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
