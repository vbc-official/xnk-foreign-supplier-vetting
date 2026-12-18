#!/usr/bin/env python3
"""Python runner and input validator for xnk-foreign-supplier-vetting."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
