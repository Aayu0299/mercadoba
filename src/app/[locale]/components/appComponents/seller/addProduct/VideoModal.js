"use client";

import React from "react";

export default function VideoModal({ showModal, setShowModal }) {
  const handleClose = () => {
    setShowModal(false);
  };

  const handleOutsideClick = (e) => {
    if (e.target.id === "outerDiv") {
      //   handleClose();
    }
  };

  return (
    <div>
      {showModal && (
        <div
          id="outerDiv"
          className="fixed inset-0 z-50 flex items-center justify-center bg-blackTrasparent bg-opacity-50"
          onClick={handleOutsideClick}
        >
          <div className="bg-white w-full max-w-[800px] rounded-[15px] m-4">
            <div className="p-5">
              <div
                style={{
                  position: "relative",
                  paddingBottom: "56.25%",
                  height: 0,
                }}
              >
                {/* Cancel Icon */}
                <div
                  className="absolute top-[-12px] right-[-8] z-50 cursor-pointer text-white bg-[#e8e8e8] rounded-full w-9 h-9"
                  onClick={handleClose}
                >
                  <span className="text-black top-[6px] right-[11px] absolute">
                    ✖
                  </span>
                </div>
                <iframe
                  src="https://www.youtube.com/embed/xGpHfFf18Ns"
                  allowFullScreen
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                  }}
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
