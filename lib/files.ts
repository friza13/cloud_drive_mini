import { prisma } from "./db"

export async function getFiles(userId: string, folder = "") {
  try {
    const files = await prisma.file.findMany({
      where: {
        userId,
        folder,
      },
      orderBy: [
        { type: "asc" }, // Folders first
        { name: "asc" }, // Then alphabetical
      ],
    })

    return files.map((file) => ({
      id: file.id,
      name: file.name,
      type: file.type.toLowerCase() as "file" | "folder",
      size: file.size ?? undefined,
      createdAt: file.createdAt.toISOString(),
      path: file.path,
    }))
  } catch (error) {
    console.error("Error fetching files:", error)
    return []
  }
}

export async function getFileById(fileId: string, userId: string) {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        userId,
      },
    })

    if (!file) return null

    return {
      id: file.id,
      name: file.name,
      type: file.type.toLowerCase() as "file" | "folder",
      size: file.size,
      createdAt: file.createdAt.toISOString(),
      path: file.path,
    }
  } catch (error) {
    console.error("Error fetching file:", error)
    return null
  }
}
