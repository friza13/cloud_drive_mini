"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Upload, FolderPlus, Download, Trash2, File, Folder, Home, ChevronRight } from "lucide-react"
import { uploadFile, createFolder, deleteFile } from "@/lib/file-actions"
import { useRouter } from "next/navigation"

interface FileItem {
  id: string
  name: string
  type: "file" | "folder"
  size?: number
  createdAt: string
  path: string
}

interface FileManagerProps {
  files: FileItem[]
  currentFolder: string
  userId: string
}

export function FileManager({ files, currentFolder, userId }: FileManagerProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [showNewFolder, setShowNewFolder] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const breadcrumbs = currentFolder ? currentFolder.split("/").filter(Boolean) : []

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", currentFolder)

      const result = await uploadFile(formData)
      if (result.success) {
        toast({
          title: "Success",
          description: "File uploaded successfully!",
        })
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || "Upload failed",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return

    try {
      const result = await createFolder(newFolderName, currentFolder)
      if (result.success) {
        toast({
          title: "Success",
          description: "Folder created successfully!",
        })
        setNewFolderName("")
        setShowNewFolder(false)
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create folder",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create folder",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (fileId: string, fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) return

    try {
      const result = await deleteFile(fileId)
      if (result.success) {
        toast({
          title: "Success",
          description: "Item deleted successfully!",
        })
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete item",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete item",
        variant: "destructive",
      })
    }
  }

  const navigateToFolder = (folderPath: string) => {
    router.push(`/dashboard?folder=${encodeURIComponent(folderPath)}`)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/download`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = fileName // Set nama file yang benar
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast({
          title: "Success",
          description: "File downloaded successfully!",
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to download file",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download file",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <button onClick={() => router.push("/dashboard")} className="flex items-center hover:text-gray-900">
          <Home className="h-4 w-4 mr-1" />
          Home
        </button>
        {breadcrumbs.map((folder, index) => {
          const path = breadcrumbs.slice(0, index + 1).join("/")
          return (
            <div key={index} className="flex items-center">
              <ChevronRight className="h-4 w-4 mx-1" />
              <button onClick={() => navigateToFolder(path)} className="hover:text-gray-900">
                {folder}
              </button>
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-4">
        <div>
          <input type="file" id="file-upload" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
          <Button asChild disabled={isUploading}>
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="h-4 w-4 mr-2" />
              {isUploading ? "Uploading..." : "Upload File"}
            </label>
          </Button>
        </div>

        <Button variant="outline" onClick={() => setShowNewFolder(!showNewFolder)}>
          <FolderPlus className="h-4 w-4 mr-2" />
          New Folder
        </Button>
      </div>

      {/* New Folder Input */}
      {showNewFolder && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <Input
                placeholder="Folder name"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleCreateFolder()}
              />
              <Button onClick={handleCreateFolder}>Create</Button>
              <Button variant="outline" onClick={() => setShowNewFolder(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Files Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {files.map((file) => (
          <Card key={file.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between space-x-2">
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  {file.type === "folder" ? (
                    <Folder className="h-5 w-5 flex-shrink-0 text-blue-500" />
                  ) : (
                    <File className="h-5 w-5 flex-shrink-0 text-gray-500" />
                  )}
                  <CardTitle className="text-sm truncate">{file.name}</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(file.id, file.name)}
                  className="text-red-500 hover:text-red-700 flex-shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {file.size && (
                    <Badge variant="secondary" className="text-xs">
                      {formatFileSize(file.size)}
                    </Badge>
                  )}
                  <p className="text-xs text-gray-500">{new Date(file.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  {file.type === "folder" ? (
                    <Button size="sm" onClick={() => navigateToFolder(file.path)} className="w-full">
                      Open
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => handleDownload(file.id, file.name)} className="w-full">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {files.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No files yet</h3>
            <p className="text-gray-500">Upload your first file or create a folder to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
