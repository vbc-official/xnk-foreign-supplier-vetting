<#
.SYNOPSIS
PowerShell runner for standalone skill repository xnk-foreign-supplier-vetting.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/xnk-foreign-supplier-vetting'
)

$ErrorActionPreference = 'Stop'
$SkillId = '272'
$SkillSlug = 'xnk-foreign-supplier-vetting'
$RepoUrl = 'https://github.com/vbc-official/xnk-foreign-supplier-vetting.git'

$RequiredInputs = @(
    @{ Field = 'Thông tin pháp nhân & Giấy phép kinh doanh'; Detail = 'Tên tiếng Anh, tên bản địa, mã số thuế/mã tín dụng xã hội (USCC), địa chỉ nhà máy.' },
    @{ Field = 'Thông tin liên hệ & Tên miền email'; Detail = 'Email giao dịch, website chính thức, số điện thoại bàn.' },
    @{ Field = 'Thông tin tài khoản ngân hàng thụ hưởng'; Detail = 'Beneficiary Name, Account Number, Bank Name, SWIFT Code trên Proforma Invoice.' },
    @{ Field = 'Giá trị đơn hàng & Điều khoản đặt cọc'; Detail = 'Tổng trị giá hợp đồng và tỷ lệ thanh toán trước (T/T in advance) để xác định mức độ thẩm định cần thiết.' }
)
$Checklist = @(
    'Phiếu thẩm định nhà cung cấp nước ngoài (KYS Checklist 15 điểm).',
    'Hướng dẫn kiểm tra tên miền email, giấy phép kinh doanh và tài khoản ngân hàng.',
    'Quy trình xác thực 2 bước (Out-of-band) khi đối tác báo thay đổi thông tin thanh toán.',
    'Điều khoản bảo vệ người mua (Pre-shipment Inspection) đưa vào hợp đồng đơn đầu tiên.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Thẩm định nhà cung cấp nước ngoài phòng tránh lừa đảo thanh toán quốc tế'
            Category = 'Xuất Nhập Khẩu, Hải quan & Logistics'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
