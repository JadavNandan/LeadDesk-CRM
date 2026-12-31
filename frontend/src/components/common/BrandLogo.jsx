import { Box } from "@mui/material";
import { useId } from "react";

const BrandLogo = ({ size = 36, sx }) => {
  const gradientId = useId();

  return (
    <Box
      component="svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      sx={{ width: size, height: size, flexShrink: 0, display: "block", ...sx }}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2A5890" />
          <stop offset="100%" stopColor="#173459" />
        </linearGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7"
        fill={`url(#${gradientId})`}
        stroke="#8AB4E8"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path
        d="M9.5 7.5H11.5C12.3284 7.5 13 8.17157 13 9V19.5H22.5C23.3284 19.5 24 20.1716 24 21V23C24 23.8284 23.3284 24.5 22.5 24.5H9.5C8.67157 24.5 8 23.8284 8 23V9C8 8.17157 8.67157 7.5 9.5 7.5Z"
        fill="#FFFFFF"
      />
      <rect x="16" y="7.5" width="8" height="8" rx="2" fill="#8AB4E8" />
    </Box>
  );
};

export default BrandLogo;
