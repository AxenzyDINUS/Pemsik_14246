import { Link } from "react-router-dom";
import Button from "@/Pages/Admin/Components/Button";

const MahasiswaTable = ({ mahasiswa = [], openEditModal, onDelete, canUpdate, canDelete }) => {
  return (
    <table className="w-full text-sm text-gray-700">
      <thead className="bg-blue-600 text-white">
        <tr>
          <th className="py-2 px-4 text-left">NIM</th>
          <th className="py-2 px-4 text-left">Nama</th>
          <th className="py-2 px-4 text-center">Status</th>
          <th className="py-2 px-4 text-center">Aksi</th>
        </tr>
      </thead>
      <tbody>
        {mahasiswa.length === 0 ? (
          <tr>
            <td colSpan={4} className="py-4 text-center text-gray-500">Belum ada data mahasiswa.</td>
          </tr>
        ) : (
          mahasiswa.map((m) => (
            <tr key={m.id} className="even:bg-gray-100 odd:bg-white">
              <td className="py-2 px-4">{m.nim}</td>
              <td className="py-2 px-4">{m.nama}</td>
              <td className="py-2 px-4 text-center">
                <span className={`px-2 py-1 rounded text-xs font-medium ${m.status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {m.status ? "Aktif" : "Tidak Aktif"}
                </span>
              </td>
              <td className="py-2 px-4 text-center space-x-2">
                <Link to={`/admin/mahasiswa/${m.id}`} className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded">Detail</Link>
                {canUpdate && <Button size="sm" variant="warning" onClick={() => openEditModal(m)}>Edit</Button>}
                {canDelete && <Button size="sm" variant="danger" onClick={() => onDelete(m.id)}>Hapus</Button>}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default MahasiswaTable;
