export type WorkflowScreen = "welcome" | "pos" | "floor" | "qr" | "bar" | "inventory" | "payment" | "pickup" | "dashboard";

export interface WorkflowZone {
  id: number;
  title: string;
  short: string;
  desc: string;
  points: string[];
  screen: WorkflowScreen;
  // position on the isometric floor grid
  at: [number, number, number];
}

export const workflowZones: WorkflowZone[] = [
  { id: 1, title: "Khách hàng đến quán", short: "Đón khách", desc: "Khách bước vào, chọn gọi món tại quầy, ngồi bàn hoặc tự gọi bằng QR. Nhân viên nhận diện khách thân thiết qua số điện thoại.", points: ["Tra cứu khách thân thiết", "Gợi ý ưu đãi theo hạng"], screen: "welcome", at: [11, 14.5, 0] },
  { id: 2, title: "Order tại quầy", short: "Quầy order", desc: "Thu ngân chọn món, size, topping và ghi chú chỉ trong vài chạm trên POS, phù hợp quán take-away và giờ cao điểm.", points: ["Danh mục, tìm kiếm món", "Size, topping, ghi chú ly"], screen: "pos", at: [5, 3.4, 1.2] },
  { id: 3, title: "Khu vực khách ngồi tại bàn", short: "Bàn phục vụ", desc: "Sơ đồ bàn hiển thị trạng thái trống, đang phục vụ, đã đặt. Nhân viên gọi thêm món, chuyển hoặc gộp bàn ngay trên máy tính bảng.", points: ["Trạng thái bàn theo thời gian thực", "Chuyển, gộp, tách bàn"], screen: "floor", at: [15, 9, 0.8] },
  { id: 4, title: "Tự gọi món bằng QR", short: "QR tại bàn", desc: "Khách quét mã QR trên bàn để xem menu điện tử và gửi yêu cầu gọi món. Đơn được nhân viên xác nhận trước khi chuyển pha chế.", points: ["Menu điện tử theo bàn", "Nhân viên xác nhận đơn"], screen: "qr", at: [15, 3, 0.9] },
  { id: 5, title: "Máy POS thu ngân", short: "POS", desc: "Trung tâm của quầy: tạo đơn, áp dụng chiết khấu, in hóa đơn và mở ca, đóng ca có đối soát tiền mặt.", points: ["Mở ca, đóng ca", "Chiết khấu, in hóa đơn"], screen: "pos", at: [7.4, 3.4, 1.5] },
  { id: 6, title: "Quầy pha chế", short: "Pha chế", desc: "Màn hình pha chế nhận đơn tự động, sắp xếp theo thời gian chờ và làm nổi bật ghi chú như ít đá, ít ngọt.", points: ["Hàng đợi theo thời gian", "Cảnh báo đơn chờ lâu"], screen: "bar", at: [2.2, 7.5, 1.2] },
  { id: 7, title: "Kho nguyên liệu", short: "Kho", desc: "Mỗi ly bán ra trừ nguyên liệu theo công thức định lượng. Hệ thống cảnh báo khi tồn kho xuống dưới mức tối thiểu.", points: ["Trừ kho theo công thức", "Cảnh báo sắp hết"], screen: "inventory", at: [1.6, 12.4, 1] },
  { id: 8, title: "Khu vực thanh toán", short: "Thanh toán", desc: "Thanh toán tiền mặt, chuyển khoản hoặc QR; tách hóa đơn theo người và in hóa đơn cho khách.", points: ["Nhiều phương thức", "Tách hóa đơn"], screen: "payment", at: [9.2, 3.4, 1.2] },
  { id: 9, title: "Khu vực giao đồ uống", short: "Giao món", desc: "Khi pha chế bấm hoàn thành, đơn chuyển sang trạng thái sẵn sàng để nhân viên giao tận bàn hoặc gọi khách nhận.", points: ["Trạng thái sẵn sàng", "Gọi số nhận món"], screen: "pickup", at: [5, 6.6, 1.2] },
  { id: 10, title: "Hệ thống quản lý của chủ quán", short: "Chủ quán", desc: "Mọi dữ liệu đổ về Dashboard: doanh thu, đơn hàng, tồn kho và ca làm việc – xem trên máy tính hoặc điện thoại.", points: ["Dashboard thời gian thực", "Theo dõi từ xa"], screen: "dashboard", at: [18.5, 1.8, 2.2] },
];
