import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "272",
  "slug": "xnk-foreign-supplier-vetting",
  "title": "Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế",
  "description": "Quy trình thẩm định pháp nhân, năng lực sản xuất và xác thực tài khoản ngân hàng của nhà cung cấp nước ngoài trước khi đặt cọc T/T, giúp phòng tránh lừa đảo chiếm đoạt tiền cọc và tấn công giả mạo email (BEC).",
  "category": "Xuất Nhập Khẩu, Hải quan & Logistics",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Thông tin pháp nhân & Giấy phép kinh doanh",
      "detail": "Tên tiếng Anh, tên bản địa, mã số thuế/mã tín dụng xã hội (USCC), địa chỉ nhà máy."
    },
    {
      "field": "Thông tin liên hệ & Tên miền email",
      "detail": "Email giao dịch, website chính thức, số điện thoại bàn."
    },
    {
      "field": "Thông tin tài khoản ngân hàng thụ hưởng",
      "detail": "Beneficiary Name, Account Number, Bank Name, SWIFT Code trên Proforma Invoice."
    },
    {
      "field": "Giá trị đơn hàng & Điều khoản đặt cọc",
      "detail": "Tổng trị giá hợp đồng và tỷ lệ thanh toán trước (T/T in advance) để xác định mức độ thẩm định cần thiết."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Xác minh sự tồn tại hợp pháp của pháp nhân",
      "actions": [
        "Tra cứu mã số đăng ký doanh nghiệp trên cổng thông tin chính phủ nước sở tại để kiểm tra trạng thái hoạt động (Active), vốn điều lệ, ngành nghề kinh doanh (có chức năng sản xuất hay chỉ thương mại) và lịch sử tranh chấp.",
        "Đối chiếu tên công ty trên Giấy phép kinh doanh khớp 100% với tên trên Proforma Invoice."
      ]
    },
    {
      "stepTitle": "Đánh giá năng lực sản xuất thực tế và uy tín số",
      "actions": [
        "Kiểm tra tên miền website (tuổi đời domain, tránh domain mới lập vài tháng), kiểm tra email giao dịch phải dùng domain công ty (cảnh giác Gmail/Hotmail/Yahoo).",
        "Yêu cầu Video Call trực tiếp đi thăm dây chuyền sản xuất tại nhà máy hoặc thuê bên thứ 3 (SGS, Intertek, QIMA) thực hiện Factory Audit trước khi đặt cọc lớn."
      ]
    },
    {
      "stepTitle": "Xác thực tài khoản ngân hàng và chống giả mạo Email (BEC)",
      "actions": [
        "Tên người thụ hưởng (Beneficiary Name) trên tài khoản ngân hàng BẮT BUỘC phải trùng khớp với tên pháp nhân ký Hợp đồng/PI (tuyệt đối không chuyển vào tài khoản cá nhân hoặc công ty lạ ở Hong Kong/Singapore nếu không có giải trình hợp pháp bằng văn bản đóng dấu).",
        "Nếu nhận email báo đổi số tài khoản: NGỪNG CHUYỂN TIỀN NGAY và gọi điện thoại/Video Call trực tiếp vào số hotline đã xác minh ban đầu để kiểm tra."
      ]
    },
    {
      "stepTitle": "Thiết lập cấu trúc thanh toán an toàn cho đơn hàng đầu tiên",
      "actions": [
        "Ưu tiên dùng L/C không hủy ngang, Trade Assurance (nếu qua sàn), hoặc giữ tỷ lệ cọc thấp kết hợp điều khoản 'Kiểm tra hàng trước khi xếp container (Pre-shipment Inspection)' trước khi thanh toán phần còn lại.",
        "Yêu cầu cung cấp ảnh/video quá trình đóng hàng vào container và số seal thực tế trước khi chuyển khoản phần tiền còn lại."
      ]
    },
    {
      "stepTitle": "Lưu hồ sơ thẩm định và theo dõi cảnh báo sau giao dịch",
      "actions": [
        "Lưu toàn bộ kết quả tra cứu pháp nhân, biên bản Factory Audit và thông tin ngân hàng chuẩn vào hồ sơ nhà cung cấp.",
        "Rà soát lại mỗi khi nhà cung cấp thay đổi người phụ trách kinh doanh hoặc đề xuất thay đổi điều khoản thanh toán."
      ]
    }
  ],
  "rules": [
    "Quy tắc 3 trùng khớp: Tên trên Giấy phép kinh doanh = Tên trên Hợp đồng/PI = Tên chủ tài khoản ngân hàng thụ hưởng.",
    "Nguyên tắc 'Out-of-band Verification': Mọi thay đổi thông tin ngân hàng qua email đều mặc định là nghi ngờ bị hack cho đến khi được xác nhận qua một kênh độc lập khác (gọi điện thoại/video).",
    "Với đơn hàng mới giá trị cao, chi phí thuê kiểm định nhà máy/kiểm hàng trước khi trả 70% còn lại (khoảng 200-350 USD) rẻ hơn rất nhiều so với rủi ro nhận một container gạch đá/phế liệu."
  ],
  "pitfalls": [
    "Tin tưởng tuyệt đối vào tài khoản 'Gold Supplier' trên sàn TMĐT mà không kiểm tra pháp nhân và năng lực sản xuất thực.",
    "Chuyển tiền vào tài khoản cá nhân hoặc tài khoản công ty thứ 3 theo đề nghị 'để giảm thuế' của nhân viên sales đối tác.",
    "Bị hacker chèn email giả mạo gần giống (ví dụ đổi chữ 'l' thành 'I' hoặc '.com' thành '.co') báo đổi tài khoản ngân hàng vào đúng ngày thanh toán."
  ],
  "checklist": [
    "Phiếu thẩm định nhà cung cấp nước ngoài (KYS Checklist 15 điểm).",
    "Hướng dẫn kiểm tra tên miền email, giấy phép kinh doanh và tài khoản ngân hàng.",
    "Quy trình xác thực 2 bước (Out-of-band) khi đối tác báo thay đổi thông tin thanh toán.",
    "Điều khoản bảo vệ người mua (Pre-shipment Inspection) đưa vào hợp đồng đơn đầu tiên."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
