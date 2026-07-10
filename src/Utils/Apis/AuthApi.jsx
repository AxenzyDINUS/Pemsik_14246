import axios from "@/Utils/AxiosInstance";

// Login: cari user berdasarkan email, lalu cek password (json-server tidak hashing)
export const login = async (email, password) => {
  const res = await axios.get("/user", { params: { email } });
  const user = res.data[0];
  if (!user) throw new Error("Email tidak ditemukan");
  if (user.password !== password) throw new Error("Password salah");
  return user;
};

// Registrasi user baru
export const register = async (data) => {
  const cek = await axios.get("/user", { params: { email: data.email } });
  if (cek.data.length > 0) throw new Error("Email sudah terdaftar");
  const res = await axios.post("/user", data);
  return res.data;
};
