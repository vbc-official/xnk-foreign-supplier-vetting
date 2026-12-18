# Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế

> **Nhóm chuyên môn:** Xuất Nhập Khẩu, Hải quan & Logistics | **Kho độc lập:** `vbc-official/xnk-foreign-supplier-vetting` | **Giấy phép:** MIT

Quy trình thẩm định pháp nhân, năng lực sản xuất và xác thực tài khoản ngân hàng của nhà cung cấp nước ngoài trước khi đặt cọc T/T, giúp phòng tránh lừa đảo chiếm đoạt tiền cọc và tấn công giả mạo email (BEC).

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Khi chuẩn bị đặt cọc T/T (30-50%) cho nhà cung cấp mới tìm được qua Alibaba, Made-in-China, hội chợ hoặc mạng xã hội.
- Khi nhà cung cấp bất ngờ gửi email thông báo 'thay đổi số tài khoản ngân hàng nhận tiền' (dấu hiệu điển hình của tấn công BEC).
- Khi giao dịch giá trị lớn cần đánh giá nhà cung cấp là Nhà máy sản xuất thực tế hay Công ty thương mại.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `xnk-foreign-supplier-vetting` để thực hiện: Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Thực hành thẩm định đối tác quốc tế (Know Your Supplier - KYS / Due Diligence).
- Cảnh báo phòng chống tội phạm mạng giả mạo email doanh nghiệp (Business Email Compromise - BEC) trong thương mại quốc tế.
- Công cụ kiểm tra đăng ký kinh doanh quốc gia (ví dụ: National Enterprise Credit Information Publicity System - Trung Quốc, SEC/State Registry - Mỹ, VIES - EU).

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Thông tin pháp nhân & Giấy phép kinh doanh** | Tên tiếng Anh, tên bản địa, mã số thuế/mã tín dụng xã hội (USCC), địa chỉ nhà máy. |
| **Thông tin liên hệ & Tên miền email** | Email giao dịch, website chính thức, số điện thoại bàn. |
| **Thông tin tài khoản ngân hàng thụ hưởng** | Beneficiary Name, Account Number, Bank Name, SWIFT Code trên Proforma Invoice. |
| **Giá trị đơn hàng & Điều khoản đặt cọc** | Tổng trị giá hợp đồng và tỷ lệ thanh toán trước (T/T in advance) để xác định mức độ thẩm định cần thiết. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Thông tin pháp nhân & Giấy phép kinh doanh": "<Tên tiếng Anh, tên bản địa, mã số thuế/mã tín dụ>",
  "Thông tin liên hệ & Tên miền email": "<Email giao dịch, website chính thức, số điện tho>",
  "Thông tin tài khoản ngân hàng thụ hưởng": "<Beneficiary Name, Account Number, Bank Name, SWI>",
  "Giá trị đơn hàng & Điều khoản đặt cọc": "<Tổng trị giá hợp đồng và tỷ lệ thanh toán trước >"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Xác minh sự tồn tại hợp pháp của pháp nhân
  - Tra cứu mã số đăng ký doanh nghiệp trên cổng thông tin chính phủ nước sở tại để kiểm tra trạng thái hoạt động (Active), vốn điều lệ, ngành nghề kinh doanh (có chức năng sản xuất hay chỉ thương mại) và lịch sử tranh chấp.
  - Đối chiếu tên công ty trên Giấy phép kinh doanh khớp 100% với tên trên Proforma Invoice.

### Bước 2: Đánh giá năng lực sản xuất thực tế và uy tín số
  - Kiểm tra tên miền website (tuổi đời domain, tránh domain mới lập vài tháng), kiểm tra email giao dịch phải dùng domain công ty (cảnh giác Gmail/Hotmail/Yahoo).
  - Yêu cầu Video Call trực tiếp đi thăm dây chuyền sản xuất tại nhà máy hoặc thuê bên thứ 3 (SGS, Intertek, QIMA) thực hiện Factory Audit trước khi đặt cọc lớn.

