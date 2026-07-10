import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Button from "@/Pages/Admin/Components/Button";
import Modal from "@/Pages/Admin/Components/Modal";
import Label from "@/Pages/Admin/Components/Label";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useUser, useUpdateUser, useDeleteUser } from "@/Utils/Hooks/useUser";
import { ROLES, ALL_PERMISSIONS } from "@/Data/Permissions";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const User = () => {
  const { user: currentUser } = useAuthStateContext();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");
  const { data: result = { data: [], total: 0 }, isLoading } = useUser({ q: search, _page: page, _limit: limit });
  const users = result.data;
  const totalPages = Math.max(1, Math.ceil(result.total / limit));

  const { mutate: update } = useUpdateUser();
  const { mutate: remove } = useDeleteUser();

  const [selected, setSelected] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [role, setRole] = useState("");
  const [permission, setPermission] = useState([]);

  const openEdit = (u) => {
    setSelected(u);
    setRole(u.role || "");
    setPermission(u.permission || []);
    setIsModalOpen(true);
  };
  const close = () => setIsModalOpen(false);
  const togglePermission = (p) =>
    setPermission((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const handleSave = () => {
    if (!role) { toastError("Role wajib dipilih!"); return; }
    confirmUpdate(() => {
      update({ id: selected.id, data: { ...selected, role, permission } });
      close();
    });
  };
  const handleDelete = (id) => confirmDelete(() => remove(id));

  return (
    <>
      <Card>
        <h2 className="text-lg font-semibold mb-1">Manajemen User</h2>
        <p className="text-sm text-gray-500 mb-4">Ubah role dan permission (hak akses) tiap user.</p>
        <input type="text" placeholder="Cari nama / email..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border px-3 py-2 rounded w-full sm:w-72 text-sm mb-4" />
        {isLoading ? <p className="text-center text-gray-500 py-4">Memuat data...</p> : (
        <table className="w-full text-sm text-gray-700">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="py-2 px-4 text-left">Nama</th>
              <th className="py-2 px-4 text-left">Email</th>
              <th className="py-2 px-4 text-center">Role</th>
              <th className="py-2 px-4 text-center">Jumlah Izin</th>
              <th className="py-2 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? <tr><td colSpan={5} className="py-4 text-center text-gray-500">Tidak ada data.</td></tr> :
            users.map((u) => (
              <tr key={u.id} className="even:bg-gray-100 odd:bg-white">
                <td className="py-2 px-4">{u.name}</td>
                <td className="py-2 px-4">{u.email}</td>
                <td className="py-2 px-4 text-center"><span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">{u.role || "-"}</span></td>
                <td className="py-2 px-4 text-center">{(u.permission || []).length}</td>
                <td className="py-2 px-4 text-center space-x-2">
                  <Button size="sm" variant="warning" onClick={() => openEdit(u)}>Ubah Akses</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(u.id)}
                    disabled={u.id === currentUser?.id}
                    className={u.id === currentUser?.id ? "opacity-50 cursor-not-allowed" : ""}>Hapus</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
        <Pagination page={page} totalPages={totalPages} limit={limit} onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }} />
      </Card>

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={close} title={`Ubah Akses: ${selected?.name}`}>
          <div className="space-y-4">
            <div>
              <Label htmlFor="role">Role</Label>
              <select id="role" value={role} onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2 mt-1 border rounded-lg focus:outline-none focus:ring focus:ring-blue-300">
                <option value="">-- pilih role --</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <Label>Permission</Label>
              <div className="grid grid-cols-2 gap-2 mt-1 max-h-56 overflow-y-auto border rounded-lg p-3">
                {ALL_PERMISSIONS.map((p) => (
                  <label key={p} className="flex items-center text-sm">
                    <input type="checkbox" checked={permission.includes(p)} onChange={() => togglePermission(p)} className="mr-2" />
                    {p}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="secondary" onClick={close}>Batal</Button>
              <Button onClick={handleSave}>Simpan</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default User;
