import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axiosClient.js";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Spinner from "../ui/Spinner.jsx";

function ResetPasswordModal({ userId, onClose }) {
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const mutation = useMutation({
    mutationFn: () => api.put(`/admin/users/${userId}/password`, { password }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onClose();
    },
  });

  return (
    <Modal open={true} onClose={onClose} title="Reset Password">
      <div className="space-y-4">
        <Input
          label="New Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter new password"
        />
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            disabled={!password}
          >
            Reset
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function UserList({ users = [], isLoading }) {
  const queryClient = useQueryClient();
  const [resetUserId, setResetUserId] = useState(null);

  const deactivateMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  if (isLoading) return <Spinner size={28} className="py-12" />;

  if (!users.length) {
    return (
      <div className="text-center py-12 text-text-secondary text-sm">No users found</div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 text-text-secondary font-medium">Username</th>
              <th className="text-left py-3 px-2 text-text-secondary font-medium">Role</th>
              <th className="text-left py-3 px-2 text-text-secondary font-medium">Status</th>
              <th className="text-right py-3 px-2 text-text-secondary font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                <td className="py-3 px-2 font-medium text-text-primary">{user.username}</td>
                <td className="py-3 px-2">
                  <Badge type="role" value={user.role} />
                </td>
                <td className="py-3 px-2">
                  <span className={`text-xs font-medium ${user.active ? "text-green-600" : "text-red-500"}`}>
                    {user.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="py-3 px-2 text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setResetUserId(user.id)}
                    >
                      Reset Password
                    </Button>
                    {user.active && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          if (window.confirm(`Deactivate ${user.username}?`)) {
                            deactivateMutation.mutate(user.id);
                          }
                        }}
                      >
                        Deactivate
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {resetUserId && (
        <ResetPasswordModal userId={resetUserId} onClose={() => setResetUserId(null)} />
      )}
    </>
  );
}