### Bước 3: Xác thực tài khoản ngân hàng và chống giả mạo Email (BEC)
  - Tên người thụ hưởng (Beneficiary Name) trên tài khoản ngân hàng BẮT BUỘC phải trùng khớp với tên pháp nhân ký Hợp đồng/PI (tuyệt đối không chuyển vào tài khoản cá nhân hoặc công ty lạ ở Hong Kong/Singapore nếu không có giải trình hợp pháp bằng văn bản đóng dấu).
  - Nếu nhận email báo đổi số tài khoản: NGỪNG CHUYỂN TIỀN NGAY và gọi điện thoại/Video Call trực tiếp vào số hotline đã xác minh ban đầu để kiểm tra.

### Bước 4: Thiết lập cấu trúc thanh toán an toàn cho đơn hàng đầu tiên
  - Ưu tiên dùng L/C không hủy ngang, Trade Assurance (nếu qua sàn), hoặc giữ tỷ lệ cọc thấp kết hợp điều khoản 'Kiểm tra hàng trước khi xếp container (Pre-shipment Inspection)' trước khi thanh toán phần còn lại.
  - Yêu cầu cung cấp ảnh/video quá trình đóng hàng vào container và số seal thực tế trước khi chuyển khoản phần tiền còn lại.

### Bước 5: Lưu hồ sơ thẩm định và theo dõi cảnh báo sau giao dịch
  - Lưu toàn bộ kết quả tra cứu pháp nhân, biên bản Factory Audit và thông tin ngân hàng chuẩn vào hồ sơ nhà cung cấp.
  - Rà soát lại mỗi khi nhà cung cấp thay đổi người phụ trách kinh doanh hoặc đề xuất thay đổi điều khoản thanh toán.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Quy tắc 3 trùng khớp: Tên trên Giấy phép kinh doanh = Tên trên Hợp đồng/PI = Tên chủ tài khoản ngân hàng thụ hưởng.
- Nguyên tắc 'Out-of-band Verification': Mọi thay đổi thông tin ngân hàng qua email đều mặc định là nghi ngờ bị hack cho đến khi được xác nhận qua một kênh độc lập khác (gọi điện thoại/video).
- Với đơn hàng mới giá trị cao, chi phí thuê kiểm định nhà máy/kiểm hàng trước khi trả 70% còn lại (khoảng 200-350 USD) rẻ hơn rất nhiều so với rủi ro nhận một container gạch đá/phế liệu.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Tin tưởng tuyệt đối vào tài khoản 'Gold Supplier' trên sàn TMĐT mà không kiểm tra pháp nhân và năng lực sản xuất thực.
- [!] Chuyển tiền vào tài khoản cá nhân hoặc tài khoản công ty thứ 3 theo đề nghị 'để giảm thuế' của nhân viên sales đối tác.
- [!] Bị hacker chèn email giả mạo gần giống (ví dụ đổi chữ 'l' thành 'I' hoặc '.com' thành '.co') báo đổi tài khoản ngân hàng vào đúng ngày thanh toán.

### Checklist đầu ra bắt buộc
- [ ] Phiếu thẩm định nhà cung cấp nước ngoài (KYS Checklist 15 điểm).
- [ ] Hướng dẫn kiểm tra tên miền email, giấy phép kinh doanh và tài khoản ngân hàng.
- [ ] Quy trình xác thực 2 bước (Out-of-band) khi đối tác báo thay đổi thông tin thanh toán.
- [ ] Điều khoản bảo vệ người mua (Pre-shipment Inspection) đưa vào hợp đồng đơn đầu tiên.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/xnk-foreign-supplier-vetting.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\xnk-foreign-supplier-vetting` (Windows) hoặc `~/.gemini/config/plugins/xnk-foreign-supplier-vetting` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/xnk-foreign-supplier-vetting/` vào `.agents/skills/xnk-foreign-supplier-vetting` hoặc `.claude/skills/xnk-foreign-supplier-vetting`.

### Cấu trúc tệp trong Repository
```text
xnk-foreign-supplier-vetting/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/xnk-foreign-supplier-vetting/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
