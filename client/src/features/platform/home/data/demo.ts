// sample data used only by frontend mockups and the local demo
export interface DemoDrink {
  id: string;
  name: string;
  category: string;
  price: number;
  color: string;
}

export const demoCategories = ["Cà phê", "Trà", "Đá xay", "Bánh"] as const;

export const demoDrinks: DemoDrink[] = [
  { id: "d1", name: "Cà phê sữa đá", category: "Cà phê", price: 29000, color: "#8b5e3c" },
  { id: "d2", name: "Bạc xỉu", category: "Cà phê", price: 32000, color: "#c8a27a" },
  { id: "d3", name: "Americano", category: "Cà phê", price: 35000, color: "#4a2f1d" },
  { id: "d4", name: "Latte nóng", category: "Cà phê", price: 45000, color: "#d6b38c" },
  { id: "d5", name: "Cold brew cam sả", category: "Cà phê", price: 49000, color: "#a8642a" },
  { id: "d6", name: "Trà đào cam sả", category: "Trà", price: 42000, color: "#f59e5b" },
  { id: "d7", name: "Trà sen vàng", category: "Trà", price: 45000, color: "#e6c46a" },
  { id: "d8", name: "Trà sữa ô long", category: "Trà", price: 39000, color: "#b98b5e" },
  { id: "d9", name: "Matcha đá xay", category: "Đá xay", price: 55000, color: "#7fa65a" },
  { id: "d10", name: "Cookie đá xay", category: "Đá xay", price: 55000, color: "#6b5444" },
  { id: "d11", name: "Croissant bơ", category: "Bánh", price: 35000, color: "#e0a458" },
  { id: "d12", name: "Tiramisu", category: "Bánh", price: 49000, color: "#9c7456" },
];

export type TableStatus = "free" | "serving" | "reserved";

export interface DemoTable {
  id: string;
  name: string;
  seats: number;
  status: TableStatus;
  zone: "Trong nhà" | "Sân vườn";
  minutes?: number;
}

export const demoTables: DemoTable[] = [
  { id: "t1", name: "B01", seats: 2, status: "serving", zone: "Trong nhà", minutes: 35 },
  { id: "t2", name: "B02", seats: 2, status: "free", zone: "Trong nhà" },
  { id: "t3", name: "B03", seats: 4, status: "serving", zone: "Trong nhà", minutes: 12 },
  { id: "t4", name: "B04", seats: 4, status: "reserved", zone: "Trong nhà" },
  { id: "t5", name: "B05", seats: 6, status: "free", zone: "Trong nhà" },
  { id: "t6", name: "B06", seats: 2, status: "serving", zone: "Trong nhà", minutes: 48 },
  { id: "t7", name: "S01", seats: 4, status: "free", zone: "Sân vườn" },
  { id: "t8", name: "S02", seats: 4, status: "serving", zone: "Sân vườn", minutes: 20 },
  { id: "t9", name: "S03", seats: 6, status: "reserved", zone: "Sân vườn" },
  { id: "t10", name: "S04", seats: 2, status: "free", zone: "Sân vườn" },
];

export const demoBranches = [
  { id: "all", name: "Toàn chuỗi" },
  { id: "q1", name: "Chi nhánh Quận 1" },
  { id: "q3", name: "Chi nhánh Quận 3" },
  { id: "td", name: "Chi nhánh Thủ Đức" },
] as const;

export type BranchId = (typeof demoBranches)[number]["id"];
export type ReportRange = "today" | "7d" | "30d";

// revenue series in thousand vnd, purely illustrative
export const revenueSeries: Record<BranchId, Record<ReportRange, number[]>> = {
  all: {
    today: [4, 9, 14, 11, 8, 10, 16, 19, 13, 9],
    "7d": [62, 58, 71, 66, 80, 95, 88],
    "30d": [55, 60, 58, 64, 70, 66, 72, 75, 69, 78, 82, 80],
  },
  q1: {
    today: [2, 4, 6, 5, 3, 4, 7, 8, 6, 4],
    "7d": [26, 24, 30, 28, 33, 40, 37],
    "30d": [22, 25, 24, 27, 29, 28, 30, 31, 29, 33, 34, 33],
  },
  q3: {
    today: [1, 3, 5, 4, 3, 4, 5, 7, 4, 3],
    "7d": [20, 19, 23, 21, 26, 31, 29],
    "30d": [18, 20, 19, 21, 23, 22, 24, 25, 23, 26, 27, 26],
  },
  td: {
    today: [1, 2, 3, 2, 2, 2, 4, 4, 3, 2],
    "7d": [16, 15, 18, 17, 21, 24, 22],
    "30d": [15, 15, 15, 16, 18, 16, 18, 19, 17, 19, 21, 21],
  },
};

export const ingredients = [
  { name: "Cà phê hạt Robusta", unit: "kg", stock: 4.2, min: 5, max: 20 },
  { name: "Sữa đặc", unit: "lon", stock: 36, min: 24, max: 96 },
  { name: "Sữa tươi", unit: "lít", stock: 9, min: 12, max: 40 },
  { name: "Trà ô long", unit: "kg", stock: 2.6, min: 1, max: 5 },
  { name: "Đào ngâm", unit: "hộp", stock: 14, min: 6, max: 24 },
  { name: "Ly nhựa 500ml", unit: "cái", stock: 420, min: 200, max: 1000 },
];

export const demoCustomers = [
  { name: "Nguyễn Minh Anh", tier: "Vàng", points: 1240, visits: 38, last: "Hôm nay" },
  { name: "Trần Quốc Bảo", tier: "Bạc", points: 560, visits: 17, last: "2 ngày trước" },
  { name: "Lê Thu Hà", tier: "Kim cương", points: 3120, visits: 92, last: "Hôm qua" },
  { name: "Phạm Gia Huy", tier: "Thành viên", points: 120, visits: 4, last: "1 tuần trước" },
];
