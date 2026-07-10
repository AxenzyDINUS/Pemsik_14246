import {
  BarChart, Bar,
  PieChart, Pie, Cell,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import Card from "@/Pages/Admin/Components/Card";
import { useChartData } from "@/Utils/Hooks/useChart";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

const Dashboard = () => {
  const { data = {}, isLoading } = useChartData();
  const {
    students = [],
    genderRatio = [],
    registrations = [],
    gradeDistribution = [],
  } = data;

  if (isLoading) {
    return (
      <Card>
        <p className="text-center text-gray-500 py-6">Memuat data chart...</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Dashboard</h2>
        <p className="text-sm text-gray-500">Ringkasan statistik dalam bentuk visualisasi (Recharts).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Bar - Mahasiswa per Fakultas */}
        <Card>
          <h3 className="font-semibold mb-3">Mahasiswa per Fakultas</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={students}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="faculty" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3b82f6" name="Jumlah" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Chart 2: Pie - Rasio Gender */}
        <Card>
          <h3 className="font-semibold mb-3">Rasio Gender Mahasiswa</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={genderRatio} dataKey="count" nameKey="gender" cx="50%" cy="50%" outerRadius={90} label>
                {genderRatio.map((entry, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Chart 3: Area - Pendaftaran per Tahun */}
        <Card>
          <h3 className="font-semibold mb-3">Pendaftaran per Tahun</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={registrations}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="total" stroke="#22c55e" fill="#bbf7d0" name="Total Pendaftar" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Chart 4: Stacked Bar - Distribusi Nilai per Prodi */}
        <Card>
          <h3 className="font-semibold mb-3">Distribusi Nilai per Prodi</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={gradeDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="subject" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="A" stackId="a" fill="#22c55e" />
              <Bar dataKey="B" stackId="a" fill="#f59e0b" />
              <Bar dataKey="C" stackId="a" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
