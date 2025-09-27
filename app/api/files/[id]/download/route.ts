import { type NextRequest, NextResponse } from "next/server"
import { getUser } from "@/lib/auth"
import { getFileById } from "@/lib/files"
import { readFile } from "fs/promises"
import { join } from "path"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const fileId = params.id
    const file = await getFileById(fileId, user.id)

    if (!file || file.type !== "file") {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    // Read file from filesystem
    const filePath = join(process.cwd(), "uploads", user.id, file.name)
    const fileBuffer = await readFile(filePath)

    // Return file with appropriate headers
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Disposition": `attachment; filename="${file.name}"`,
        "Content-Type": "application/octet-stream",
      },
    })
  } catch (error) {
    console.error("Download error:", error)
    return NextResponse.json({ error: "Download failed" }, { status: 500 })
  }
}
