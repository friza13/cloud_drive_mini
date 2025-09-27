import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { DashboardHeader } from "@/components/dashboard-header"
import { FileManager } from "@/components/file-manager"
import { getFiles } from "@/lib/files"
import { headers } from 'next/headers'; // <-- TAMBAHKAN IMPORT INI

export const dynamic = 'force-dynamic'; 

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined }
}

export default async function DashboardPage({
  searchParams,
}: PageProps) {
  headers(); // <-- TAMBAHKAN PEMANGGILAN FUNGSI INI DI SINI

  const user = await getUser()

  if (!user) {
    redirect("/login")
  }

  const folderParam = searchParams?.folder;
  const folder = Array.isArray(folderParam) ? folderParam[0] : folderParam || "";

  const files = await getFiles(user.id, folder);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader user={user} />
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <FileManager files={files} currentFolder={folder} userId={user.id} />
      </main>
    </div>
  )
}