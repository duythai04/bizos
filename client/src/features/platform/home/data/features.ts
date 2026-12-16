import { ShoppingCart, LayoutGrid, CupSoda, BookOpen, Package, HeartHandshake, UserCog, BarChart3, type LucideIcon } from "lucide-react";

export type FeatureScreen = "pos" | "floor" | "bar" | "menu" | "inventory" | "customer" | "staff" | "report";

export interface FeatureDetail {
  id: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  desc: string;
  bullets: string[];
  screen: FeatureScreen;
  tone: "brand" | "coffee" | "slate";
}

export const featureDetails: FeatureDetail[] = [
  { id: "pos", icon: ShoppingCart, eyebrow: "POS và bán hàng", title: "Tính tiền nhanh, chính xác ngay cả giờ cao điểm", desc: "Phần mềm tính tiền tối ưu cho màn hình cảm ứng, tìm món trong một chạm và tùy chỉnh từng ly theo yêu cầu khách.", bullets: ["Chọn sản phẩm, tìm kiếm", "Danh mục đồ uống", "Size và topping", "Ghi chú từng ly", "Giỏ hàng, chiết khấu", "Thanh toán, hóa đơn"], screen: "pos", tone: "brand" },
  { id: "floor", icon: LayoutGrid, eyebrow: "Quản lý bàn", title: "Sơ đồ bàn trực quan theo từng khu vực", desc: "Nhìn một lần là biết bàn nào trống, bàn nào đang phục vụ và đã ngồi bao lâu.", bullets: ["Khu vực phục vụ", "Bàn trống, đang phục vụ", "Bàn đã đặt", "Chuyển bàn, gộp bàn", "Tách hóa đơn"], screen: "floor", tone: "coffee" },
  { id: "bar", icon: CupSoda, eyebrow: "Quản lý pha chế", title: "Màn hình pha chế thay cho phiếu order giấy", desc: "Đơn hàng hiển thị theo thứ tự thời gian, đơn chờ lâu được làm nổi bật để không bỏ sót ly nào.", bullets: ["Danh sách món cần chuẩn bị", "Đơn đang thực hiện", "Thời gian chờ", "Ghi chú đồ uống", "Trạng thái hoàn thành"], screen: "bar", tone: "slate" },
  { id: "menu", icon: BookOpen, eyebrow: "Quản lý menu", title: "Xây dựng thực đơn linh hoạt", desc: "Cập nhật món, giá và trạng thái còn hàng một lần, áp dụng ngay cho POS và menu QR.", bullets: ["Danh mục, sản phẩm", "Size, topping", "Giá bán", "Combo", "Khuyến mãi", "Trạng thái còn hàng"], screen: "menu", tone: "brand" },
  { id: "inventory", icon: Package, eyebrow: "Kho nguyên liệu", title: "Quản lý kho nguyên liệu theo định lượng", desc: "Gắn công thức cho từng đồ uống để hệ thống tự trừ kho và giúp bạn nhận ra hao hụt bất thường.", bullets: ["Nhập, xuất kho", "Kiểm kê", "Định lượng, công thức", "Theo dõi tồn kho", "Cảnh báo sắp hết", "Kiểm soát hao hụt"], screen: "inventory", tone: "coffee" },
  { id: "customer", icon: HeartHandshake, eyebrow: "Khách hàng", title: "Giữ chân khách quen bằng chương trình thân thiết", desc: "Lưu lịch sử mua hàng, tích điểm và phân hạng thành viên để chăm sóc đúng người.", bullets: ["Hồ sơ khách hàng", "Lịch sử mua hàng", "Tích điểm", "Hạng thành viên", "Voucher"], screen: "customer", tone: "brand" },
  { id: "staff", icon: UserCog, eyebrow: "Nhân viên", title: "Phân ca và phân quyền rõ ràng", desc: "Mỗi nhân viên chỉ thấy đúng chức năng của mình, mọi thao tác quan trọng đều được ghi lại.", bullets: ["Hồ sơ nhân viên", "Ca làm việc", "Phân quyền", "Theo dõi hoạt động", "Quản lý ca bán hàng"], screen: "staff", tone: "slate" },
  { id: "report", icon: BarChart3, eyebrow: "Tài chính và báo cáo", title: "Báo cáo doanh thu dễ hiểu cho chủ quán", desc: "Doanh thu, chi phí, lợi nhuận và khung giờ đông khách – theo ngày, tháng, năm hoặc từng chi nhánh.", bullets: ["Doanh thu, chi phí, lợi nhuận", "Số lượng đơn hàng", "Sản phẩm bán chạy", "Khung giờ đông khách", "Báo cáo theo chi nhánh"], screen: "report", tone: "coffee" },
];
