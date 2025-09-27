"use server"

import { getUser } from "./auth"
import { prisma } from "./db"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { FileType } from "@prisma/client"

export async function uploadFile(formData: FormData) {
  try {
    const user = await getUser()
    if (!user) {
      return { success: false, error: "Unauthorized" }
    }

    const file = formData.get("file") as File
    const folder = (formData.get("folder") as string) || ""

    if (!file) {
      return { success: false, error: "No file provided" }
    }

    // Check if file already exists
    const filePath = folder ? `${folder}/${file.name}` : file.name
    const existingFile = await prisma.file.findFirst({
      where: {
        userId: user.id,
        path: filePath,
        type: FileType.FILE,
      },
    })

    if (existingFile) {
      return { success: false, error: "File already exists" }
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), "uploads", user.id)
    await mkdir(uploadsDir, { recursive: true })

    // Save file to filesystem
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const physicalFilePath = join(uploadsDir, file.name)
    await writeFile(physicalFilePath, buffer)

    // Save file metadata to database
    await prisma.file.create({
      data: {
        name: file.name,
        type: FileType.FILE,
        size: file.size,
        userId: user.id,
        folder,
        path: filePath,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Upload error:", error)
    return { success: false, error: "Upload failed" }
  }
}

export async function createFolder(name: string, parentFolder = "") {
  try {
    const user = await getUser()
    if (!user) {
      return { success: false, error: "Unauthorized" }
    }

    // Check if folder already exists
    const folderPath = parentFolder ? `${parentFolder}/${name}` : name
    const existingFolder = await prisma.file.findFirst({
      where: {
        userId: user.id,
        path: folderPath,
        type: FileType.FOLDER,
      },
    })

    if (existingFolder) {
      return { success: false, error: "Folder already exists" }
    }

    // Create folder record in database
    await prisma.file.create({
      data: {
        name,
        type: FileType.FOLDER,
        userId: user.id,
        folder: parentFolder,
        path: folderPath,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Create folder error:", error)
    return { success: false, error: "Failed to create folder" }
  }
}

export async function deleteFile(fileId: string) {
  try {
    const user = await getUser()
    if (!user) {
      return { success: false, error: "Unauthorized" }
    }

    // Find the file
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        userId: user.id,
      },
    })

    if (!file) {
      return { success: false, error: "File not found" }
    }

    // If it's a folder, delete all files inside it
    if (file.type === FileType.FOLDER) {
      await prisma.file.deleteMany({
        where: {
          userId: user.id,
          folder: {
            startsWith: file.path,
          },
        },
      })
    }

    // Delete the file/folder record
    await prisma.file.delete({
      where: {
        id: fileId,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Delete error:", error)
    return { success: false, error: "Failed to delete file" }
  }
}

export async function renameFile(fileId: string, newName: string) {
  try {
    const user = await getUser()
    if (!user) {
      return { success: false, error: "Unauthorized" }
    }

    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        userId: user.id,
      },
    })

    if (!file) {
      return { success: false, error: "File not found" }
    }

    // Update the file name and path
    const newPath = file.folder ? `${file.folder}/${newName}` : newName

    await prisma.file.update({
      where: {
        id: fileId,
      },
      data: {
        name: newName,
        path: newPath,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Rename error:", error)
    return { success: false, error: "Failed to rename file" }
  }
}
