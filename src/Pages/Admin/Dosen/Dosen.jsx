import { useState, useEffect } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Button from "@/Pages/Admin/Components/Button";
import Modal from "@/Pages/Admin/Components/Modal";
import Form from "@/Pages/Admin/Components/Form";
import Label from "@/Pages/Admin/Components/Label";
import Input from "@/Pages/Admin/Components/Input";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useDosen, useStoreDosen, useUpdateDosen, useDeleteDosen } from "@/Utils/Hooks/useDosen";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";

const Dosen = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");
  const { data: result = { data: [], total: 0 }, isLoading } = useDosen({ q: search, _page: page, _limit: limit });
  const dosen = result.data;
  const totalPages = Math.max(1, Math.ceil(result.total / limit));

  const { mutate: store } = useStoreDosen();
  const { mutate: update } = useUpdateDosen();
  const { mutate: remove } = useDeleteDosen();

  const [selected, setSelected] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ nidn: "", nama: "" });

  useEffect(() => {
    if (selected) setForm({ nidn: selected.nidn, nama: selected.nama });
    else setForm({ nidn: "", nama: "" });
  }, [selected, isModalOpen]);

  const isEdit = Boolean(selected);
  const openAdd = () => { setSelected(null); setIsModalOpen(true); };
  const openEdit = (d) => { setSelected(d); setIsModalOpen(true); };
  const close = () => setIsModalOpen(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nidn || !form.nama) { toastError("NIDN dan Nama wajib diisi!"); return; }
    if (selected) { confirmUpdate(() => { update({ id: selected.id, data: { ...selected, ...form } }); close(); }); }
    else { store(form); close(); }
  };
  const handleDelete = (id) => confirmDelete(() => remove(id));

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Daftar Dosen</h2>
          <Button onClick={openAdd}>+ Tambah Dosen</Button>
        </div>
        <input type="text" placeholder="Cari NIDN / nama..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border px-3 py-2 rounded w-full sm:w-72 text-sm mb-4" />
        {isLoading ? <p className="text-center text-gray-500 py-4">Memuat data...</p> : (
        <table className="w-full text-sm text-gray-700">
          <thead className="bg-blue-600 text-white">
            <tr><th className="py-2 px-4 text-left">NIDN</th><th className="py-2 px-4 text-left">Nama</th><th className="py-2 px-4 text-center">Aksi</th></tr>
          </thead>
          <tbody>
            {dosen.length === 0 ? <tr><td colSpan={3} className="py-4 text-center text-gray-500">Tidak ada data.</td></tr> :
            dosen.map((d) => (
              <tr key={d.id} className="even:bg-gray-100 odd:bg-white">
                <td className="py-2 px-4">{d.nidn}</td>
                <td className="py-2 px-4">{d.nama}</td>
                <td className="py-2 px-4 text-center space-x-2">
                  <Button size="sm" variant="warning" onClick={() => openEdit(d)}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(d.id)}>Hapus</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
        <Pagination page={page} totalPages={totalPages} limit={limit} onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }} />
      </Card>
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={close} title={isEdit ? "Edit Dosen" : "Tambah Dosen"}>
          <Form onSubmit={handleSubmit}>
            <div><Label htmlFor="nidn">NIDN</Label><Input type="text" id="nidn" name="nidn" value={form.nidn} onChange={handleChange} placeholder="Masukkan NIDN" required /></div>
            <div><Label htmlFor="nama">Nama</Label><Input type="text" id="nama" name="nama" value={form.nama} onChange={handleChange} placeholder="Masukkan Nama" required /></div>
            <div className="flex justify-end space-x-2"><Button type="button" variant="secondary" onClick={close}>Batal</Button><Button type="submit">Simpan</Button></div>
          </Form>
        </Modal>
      )}
    </>
  );
};
export default Dosen;
