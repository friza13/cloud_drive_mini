import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

// Simple in-memory database for demo purposes
// In production, use a real database like PostgreSQL, MongoDB, etc.

interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

interface FileRecord {
  id: string
  name: string
  type: "file" | "folder"
  size?: number
  userId: string
  folder: string
  path: string
  createdAt: string
}

export const db = {
  users: [] as User[],
  files: [] as FileRecord[],
}

// Initialize with demo data
if (db.users.length === 0) {
  // Demo user (password: "demo123")
  db.users.push({
    id: "1",
    name: "Demo User",
    email: "demo@example.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qm",
    createdAt: new Date().toISOString(),
  })

  // Demo files
  db.files.push(
    {
      id: "1",
      name: "Documents",
      type: "folder",
      userId: "1",
      folder: "",
      path: "Documents",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Images",
      type: "folder",
      userId: "1",
      folder: "",
      path: "Images",
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      name: "welcome.txt",
      type: "file",
      size: 1024,
      userId: "1",
      folder: "",
      path: "welcome.txt",
      createdAt: new Date().toISOString(),
    },
  )
}
