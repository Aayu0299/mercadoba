export const managePlusSign = (no) => {
  // Remove any existing '+' signs
  const formattedNo = no?.startsWith("+") ? no?.slice(1) : no;

  // Add a '+' sign to the beginning
  return `+${formattedNo}`;
};
