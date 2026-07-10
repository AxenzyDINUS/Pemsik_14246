import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "@/Pages/Admin/Components/Card";
import { getMahasiswa } from "@/Utils/Apis/MahasiswaApi";
import { toastError } from "@/Utils/Helpers/ToastHelpers";

const MahasiswaDetail = () => {
  const { id } = useParams();
  const [mahasiswa, setMahasiswa] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await getMahasiswa(id);
        setMahasiswa(res.data);
      } catch (err) {
        toastError("Gagal mengambil data mahasiswa");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <Card><p className="text-center text-gray-500">Memuat data...</p></Card>;
  if (!mahasiswa)
    return (
      <Card>
        <p className="text-red-600 mb-4">Data mahasiswa tidak ditemukan.</p>
        <Link to="/admin/mahasiswa" className="text-blue-600 hover:underline text-sm">
          &larr; Kembali ke Daftar Mahasiswa
        </Link>
      </Card>
    );

  return (
    <Card>
      <h2 className="text-lg font-semibold mb-4">Detail Mahasiswa</h2>
      <table className="table-auto text-sm w-full mb-4">
        <tbody>
          <tr><td className="py-2 px-4 font-medium w-32">NIM</td><td className="py-2 px-4">{mahasiswa.nim}</td></tr>
          <tr><td className="py-2 px-4 font-medium">Nama</td><td className="py-2 px-4">{mahasiswa.nama}</td></tr>
          <tr><td className="py-2 px-4 font-medium">Status</td><td className="py-2 px-4">{mahasiswa.status ? "Aktif" : "Tidak Aktif"}</td></tr>
        </tbody>
      </table>
      <Link to="/admin/mahasiswa" className="inline-block bg-gray-600 hover:bg-gray-700 text-white text-sm px-4 py-2 rounded">
        &larr; Kembali
      </Link>
    </Card>
  );
};

export default MahasiswaDetail;
