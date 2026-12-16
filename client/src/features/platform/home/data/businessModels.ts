import { images } from "./images";

export interface BusinessModel {
  name: string;
  desc: string;
  features: string[];
  image: string;
  alt: string;
}

export const businessModels: BusinessModel[] = [
  { name: "Cà phê truyền thống", desc: "Lượng khách ổn định, menu gọn, cần thao tác tính tiền thật nhanh.", features: ["POS tại quầy", "Menu đơn giản", "Báo cáo ngày"], image: images.modelTraditional, alt: "Quán cà phê vỉa hè với phin truyền thống" },
  { name: "Cà phê phục vụ tại bàn", desc: "Nhiều khu vực, gọi thêm món liên tục, cần theo dõi trạng thái từng bàn.", features: ["Sơ đồ bàn", "Gọi thêm món", "Tách, gộp hóa đơn"], image: images.productRestaurant, alt: "Không gian phục vụ tại bàn rộng rãi, ánh sáng ấm" },
  { name: "Cà phê take-away", desc: "Đơn nhỏ, tốc độ cao, ưu tiên in tem ly và gọi số khi xong món.", features: ["Order nhanh", "In tem ly", "Màn hình pha chế"], image: images.modelTakeaway, alt: "Ki-ốt cà phê mang đi với quầy cửa sổ" },
  { name: "Quán trà sữa", desc: "Nhiều size, topping và mức đường đá – cần ghi chú chính xác cho từng ly.", features: ["Size & topping", "Ghi chú ly", "Định lượng nguyên liệu"], image: images.modelMilkTea, alt: "Quầy trà sữa với nhiều ly màu sắc" },
  { name: "Specialty coffee", desc: "Hạt theo mùa, phương pháp pha đa dạng, quan tâm giá vốn từng ly.", features: ["Công thức pha", "Giá vốn", "Menu theo mùa"], image: images.modelSpecialty, alt: "Quầy specialty coffee với bộ pha pour-over" },
  { name: "Chuỗi cửa hàng cà phê", desc: "Nhiều điểm bán, cần đồng bộ menu, giá và so sánh hiệu quả từng chi nhánh.", features: ["Dashboard chuỗi", "Đồng bộ menu", "Phân quyền chi nhánh"], image: images.modelChain, alt: "Mặt tiền cửa hàng cà phê chuỗi lúc chạng vạng" },
  { name: "Cà phê co-working", desc: "Khách ngồi lâu, gọi món rải rác, có thể kết hợp gói giờ hoặc combo.", features: ["Mở bàn theo giờ", "Combo", "Khách thân thiết"], image: images.modelCoworking, alt: "Quán cà phê có nhiều người làm việc với laptop" },
  { name: "Cà phê kết hợp dịch vụ", desc: "Kết hợp sách, cây cảnh hay workshop – bán cả đồ uống lẫn sản phẩm khác.", features: ["Đa danh mục", "Bán kèm sản phẩm", "Khuyến mãi"], image: images.modelService, alt: "Quán cà phê kết hợp kệ sách và cây xanh" },
];
