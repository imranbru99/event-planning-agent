import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#7f1d1d",
          color: "#f8e6e4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 36,
          fontFamily: "Georgia",
          borderRadius: 32,
        }}
      >
        H
      </div>
    ),
    { ...size },
  );
}
