import { useState } from "react";
import { Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axiosClient.js";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import UserList from "../components/admin/UserList.jsx";
import CreateUserForm from "../components/admin/CreateUserForm.jsx";

export default function AdminPage() {
  const [createOpen, setCreateOpen] = useState(false);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.get("/admin/users").then(r => r.data),
  });

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-heading font-semibold text-text-primary">User Management</h3>
            <p className="text-xs text-text-secondary mt-0.5">Create and manage user accounts</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
            <Plus size={16} />
            Create User
          </Button>
        </div>
        <UserList users={users} isLoading={isLoading} />
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create User">
        <CreateUserForm
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>
    </div>
  );
}
