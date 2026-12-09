import { Container, SectionHeading } from "@/components/common";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  {
    id: "availability",
    question: "Khi nào tôi có thể sử dụng BizCoffee?",
    answer:
      "BizCoffee đang trong quá trình phát triển. Thông tin phát hành sẽ được cập nhật trên nền tảng BizOS.",
  },
  {
    id: "pricing",
    question: "Đây có phải bảng giá chính thức không?",
    answer:
      "Chưa. Đây là bảng giá dự kiến và có thể thay đổi trước khi sản phẩm được phát hành.",
  },
  {
    id: "billing",
    question: "Thanh toán theo năm có lợi ích gì?",
    answer:
      "Theo bảng giá dự kiến, thanh toán theo năm giúp tiết kiệm chi phí tương đương hai tháng sử dụng.",
  },
  {
    id: "branches",
    question: "Tôi có thể quản lý nhiều chi nhánh không?",
    answer:
      "BizCoffee dự kiến hỗ trợ quản lý nhiều chi nhánh trong các gói Professional và Business.",
  },
  {
    id: "upgrade",
    question: "Tôi có thể nâng cấp gói dịch vụ không?",
    answer:
      "Chức năng nâng cấp gói dịch vụ sẽ được triển khai trong module quản lý thuê bao của BizOS.",
  },
];

export function PricingFAQ() {
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Giải đáp thắc mắc"
          title="Câu hỏi thường gặp"
          description="Tìm hiểu thêm về các gói dịch vụ BizCoffee."
        />

        <div className="mx-auto mt-12 max-w-3xl">
          <Accordion type="single" collapsible>
            {questions.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {item.question}
                </AccordionTrigger>

                <AccordionContent className="leading-relaxed text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Container>
    </section>
  );
}
