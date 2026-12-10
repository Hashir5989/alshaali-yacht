import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { notifyEnquiry } from "@/lib/notifications";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const firstName =
    typeof body?.firstName === "string" ? body.firstName.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const message =
    typeof body?.message === "string" ? body.message.trim() : "";

  if (!firstName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return NextResponse.json(
      { error: "First name, valid email and message are required." },
      { status: 400 }
    );
  }

  const enquiry = await prisma.enquiry.create({
    data: {
      firstName,
      lastName:
        typeof body?.lastName === "string" ? body.lastName.trim() || null : null,
      email,
      phone:
        typeof body?.phone === "string" ? body.phone.trim() || null : null,
      location:
        typeof body?.location === "string" ? body.location.trim() || null : null,
      country:
        typeof body?.country === "string" ? body.country.trim() || null : null,
      message,
      mailingList: body?.mailingList === true,
      sourceUrl:
        typeof body?.sourceUrl === "string"
          ? body.sourceUrl.trim() || null
          : null,
    },
  });

  await notifyEnquiry(enquiry);

  return NextResponse.json(
    { ok: true, enquiryId: enquiry.id },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
