import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Button from "@/Pages/Admin/Components/Button";
import Pagination from "@/Pages/Admin/Components/Pagination";
import MahasiswaTable from "@/Pages/Admin/Mahasiswa/MahasiswaTable";
import MahasiswaModal from "@/Pages/Admin/Mahasiswa/MahasiswaModal";
import { useMahasiswa, useStoreMahasiswa, useUpdateMahasiswa, useDeleteMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { confirmDelete, confirmUpdate } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const Mahasiswa = () => {
  const { user } = useAuthStateContext();
  const can = (p) => user?.permission?.includes(p);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");

  const { data: result = { data: [], total: 0 }, isLoading } = useMahasiswa({
    q: search, _page: page, _limit: limit,
  });
  const mahasiswa = result.data;
  const totalPages = Math.max(1, Math.ceil(result.total / limit));

  const { mutate: store } = useStoreMahasiswa();
  const { mutate: update } = useUpdateMahasiswa();
  const { mutate: remove } = useDeleteMahasiswa();

  const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openAddModal = () => { setSelectedMahasiswa(null); setIsModalOpen(true); };
  const openEditModal = (mhs) => { setSelectedMahasiswa(mhs); setIsModalOpen(true); };
  const closeModal = () => setIsModalOpen(false);

  const handleSubmit = (form) => {
    if (selectedMahasiswa) {
      confirmUpdate(() => {
        update({ id: selectedMahasiswa.id, data: { ...selectedMahasiswa, ...form } });
        closeModal();
      });
    } else {
      if (mahasiswa.find((m) => m.nim === form.nim)) { toastError("NIM sudah terdaftar (di halaman ini)!"); return; }
      store(form);
      closeModal();
    }
  };
  const handleDelete = (id) => confirmDelete(() => remove(id));

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Daftar Mahasiswa</h2>
          {can("mahasiswa.create") && <Button onClick={openAddModal}>+ Tambah Mahasiswa</Button>}
        </div>

        <input
          type="text"
          placeholder="Cari nama / NIM..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border px-3 py-2 rounded w-full sm:w-72 text-sm mb-4"
        />

        {isLoading ? (
          <p className="text-center text-gray-500 py-4">Memuat data...</p>
        ) : (
          <MahasiswaTable
            mahasiswa={mahasiswa}
            openEditModal={openEditModal}
            onDelete={handleDelete}
            canUpdate={can("mahasiswa.update")}
            canDelete={can("mahasiswa.delete")}
          />
        )}

        <Pagination page={page} totalPages={totalPages} limit={limit}
          onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }} />
      </Card>

      <MahasiswaModal isModalOpen={isModalOpen} onClose={closeModal} onSubmit={handleSubmit} selectedMahasiswa={selectedMahasiswa} />
    </>
  );
};

export default Mahasiswa;
