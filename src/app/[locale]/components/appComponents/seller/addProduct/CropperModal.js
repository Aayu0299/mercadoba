import React, { useRef } from "react";
import { useTranslations } from "next-intl";
import { Cropper } from "react-cropper";
import "cropperjs/dist/cropper.css";

export default function CropperModal({
  showCropper,
  setShowCropper,
  handleCropDone,
}) {
  const t = useTranslations();
  const cropperRef = useRef(null);

  const handleCloseModal = () => {
    setShowCropper({ show: false });
  };

  const handleZoomIn = () => {
    const cropper = cropperRef.current.cropper;
    cropper.zoom(0.01);
  };

  const handleZoomOut = () => {
    const cropper = cropperRef.current.cropper;
    cropper.zoom(-0.01);
  };

  const handleCrop = () => {
    const cropper = cropperRef.current.cropper;

    // Get the original image dimensions
    const originalWidth = cropper.getImageData().naturalWidth;
    const originalHeight = cropper.getImageData().naturalHeight;

    // Get cropped canvas with original dimensions if not cropped
    const croppedCanvas = cropper.getCroppedCanvas({
      width: originalWidth,
      height: originalHeight,
    });

    croppedCanvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "cropped-image.png", {
          type: "image/png",
        });

        // Set the file in state
        handleCropDone(file);
      }
    }, "image/png");
  };

  return (
    <div>
      {showCropper.show && (
        <div
          id="backdrop"
          className="fixed inset-0 z-50 bg-blackTrasparent bg-opacity-50 overflow-y-auto p-2"
        >
          <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-[420px] mx-auto sm:mx-auto m-8 h-auto">
            <div className="text-[22px] font-bold text-grey text-center">
              {t("IMAGE_CROPPER")}
            </div>

            <div className="flex gap-2 mt-4 mb-2">
              <button
                onClick={handleZoomOut}
                className="bg-darkBlue text-white text-[14px] font-normal py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto"
              >
                {t("ZOOM_OUT")}
              </button>
              <button
                onClick={handleZoomIn}
                className="bg-darkBlue text-white text-[14px] font-normal py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto"
              >
                {t("ZOOM_IN")}
              </button>
            </div>

            <div>
              <Cropper
                src={showCropper.imageSrc}
                ref={cropperRef}
                aspectRatio={4 / 5}
                zoomOnWheel={false}
                minCropBoxWidth={118}
                minCropBoxHeight={146}
              />
            </div>

            <hr />
            <div className="flex justify-end mt-2">
              <button
                className="bg-dimGray text-white text-[15px] font-bold py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto mr-3"
                onClick={handleCloseModal}
                type="button"
              >
                {t("CLOSE")}
              </button>
              <button
                type="submit"
                className="bg-darkBlue text-white text-[15px] font-normal py-2 px-4 rounded-full transition-transform duration-500 transform hover:scale-x-95 w-auto"
                onClick={handleCrop}
              >
                {t("DONE")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
