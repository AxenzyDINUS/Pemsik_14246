import { NavLink } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const linkClass = ({ isActive }) =>
  `flex items-center space-x-2 px-4 py-2 rounded ${
    isActive ? "bg-blue-700" : "hover:bg-blue-700"
  }`;

const Sidebar = () => {
  const { user } = useAuthStateContext();
  const can = (p) => user?.permission?.includes(p);

  return (
    <aside className="bg-blue-800 text-white min-h-screen transition-all duration-300 w-20 lg:w-64">
      <div className="flex justify-between items-center p-4 border-b border-blue-700">
        <span className="text-2xl font-bold hidden lg:block">Admin</span>
      </div>
      <nav className="p-4 space-y-2">
        {can("dashboard.page") && (
          <NavLink to="/admin/dashboard" className={linkClass}>
            <span className="text-lg">🏠</span>
            <span className="menu-text hidden lg:inline">Dashboard</span>
          </NavLink>
        )}
        {can("mahasiswa.page") && (
          <NavLink to="/admin/mahasiswa" className={linkClass}>
            <span className="text-lg">🎓</span>
            <span className="menu-text hidden lg:inline">Mahasiswa</span>
          </NavLink>
        )}
        {can("dosen.page") && (
          <NavLink to="/admin/dosen" className={linkClass}>
            <span className="text-lg">👨‍🏫</span>
            <span className="menu-text hidden lg:inline">Dosen</span>
          </NavLink>
        )}
        {can("matakuliah.page") && (
          <NavLink to="/admin/mata-kuliah" className={linkClass}>
            <span className="text-lg">📚</span>
            <span className="menu-text hidden lg:inline">Mata Kuliah</span>
          </NavLink>
        )}
        {can("rencana-studi.page") && (
          <NavLink to="/admin/rencana-studi" className={linkClass}>
            <span className="text-lg">🗂️</span>
            <span className="menu-text hidden lg:inline">Rencana Studi</span>
          </NavLink>
        )}
        {can("user.page") && (
          <NavLink to="/admin/user" className={linkClass}>
            <span className="text-lg">🔑</span>
            <span className="menu-text hidden lg:inline">Manajemen User</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
