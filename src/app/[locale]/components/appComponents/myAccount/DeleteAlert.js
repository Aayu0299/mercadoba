"use client";
import { useTranslations } from "next-intl";
import { icons } from "../../commonComponents/Icons";
import styles from "./MyAccount.module.css";

//-------function for feedback modal-------------
export default function DeleteAlertModal({
  deleteModal,
  setDeleteModal,
  currentItemId,
  handleDelete,
  text,
  buttonText,
}) {
  const t = useTranslations();

  if (!deleteModal) return null;

  const confirmDelete = () => {
    if (currentItemId) {
      handleDelete(currentItemId);
    } else {
      handleDelete();
    }
    setDeleteModal(false);
  };

  return (
    <div>
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50">
          <div className="bg-white w-full max-w-[420px] rounded-[15px] self-start mt-[30px] sm:mx-auto m-3">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="text-[clamp(20px,_3vw,_15px)] font-semibold text-black">
                {t("ALERT")}
              </h3>

              <icons.ImCross
                onClick={() => setDeleteModal(false)}
                className="text-lightBlack text-[11px] cursor-pointer"
              />
            </div>
            {/* Modal Content */}
            <div className="p-4 border-b">
              <p className="text-[1rem] font-normal leading-normal text-blackShade mb-4">
                {t("DELETE_TEXT")} {text}
              </p>
            </div>

            <div className="flex justify-end space-x-3 p-3">
              <button
                className={styles.cancelButton}
                type="button"
                onClick={() => setDeleteModal(false)}
              >
                {t("CANCEL")}
              </button>
              <button
                className={styles.submitButton}
                type="button"
                onClick={confirmDelete}
              >
                {buttonText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
