export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  group: string;
  items: FaqItem[];
}

export const faqGroups: FaqGroup[] = [
  { group: "Tổng quan BizOS", items: [
    { q: "BizOS là gì?", a: "BizOS (Business Operating System) là nền tảng SaaS quản lý kinh doanh đa ngành. Mỗi ngành có một giải pháp chuyên biệt, dùng chung nền tảng tài khoản, phân quyền và báo cáo." },
    { q: "BizOS đã phát hành chính thức chưa?", a: "Chưa. BizOS đang trong giai đoạn phát triển, BizCoffee là sản phẩm đầu tiên. Nền tảng tài khoản (đăng ký, đăng nhập, xác thực email) đã được xây dựng; các nghiệp vụ bán hàng đang tiếp tục hoàn thiện." },
    { q: "Ngoài cà phê, BizOS sẽ hỗ trợ những ngành nào?", a: "Lộ trình gồm BizRestaurant (nhà hàng), BizSpa (spa, salon), BizBilliards (quán bida), BizRetail (bán lẻ) và BizClinic (phòng khám). Thời gian ra mắt sẽ được thông báo sau." },
  ] },
  { group: "Bắt đầu sử dụng", items: [
    { q: "Tôi có cần cài đặt phần mềm không?", a: "Không. BizOS là ứng dụng web, bạn chỉ cần trình duyệt hiện đại trên máy tính, máy POS, máy tính bảng hoặc điện thoại." },
    { q: "Làm sao để tạo tài khoản?", a: "Bấm Đăng ký, nhập thông tin và xác nhận qua email. Các bước thiết lập cửa hàng sau đó đang được hoàn thiện." },
    { q: "Nhân viên mới có khó làm quen không?", a: "Giao diện POS được thiết kế cho màn hình cảm ứng với các nút lớn, rõ ràng, giúp nhân viên mới làm quen nhanh." },
  ] },
  { group: "Bán hàng và order", items: [
    { q: "BizCoffee hỗ trợ những hình thức order nào?", a: "Định hướng hỗ trợ order tại quầy, order tại bàn qua máy tính bảng và khách tự gọi món bằng QR (QR là tính năng dự kiến)." },
    { q: "Có tách hoặc gộp hóa đơn được không?", a: "Có trong thiết kế nghiệp vụ: chuyển bàn, gộp bàn và tách hóa đơn theo món hoặc theo người." },
  ] },
  { group: "Menu và pha chế", items: [
    { q: "Có quản lý size, topping và ghi chú không?", a: "Có. Mỗi món có thể cấu hình nhiều size, topping kèm giá, và nhân viên có thể ghi chú từng ly như ít đá, ít ngọt." },
    { q: "Quầy pha chế nhận đơn như thế nào?", a: "Đơn được gửi đến màn hình pha chế, sắp xếp theo thời gian chờ. Pha chế bấm hoàn thành để báo nhân viên giao món." },
  ] },
  { group: "Kho nguyên liệu", items: [
    { q: "Hệ thống có tự trừ kho khi bán không?", a: "Có trong thiết kế: khi thiết lập công thức định lượng, mỗi ly bán ra sẽ trừ nguyên liệu tương ứng." },
    { q: "Có cảnh báo khi nguyên liệu sắp hết không?", a: "Bạn có thể đặt mức tồn tối thiểu cho từng nguyên liệu; hệ thống sẽ cảnh báo khi tồn kho xuống dưới mức này." },
  ] },
  { group: "Nhân viên và khách hàng", items: [
    { q: "Có phân quyền cho từng nhân viên không?", a: "Có. Mỗi vai trò như thu ngân, pha chế, quản lý chỉ truy cập các chức năng được cấp." },
    { q: "BizCoffee có chương trình khách hàng thân thiết không?", a: "Định hướng hỗ trợ tích điểm, hạng thành viên và voucher dựa trên lịch sử mua hàng." },
  ] },
  { group: "Quản lý chi nhánh", items: [
    { q: "Tôi có nhiều quán, có quản lý chung được không?", a: "Nền tảng được thiết kế multi-tenant ngay từ đầu. Nghiệp vụ chuỗi như dashboard toàn chuỗi, đồng bộ menu đang trong lộ trình và dự kiến có trong gói Business." },
  ] },
  { group: "Thiết bị và tích hợp", items: [
    { q: "BizOS kết nối được máy in hóa đơn, máy in tem không?", a: "Đây là định hướng phát triển. Danh sách thiết bị tương thích sẽ được công bố khi phát hành." },
    { q: "Có tích hợp thanh toán QR, hóa đơn điện tử không?", a: "Thanh toán QR, cổng thanh toán, hóa đơn điện tử và dịch vụ giao hàng nằm trong lộ trình tích hợp. Hiện chưa có hợp tác chính thức với đối tác nào." },
    { q: "Có ứng dụng trên App Store hoặc Google Play không?", a: "Chưa. BizOS hiện là ứng dụng web responsive dùng qua trình duyệt." },
  ] },
  { group: "Bảng giá", items: [
    { q: "Bảng giá đã chính thức chưa?", a: "Chưa. Các mức Starter 149.000đ, Professional 299.000đ và Business 599.000đ mỗi tháng là giá dự kiến và có thể thay đổi." },
    { q: "Tôi có thể thanh toán ngay bây giờ không?", a: "Không. BizOS chưa mở thanh toán hay tạo gói đăng ký trả phí." },
  ] },
  { group: "Bảo mật", items: [
    { q: "Mật khẩu của tôi được lưu như thế nào?", a: "Mật khẩu được băm một chiều trước khi lưu, không ai có thể đọc lại mật khẩu gốc." },
    { q: "Dữ liệu các doanh nghiệp có bị lẫn nhau không?", a: "Kiến trúc multi-tenant tách biệt dữ liệu của từng doanh nghiệp và kiểm soát quyền truy cập theo tài khoản." },
  ] },
  { group: "Hỗ trợ", items: [
    { q: "Tôi liên hệ hỗ trợ bằng cách nào?", a: "Các kênh hỗ trợ chính thức sẽ được công bố khi BizOS phát hành. Hiện tại bạn có thể tham khảo phần câu hỏi thường gặp này." },
    { q: "Có tài liệu hướng dẫn sử dụng không?", a: "Tài liệu, video hướng dẫn và trung tâm trợ giúp đang được biên soạn cùng quá trình phát triển sản phẩm." },
  ] },
];
