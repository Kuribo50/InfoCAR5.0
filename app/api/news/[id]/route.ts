import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const article = await prisma.news.findUnique({
      where: { id: params.id, published: true },
      include: { author: true },
    })
    if (!article) return NextResponse.json({ error: "No encontrado" }, { status: 404 })
    return NextResponse.json(article)
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener la noticia" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const updated = await prisma.news.update({
      where: { id: params.id },
      data: body,
    })
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar" }, { status: 500 })
  }
}


