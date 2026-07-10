import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";
import Label from "@/Pages/Auth/Components/Label";
import Input from "@/Pages/Auth/Components/Input";
import Button from "@/Pages/Auth/Components/Button";
import { register } from "@/Utils/Apis/AuthApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toastError("Semua field wajib diisi!");
      return;
    }
    try {
      // user baru diberi role & permission default (bisa diubah admin di Manajemen User)
      await register({
        ...form,
        role: "mahasiswa",
        permission: ["dashboard.page", "mahasiswa.page"],
      });
      toastSuccess("Registrasi berhasil! Silakan login.");
      navigate("/");
    } catch (err) {
      toastError(err.message);
    }
  };

  return (
    <Card className="max-w-md">
      <Heading as="h2">Registrasi</Heading>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="name">Nama</Label>
          <Input type="text" id="name" name="name" value={form.name} onChange={handleChange} placeholder="Masukkan nama" required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input type="email" id="email" name="email" value={form.email} onChange={handleChange} placeholder="Masukkan email" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input type="password" id="password" name="password" value={form.password} onChange={handleChange} placeholder="Masukkan password" required />
        </div>
        <Button type="submit" className="w-full">Daftar</Button>
      </Form>
      <p className="text-sm text-center text-gray-600 mt-4">
        Sudah punya akun?{" "}
        <RouterLink to="/" className="text-blue-500 hover:underline">Login</RouterLink>
      </p>
    </Card>
  );
};

export default Register;
