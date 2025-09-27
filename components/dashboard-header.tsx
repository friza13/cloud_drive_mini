"use client"

import { Button } from "@/components/ui/button"
import { logoutUser } from "@/lib/auth-actions"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Cloud, LogOut } from "lucide-react"

interface UserType {
  id: string
  email: string
  name: string
}

interface DashboardHeaderProps {
  user: UserType
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter()
  const { toast } = useToast()

  const handleLogout = async () => {
    try {
      await logoutUser()
      toast({
        title: "Success",
        description: "Logged out successfully",
      })
      router.push("/login")
      router.refresh() // Tambahkan ini agar state langsung ter-refresh
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      })
    }
  }

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <Cloud className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Cloud Drive Mini</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <LogOut className="h-4 w-4" />
              <span>{user.name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="flex items-center space-x-2">
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
