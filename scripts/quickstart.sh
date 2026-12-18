#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="272"
SKILL_SLUG="xnk-foreign-supplier-vetting"
REPO_URL="https://github.com/vbc-official/xnk-foreign-supplier-vetting.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Thông tin pháp nhân & Giấy phép kinh doanh" "Tên tiếng Anh, tên bản địa, mã số thuế/mã tín dụng xã hội (USCC), địa chỉ nhà máy."
  printf '  - %s: %s\n' "Thông tin liên hệ & Tên miền email" "Email giao dịch, website chính thức, số điện thoại bàn."
  printf '  - %s: %s\n' "Thông tin tài khoản ngân hàng thụ hưởng" "Beneficiary Name, Account Number, Bank Name, SWIFT Code trên Proforma Invoice."
  printf '  - %s: %s\n' "Giá trị đơn hàng & Điều khoản đặt cọc" "Tổng trị giá hợp đồng và tỷ lệ thanh toán trước (T/T in advance) để xác định mức độ thẩm định cần thiết."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Phiếu thẩm định nhà cung cấp nước ngoài (KYS Checklist 15 điểm)."
  printf '%s\n' "2. [ ] Hướng dẫn kiểm tra tên miền email, giấy phép kinh doanh và tài khoản ngân hàng."
  printf '%s\n' "3. [ ] Quy trình xác thực 2 bước (Out-of-band) khi đối tác báo thay đổi thông tin thanh toán."
  printf '%s\n' "4. [ ] Điều khoản bảo vệ người mua (Pre-shipment Inspection) đưa vào hợp đồng đơn đầu tiên."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
