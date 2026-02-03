import React, { useState } from "react";
import {
  MdKeyboardDoubleArrowLeft,
  MdOutlineKeyboardDoubleArrowRight,
} from "react-icons/md";

const WalletPagination = ({
  totalRecords,
  limit,
  offset,
  setOffset,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalRecords / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const newOffset = offset + limit;
      setOffset(newOffset);
      onPageChange(currentPage + 1, totalPages);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      const newOffset = offset - limit;
      setOffset(newOffset);
      onPageChange(currentPage - 1, totalPages);
    }
  };

  const handlePageClick = (page) => {
    const newOffset = (page - 1) * limit;
    setOffset(newOffset);
    onPageChange(page, totalPages);
  };

  return (
    <div className="flex justify-center items-center mt-4 space-x-4">
      {/* Previous Arrow */}
      <button
        className={`flex items-center ${
          currentPage === 1
            ? "text-gray-400 cursor-not-allowed"
            : "text-[#cacaca]"
        }`}
        onClick={handlePrevPage}
        disabled={currentPage === 1}
      >
        <MdKeyboardDoubleArrowLeft size={20} />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center space-x-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((page) => {
            return (
              page === 1 ||
              page === totalPages ||
              Math.abs(page - currentPage) <= 1
            );
          })
          .map((page, index, pages) => (
            <React.Fragment key={page}>
              {index > 0 && page - pages[index - 1] > 1 && (
                <span className="text-gray-500">...</span>
              )}
              <button
                className={`px-3 py-1 border rounded ${
                  page === currentPage
                    ? "bg-darkpink text-white"
                    : "text-[#cacaca]"
                }`}
                onClick={() => handlePageClick(page)}
              >
                {page}
              </button>
            </React.Fragment>
          ))}
      </div>

      {/* Next Arrow */}
      <button
        className={`flex items-center ${
          currentPage === totalPages
            ? "text-gray-400 cursor-not-allowed"
            : "text-[#cacaca]"
        }`}
        onClick={handleNextPage}
        disabled={currentPage === totalPages}
      >
        <MdOutlineKeyboardDoubleArrowRight size={20} />
      </button>
    </div>
  );
};

export default WalletPagination;
