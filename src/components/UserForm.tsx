import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

type Props = {
  form: any
  setForm: (form: any) => void
  onCancel: () => void
  onSubmit: () => void
}

export default function UserForm({ form, setForm, onCancel, onSubmit }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  return (
    <div className="bg-white p-6 rounded shadow space-y-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold">System Configuration Form</h2>

      {/* User Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2">User Details</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input name="name" value={form.name} onChange={handleChange} placeholder="Name" />
          <Input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
          <Input name="city" value={form.city} onChange={handleChange} placeholder="City" />
          <Input name="mobile" value={form.mobile} onChange={handleChange} placeholder="Mobile" />
          <Input name="designation" value={form.designation} onChange={handleChange} placeholder="Designation" />
          <Input name="userType" value={form.userType} onChange={handleChange} placeholder="User Type" />
        </div>
      </div>

      {/* Other Entities Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Configuration Details</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input name="customer" value={form.customer} onChange={handleChange} placeholder="Customer" />
          <Input name="site" value={form.site} onChange={handleChange} placeholder="Site" />
          <Input name="equipment" value={form.equipment} onChange={handleChange} placeholder="Equipment" />
          <Input name="equipmentType" value={form.equipmentType} onChange={handleChange} placeholder="Equipment Type" />
          <Input name="equipmentConfig" value={form.equipmentConfig} onChange={handleChange} placeholder="Equipment Config" />
          <Input name="manufacturer" value={form.manufacturer} onChange={handleChange} placeholder="Manufacturer" />
        </div>
      </div>

      {/* Status Section */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Status & Alerts</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input name="errorCode" value={form.errorCode} onChange={handleChange} placeholder="Error Code" />
          <Input name="status" value={form.status} onChange={handleChange} placeholder="Status" />
          <Input name="customAlert" value={form.customAlert} onChange={handleChange} placeholder="Custom Alert" />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSubmit}>Submit</Button>
      </div>
    </div>
  )
}
