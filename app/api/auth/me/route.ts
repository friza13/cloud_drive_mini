import { NextResponse } from "next/server"
import { getUser } from "@/lib/auth"

export async function GET() {
  try {
    const user = await getUser()

    if (user) {
      return NextResponse.json({ user })
    } else {
      return NextResponse.json({ user: null }, { status: 401 })
    }
  } catch (error) {
    return NextResponse.json({ user: null }, { status: 401 })
  }
}
