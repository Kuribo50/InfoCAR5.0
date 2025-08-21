import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const news = await prisma.news.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      include: { author: true },
      take: 50,
    })
    return NextResponse.json(news)
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener noticias" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const created = await prisma.news.create({
      data: {
        title: body.title,
        description: body.description,
        content: body.content,
        category: body.category,
        featured: body.featured ?? false,
        published: body.published ?? false,
        author: { connect: { id: body.author_id } },
        imageUrl: body.image_url ?? null,
        videoUrl: body.video_url ?? null,
      },
    })
    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Error al crear noticia" }, { status: 500 })
  }
}


