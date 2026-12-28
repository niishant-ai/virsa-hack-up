import { NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(
  request: Request,
  { params }: { params: { publicId: string } }
) {
  const publicId = decodeURIComponent(params.publicId).trim().toUpperCase();
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "svg" ? "svg" : "png";
  const download = searchParams.get("download") === "1";

  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const verificationUrl = `${baseUrl}/passport/${encodeURIComponent(publicId)}`;

  if (format === "svg") {
    const svg = await QRCode.toString(verificationUrl, {
      type: "svg",
      margin: 2,
      color: { dark: "#173F35", light: "#F8F6EF" },
      width: 360,
    });
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        ...(download
          ? { "Content-Disposition": `attachment; filename="VIRSA-${publicId}.svg"` }
          : {}),
      },
    });
  }

  const pngBuffer = await QRCode.toBuffer(verificationUrl, {
    type: "png",
    margin: 2,
    width: 480,
    color: { dark: "#173F35", light: "#F8F6EF" },
  });

  return new NextResponse(new Uint8Array(pngBuffer), {
    headers: {
      "Content-Type": "image/png",
      ...(download
        ? { "Content-Disposition": `attachment; filename="VIRSA-${publicId}.png"` }
        : {}),
    },
  });
}
