import { useState, useEffect } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Button from "@/Pages/Admin/Components/Button";
import Modal from "@/Pages/Admin/Components/Modal";
import Form from "@/Pages/Admin/Components/Form";
import Label from "@/Pages/Admin/Components/Label";
import Input from "@/Pages/Admin/Components/Input";
import Pagination from "@/Pages/Admin/Components/Pagination";
import { useMataKuliah, useStoreMataKuliah, useUpdateMataKuliah, useDeleteMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";

const MataKuliah = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");
  const { data: result = { data: [], total: 0 }, isLoading } = useMataKuliah({ q: search, _page: page, _limit: limit });
  const mataKuliah = result.data;
  const totalPages = Math.max(1, Math.ceil(result.total / limit));

  const { mutate: store } = useStoreMataKuliah();
  const { mutate: update } = useUpdateMataKuliah();
  const { mutate: remove } = useDeleteMataKuliah();

  const [selected, setSelected] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });

  useEffect(() => {
    if (selected) setForm({ kode: selected.kode, nama: selected.nama, sks: selected.sks });
    else setForm({ kode: "", nama: "", sks: "" });
  }, [selected, isModalOpen]);

  const isEdit = Boolean(selected);
  const openAdd = () => { setSelected(null); setIsModalOpen(true); };
  const openEdit = (mk) => { setSelected(mk); setIsModalOpen(true); };
  const close = () => setIsModalOpen(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.kode || !form.nama || !form.sks) { toastError("Semua field wajib diisi!"); return; }
    const payload = { ...form, sks: Number(form.sks) };
    if (selected) { confirmUpdate(() => { update({ id: selected.id, data: { ...selected, ...payload } }); close(); }); }
    else { store(payload); close(); }
  };
  const handleDelete = (id) => confirmDelete(() => remove(id));

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Daftar Mata Kuliah</h2>
          <Button onClick={openAdd}>+ Tambah Mata Kuliah</Button>
        </div>
        <input type="text" placeholder="Cari kode / nama..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border px-3 py-2 rounded w-full sm:w-72 text-sm mb-4" />
        {isLoading ? <p className="text-center text-gray-500 py-4">Memuat data...</p> : (
        <table className="w-full text-sm text-gray-700">
          <thead className="bg-blue-600 text-white">
            <tr><th className="py-2 px-4 text-left">Kode</th><th className="py-2 px-4 text-left">Nama</th><th className="py-2 px-4 text-center">SKS</th><th className="py-2 px-4 text-center">Aksi</th></tr>
          </thead>
          <tbody>
            {mataKuliah.length === 0 ? <tr><td colSpan={4} className="py-4 text-center text-gray-500">Tidak ada data.</td></tr> :
            mataKuliah.map((mk) => (
              <tr key={mk.id} className="even:bg-gray-100 odd:bg-white">
                <td className="py-2 px-4">{mk.kode}</td>
                <td className="py-2 px-4">{mk.nama}</td>
                <td className="py-2 px-4 text-center">{mk.sks}</td>
                <td className="py-2 px-4 text-center space-x-2">
                  <Button size="sm" variant="warning" onClick={() => openEdit(mk)}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(mk.id)}>Hapus</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
        <Pagination page={page} totalPages={totalPages} limit={limit} onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }} />
      </Card>
      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={close} title={isEdit ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}>
          <Form onSubmit={handleSubmit}>
            <div><Label htmlFor="kode">Kode</Label><Input type="text" id="kode" name="kode" value={form.kode} onChange={handleChange} placeholder="Masukkan kode" required /></div>
            <div><Label htmlFor="nama">Nama</Label><Input type="text" id="nama" name="nama" value={form.nama} onChange={handleChange} placeholder="Masukkan nama" required /></div>
            <div><Label htmlFor="sks">SKS</Label><Input type="number" id="sks" name="sks" value={form.sks} onChange={handleChange} placeholder="Masukkan SKS" required /></div>
            <div className="flex justify-end space-x-2"><Button type="button" variant="secondary" onClick={close}>Batal</Button><Button type="submit">Simpan</Button></div>
          </Form>
        </Modal>
      )}
    </>
  );
};
export default MataKuliah;
