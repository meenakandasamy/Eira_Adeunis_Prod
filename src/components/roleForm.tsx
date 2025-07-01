// src/components/RoleForm.tsx
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { useNavigate } from '@tanstack/react-router'
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Save, X } from "lucide-react"
import { useState } from "react"

type Permission = {
  screen: string
  create: boolean
  edit: boolean
}

type Props = {
  onSubmit: () => void
  onCancel?: () => void
  title: string
  loading?: boolean
  isEdit?: boolean
}

export default function RoleForm({
  onSubmit,
  onCancel,
  title,
  loading = false,
  isEdit = false,
}: Props) {
  const [roleName, setRoleName] = useState("")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState("active")
const navigate = useNavigate()

  const [permissions, setPermissions] = useState<Permission[]>([
    { screen: "View Ticket", create: false, edit: false },
    { screen: "Equipment History", create: false, edit: false },
    { screen: "User Management", create: false, edit: false },
  ])

  const togglePermission = (index: number, type: "create" | "edit") => {
    setPermissions((prev) =>
      prev.map((perm, i) =>
        i === index ? { ...perm, [type]: !perm[type] } : perm
      )
    )
  }
const handleCancel = () => {
  // Navigate back to the main user role listing page
  navigate({ to: "/user/userRole" })
}
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">
          {isEdit ? `Edit ${title}` : `Add New ${title}`}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            <X className="w-4 h-4 mr-2" /> Cancel
          </Button>
          <Button onClick={onSubmit} disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Role Form */}
      <div className="bg-muted/50 rounded-md p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Role Name*</Label>
          <Input
            placeholder="Role Name"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
          />
        </div>
        <div>
          <Label>Description*</Label>
          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <Label>User Status*</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Active" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Permissions */}
      <div>
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          👥 Screens and Permission
        </h3>
        <div className="rounded-md border bg-white">
          <div className="grid grid-cols-5 font-semibold px-4 py-2 border-b text-sm bg-muted">
            <div className="col-span-3">Screen Name</div>
            <div>Create</div>
            <div>Edit</div>
          </div>
          {permissions.map((perm, index) => (
            <div
              key={perm.screen}
              className="grid grid-cols-5 px-4 py-3 border-b items-center text-sm"
            >
              <div className="col-span-3">{perm.screen}</div>
              <div>
                <Checkbox
                  checked={perm.create}
                  onCheckedChange={() => togglePermission(index, "create")}
                />
              </div>
              <div>
                <Checkbox
                  checked={perm.edit}
                  onCheckedChange={() => togglePermission(index, "edit")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
