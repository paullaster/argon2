import { PrismaClient } from "@/app/generated/prisma";
import { NextRequest, NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function GET(
  _req: Request,
  context: { params: { email: string } }
) {
  const { email: encodedEmail } = await context.params;
  const email = decodeURIComponent(encodedEmail);

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    const setting = await prisma.userSetting.findUnique({
      where: { userEmail: email },
    });

    if (!setting) {
      return NextResponse.json(
        { error: "User setting not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(setting);
  } catch (error) {
    console.error("❌ GET settings error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve user settings" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: { email: string } }
) {
  const { email: encodedEmail } = await context.params;
  const email = decodeURIComponent(encodedEmail);

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { theme, sidebarState } = body;

    const updated = await prisma.userSetting.upsert({
      where: { userEmail: email },
      update: { theme, sidebar: sidebarState },
      create: {
        userEmail: email,
        theme,
        sidebar: sidebarState,
      },
    });

    return NextResponse.json({ message: "Settings saved", data: updated });
  } catch (error) {
    console.error("❌ PUT settings error:", error);
    return NextResponse.json(
      { error: "Failed to save user settings" },
      { status: 500 }
    );
  }
}
