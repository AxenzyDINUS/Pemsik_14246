import { useState, useEffect } from "react";
import Modal from "@/Pages/Admin/Components/Modal";
import Form from "@/Pages/Admin/Components/Form";
import Label from "@/Pages/Admin/Components/Label";
import Input from "@/Pages/Admin/Components/Input";
import Button from "@/Pages/Admin/Components/Button";
import { toastError } from "@/Utils/Helpers/ToastHelpers";

const MahasiswaModal = ({ isModalOpen, onClose, onSubmit, selectedMahasiswa }) => {
  const [form, setForm] = useState({ nim: "", nama: "", status: true });

  // Sinkronkan form dari data terpilih (edit) atau kosong (tambah)
  useEffect(() => {
    if (selectedMahasiswa) {
      setForm({
        nim: selectedMahasiswa.nim,
        nama: selectedMahasiswa.nama,
        status: selectedMahasiswa.status,
      });
    } else {
      setForm({ nim: "", nama: "", status: true });
    }
  }, [selectedMahasiswa, isModalOpen]);

  const isEdit = Boolean(selectedMahasiswa);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "status" ? value === "true" : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validasi: data terisi
    if (!form.nim || !form.nama) {
      toastError("NIM dan Nama wajib diisi!");
      return;
    }
    onSubmit(form); // parent yang memproses (konfirmasi/simpan/tutup modal)
  };

  if (!isModalOpen) return null;

  return (
    <Modal isOpen={isModalOpen} onClose={onClose} title={isEdit ? "Edit Mahasiswa" : "Tambah Mahasiswa"}>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="nim">NIM</Label>
          <Input
            type="text"
            id="nim"
            name="nim"
            value={form.nim}
            onChange={handleChange}
            readOnly={isEdit}
            placeholder="Masukkan NIM"
            required
            className={isEdit ? "bg-gray-100 cursor-not-allowed" : ""}
          />
        </div>
        <div>
          <Label htmlFor="nama">Nama</Label>
          <Input
            type="text"
            id="nama"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            placeholder="Masukkan Nama"
            required
          />
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            value={String(form.status)}
            onChange={handleChange}
            className="w-full px-4 py-2 mt-1 border rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
          >
            <option value="true">Aktif</option>
            <option value="false">Tidak Aktif</option>
          </select>
        </div>
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onClose}>Batal</Button>
          <Button type="submit">Simpan</Button>
        </div>
      </Form>
    </Modal>
  );
};

export default MahasiswaModal;
