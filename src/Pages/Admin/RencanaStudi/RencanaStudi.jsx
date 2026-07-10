import { useState } from "react";
import Card from "@/Pages/Admin/Components/Card";
import Button from "@/Pages/Admin/Components/Button";
import Modal from "@/Pages/Admin/Components/Modal";
import Form from "@/Pages/Admin/Components/Form";
import Label from "@/Pages/Admin/Components/Label";
import Select from "@/Pages/Admin/Components/Select";
import { useKelas, useStoreKelas, useUpdateKelas, useDeleteKelas } from "@/Utils/Hooks/useKelas";
import { useMahasiswa } from "@/Utils/Hooks/useMahasiswa";
import { useDosen } from "@/Utils/Hooks/useDosen";
import { useMataKuliah } from "@/Utils/Hooks/useMataKuliah";
import { confirmDelete } from "@/Utils/Helpers/SwalHelpers";
import { toastError } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const RencanaStudi = () => {
  const { user } = useAuthStateContext();
  const can = (p) => user?.permission?.includes(p);

  // Ambil SEMUA data (query kosong = tanpa pagination)
  const { data: kelasRes = { data: [] } } = useKelas({});
  const { data: mhsRes = { data: [] } } = useMahasiswa({});
  const { data: dosenRes = { data: [] } } = useDosen({});
  const { data: mkRes = { data: [] } } = useMataKuliah({});
  const kelas = kelasRes.data;
  const mahasiswa = mhsRes.data;
  const dosen = dosenRes.data;
  const mataKuliah = mkRes.data;

  const { mutate: storeKelas } = useStoreKelas();
  const { mutate: updateKelas } = useUpdateKelas();
  const { mutate: deleteKelas } = useDeleteKelas();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ mata_kuliah_id: "", dosen_id: "" });
  const [addSelect, setAddSelect] = useState({});   // { [kelasId]: mhsId }
  const [dosenSelect, setDosenSelect] = useState({}); // { [kelasId]: dosenId }

  // Helper pencari & SKS
  const getMk = (id) => mataKuliah.find((m) => m.id === id);
  const getDosen = (id) => dosen.find((d) => d.id === id);
  const getMhs = (id) => mahasiswa.find((m) => m.id === id);
  const getMaxSks = (id) => getMhs(id)?.max_sks || 0;
  const getDosenMaxSks = (id) => getDosen(id)?.max_sks || 0;

  // 1 mata kuliah = 1 kelas -> hanya MK yang belum dipakai bisa dibuat kelas
  const mataKuliahSudahDipakai = kelas.map((k) => k.mata_kuliah_id);
  const mataKuliahBelumAdaKelas = mataKuliah.filter((m) => !mataKuliahSudahDipakai.includes(m.id));

  const getSksMahasiswa = (mhsId) =>
    kelas.filter((k) => k.mahasiswa_ids.includes(mhsId))
         .reduce((acc, k) => acc + (getMk(k.mata_kuliah_id)?.sks || 0), 0);
  const getSksDosen = (dsnId, kecualiKelasId = null) =>
    kelas.filter((k) => k.dosen_id === dsnId && k.id !== kecualiKelasId)
         .reduce((acc, k) => acc + (getMk(k.mata_kuliah_id)?.sks || 0), 0);

  const openAddModal = () => { setForm({ mata_kuliah_id: "", dosen_id: "" }); setIsModalOpen(true); };
  const closeModal = () => setIsModalOpen(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Tambah kelas (validasi SKS dosen)
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.mata_kuliah_id || !form.dosen_id) { toastError("Mata kuliah dan dosen wajib dipilih!"); return; }
    const mkId = Number(form.mata_kuliah_id);
    const dsnId = Number(form.dosen_id);
    const sks = getMk(mkId)?.sks || 0;
    if (getSksDosen(dsnId) + sks > getDosenMaxSks(dsnId)) {
      toastError(`SKS dosen melebihi batas maksimal (${getDosenMaxSks(dsnId)})`);
      return;
    }
    storeKelas({ mata_kuliah_id: mkId, dosen_id: dsnId, mahasiswa_ids: [] });
    closeModal();
  };

  // Tambah mahasiswa (validasi SKS mahasiswa + tidak dobel)
  const handleAddMahasiswa = (kelasItem) => {
    const mhsId = Number(addSelect[kelasItem.id]);
    if (!mhsId) { toastError("Pilih mahasiswa dulu!"); return; }
    if (kelasItem.mahasiswa_ids.includes(mhsId)) { toastError("Mahasiswa sudah terdaftar di kelas ini"); return; }
    const sks = getMk(kelasItem.mata_kuliah_id)?.sks || 0;
    const maxSks = getMaxSks(mhsId);
    if (getSksMahasiswa(mhsId) + sks > maxSks) {
      toastError(`SKS mahasiswa melebihi batas maksimal (${maxSks})`);
      return;
    }
    updateKelas({ id: kelasItem.id, data: { ...kelasItem, mahasiswa_ids: [...kelasItem.mahasiswa_ids, mhsId] } });
    setAddSelect((prev) => ({ ...prev, [kelasItem.id]: "" }));
  };

  const handleRemoveMahasiswa = (kelasItem, mhsId) => {
    updateKelas({ id: kelasItem.id, data: { ...kelasItem, mahasiswa_ids: kelasItem.mahasiswa_ids.filter((id) => id !== mhsId) } });
  };

  // Ganti dosen (validasi SKS dosen baru)
  const handleChangeDosen = (kelasItem) => {
    const dsnId = Number(dosenSelect[kelasItem.id]);
    if (!dsnId) { toastError("Pilih dosen dulu!"); return; }
    const sks = getMk(kelasItem.mata_kuliah_id)?.sks || 0;
    if (getSksDosen(dsnId, kelasItem.id) + sks > getDosenMaxSks(dsnId)) {
      toastError(`SKS dosen melebihi batas maksimal (${getDosenMaxSks(dsnId)})`);
      return;
    }
    updateKelas({ id: kelasItem.id, data: { ...kelasItem, dosen_id: dsnId } });
    setDosenSelect((prev) => ({ ...prev, [kelasItem.id]: "" }));
  };

  const handleDeleteKelas = (id) => confirmDelete(() => deleteKelas(id));

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg font-semibold">Rencana Studi</h2>
          {can("rencana-studi.create") && <Button onClick={openAddModal}>+ Tambah Kelas</Button>}
        </div>
        <p className="text-sm text-gray-500">Kelola kelas: pilih mata kuliah &amp; dosen, lalu tambahkan mahasiswa sesuai batas SKS.</p>
      </Card>

      <div className="space-y-4">
        {kelas.length === 0 ? (
          <Card><p className="text-center text-gray-500 py-4">Belum ada kelas. Klik "Tambah Kelas".</p></Card>
        ) : (
          kelas.map((kls) => {
            const mk = getMk(kls.mata_kuliah_id);
            const dsn = getDosen(kls.dosen_id);
            const anggota = kls.mahasiswa_ids.map((id) => getMhs(id)).filter(Boolean);
            return (
              <Card key={kls.id}>
                <div className="flex flex-wrap justify-between items-start gap-3 border-b pb-3 mb-3">
                  <div>
                    <h3 className="text-base font-semibold">
                      {mk ? `${mk.kode} - ${mk.nama}` : "-"}{" "}
                      <span className="text-sm font-normal text-gray-500">({mk?.sks || 0} SKS)</span>
                    </h3>
                    <p className="text-sm text-gray-600">Dosen: <strong>{dsn?.nama || "-"}</strong></p>
                  </div>
                  <div className="flex items-center gap-2">
                    {can("rencana-studi.update") && (
                      <>
                        <Select size="sm" className="w-44" value={dosenSelect[kls.id] || ""}
                          onChange={(e) => setDosenSelect({ ...dosenSelect, [kls.id]: e.target.value })}>
                          <option value="">-- Ganti Dosen --</option>
                          {dosen.map((d) => <option key={d.id} value={d.id}>{d.nama}</option>)}
                        </Select>
                        <Button size="sm" onClick={() => handleChangeDosen(kls)}>Simpan</Button>
                      </>
                    )}
                    {can("rencana-studi.delete") && anggota.length === 0 && (
                      <Button size="sm" variant="danger" onClick={() => handleDeleteKelas(kls.id)}>Hapus Kelas</Button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-gray-700">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="py-1 px-3 text-left">NIM</th>
                        <th className="py-1 px-3 text-left">Nama</th>
                        <th className="py-1 px-3 text-center">Maks SKS</th>
                        <th className="py-1 px-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {anggota.length === 0 ? (
                        <tr><td colSpan={4} className="py-2 px-3 text-center text-gray-400">Belum ada mahasiswa.</td></tr>
                      ) : anggota.map((m) => (
                        <tr key={m.id} className="border-b last:border-0">
                          <td className="py-1 px-3">{m.nim}</td>
                          <td className="py-1 px-3">{m.nama}</td>
                          <td className="py-1 px-3 text-center">{m.max_sks}</td>
                          <td className="py-1 px-3 text-center">
                            {can("rencana-studi.update") && (
                              <Button size="sm" variant="danger" onClick={() => handleRemoveMahasiswa(kls, m.id)}>Keluarkan</Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {can("rencana-studi.update") && (
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Select size="sm" className="w-72" value={addSelect[kls.id] || ""}
                      onChange={(e) => setAddSelect({ ...addSelect, [kls.id]: e.target.value })}>
                      <option value="">-- Pilih Mahasiswa --</option>
                      {mahasiswa.map((m) => (
                        <option key={m.id} value={m.id}>{m.nim} - {m.nama} (maks {m.max_sks} SKS)</option>
                      ))}
                    </Select>
                    <Button size="sm" onClick={() => handleAddMahasiswa(kls)}>+ Tambah Mahasiswa</Button>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      <Card>
        <h3 className="font-semibold mb-3">Rekap SKS Mahasiswa</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-gray-700">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="py-2 px-4 text-left">NIM</th>
                <th className="py-2 px-4 text-left">Nama</th>
                <th className="py-2 px-4 text-center">SKS Terambil</th>
                <th className="py-2 px-4 text-center">Maks SKS</th>
                <th className="py-2 px-4 text-center">Sisa</th>
              </tr>
            </thead>
            <tbody>
              {mahasiswa.map((m) => {
                const terambil = getSksMahasiswa(m.id);
                const sisa = m.max_sks - terambil;
                return (
                  <tr key={m.id} className="even:bg-gray-100 odd:bg-white">
                    <td className="py-2 px-4">{m.nim}</td>
                    <td className="py-2 px-4">{m.nama}</td>
                    <td className="py-2 px-4 text-center">{terambil}</td>
                    <td className="py-2 px-4 text-center">{m.max_sks}</td>
                    <td className={`py-2 px-4 text-center font-medium ${sisa <= 0 ? "text-red-600" : "text-green-600"}`}>{sisa}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title="Tambah Kelas">
          <Form onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="mata_kuliah_id">Mata Kuliah</Label>
              <Select id="mata_kuliah_id" name="mata_kuliah_id" value={form.mata_kuliah_id} onChange={handleChange}>
                <option value="">-- Pilih Mata Kuliah --</option>
                {mataKuliahBelumAdaKelas.map((mk) => (
                  <option key={mk.id} value={mk.id}>{mk.kode} - {mk.nama} ({mk.sks} SKS)</option>
                ))}
              </Select>
              {mataKuliahBelumAdaKelas.length === 0 && (
                <p className="text-xs text-gray-400 mt-1">Semua mata kuliah sudah memiliki kelas.</p>
              )}
            </div>
            <div>
              <Label htmlFor="dosen_id">Dosen Pengampu</Label>
              <Select id="dosen_id" name="dosen_id" value={form.dosen_id} onChange={handleChange}>
                <option value="">-- Pilih Dosen --</option>
                {dosen.map((d) => <option key={d.id} value={d.id}>{d.nama} (maks {d.max_sks} SKS)</option>)}
              </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="secondary" onClick={closeModal}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </Form>
        </Modal>
      )}
    </div>
  );
};

export default RencanaStudi;
