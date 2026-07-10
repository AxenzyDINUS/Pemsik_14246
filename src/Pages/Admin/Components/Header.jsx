import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import { confirmLogout } from "@/Utils/Helpers/SwalHelpers";

const Header = () => {
  const [openMenu, setOpenMenu] = useState(false);
  const navigate = useNavigate();
  const { user, setUser } = useAuthStateContext();

  const handleLogout = () => {
    setOpenMenu(false);
    confirmLogout(() => {
      setUser(null); // hapus dari context + localStorage
      navigate("/");
    });
  };

  return (
    <header className="bg-white shadow-md">
      <div className="flex justify-between items-center px-6 py-4">
        <h1 className="text-xl font-semibold text-gray-800">
          Login sebagai: <span className="text-blue-700">{user?.role}</span>
        </h1>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-600 hidden sm:inline">Halo, {user?.name}</span>
          <div className="relative">
            <button
              onClick={() => setOpenMenu((v) => !v)}
              className="w-8 h-8 rounded-full bg-gray-300 focus:outline-none"
            />
            {openMenu && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-2 z-10">
                <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Profile</a>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
