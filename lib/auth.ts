import { cookies } from "next/headers"
import { prisma } from "./db"

interface User {
  id: string
  email: string
  name: string
}

export async function getUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies()
    const userCookie = cookieStore.get("user-session")?.value

    if (!userCookie) {
      return null
    }

    // Simple base64 decode for demo purposes
    const userData = JSON.parse(atob(userCookie))

    // Check if session is expired
    if (userData.exp && userData.exp < Date.now()) {
      return null
    }

    // Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: userData.id },
      select: { id: true, email: true, name: true },
    })

    return user
  } catch (error) {
    return null
  }
}

export function generateUserSession(user: User): string {
  return btoa(
    JSON.stringify({
      id: user.id,
      email: user.email,
      name: user.name,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    }),
  )
}
