import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    const updated = await prisma.news.update({
      where: { id: params.id },
      data: { views: { increment: 1 } },
    })
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Error al incrementar vistas" }, { status: 500 })
  }
}


