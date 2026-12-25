import json
import re
from pathlib import Path

from bs4 import BeautifulSoup


ROOT = Path(__file__).resolve().parents[1]

DOMAINS = [
    {
        "id": "d1",
        "weight": 18,
        "title_en": "Solution Design and Architecture",
        "title_vi": "Thiết kế giải pháp và kiến trúc",
        "summary_en": "Decide how work is divided, select the simplest architecture, and choose a runtime that fits hard constraints.",
        "summary_vi": "Quyết định cách phân chia công việc, chọn kiến trúc đơn giản nhất và runtime phù hợp với ràng buộc cứng.",
    },
    {
        "id": "d2",
        "weight": 13,
        "title_en": "Claude Models, Prompting, and Context Engineering",
        "title_vi": "Model Claude, prompting và context engineering",
        "summary_en": "Choose models and prompting techniques, compose context economically, and control reasoning cost.",
        "summary_vi": "Chọn model và kỹ thuật prompting, thiết kế context tiết kiệm và kiểm soát chi phí reasoning.",
    },
    {
        "id": "d3",
        "weight": 21,
        "title_en": "Integration",
        "title_vi": "Tích hợp",
        "summary_en": "Connect tools and data safely, find the binding bottleneck, and keep production systems reliable.",
        "summary_vi": "Kết nối tool và dữ liệu an toàn, tìm nút thắt hiệu năng và duy trì độ tin cậy khi vận hành.",
    },
    {
        "id": "d4",
        "weight": 17,
        "title_en": "Evaluation, Testing, and Optimization",
        "title_vi": "Evaluation, testing và tối ưu hóa",
        "summary_en": "Measure outcomes, isolate failure causes, compare configurations, and control cost and latency.",
        "summary_vi": "Đo lường kết quả, cô lập nguyên nhân lỗi, so sánh cấu hình và kiểm soát chi phí/latency.",
    },
    {
        "id": "d5",
        "weight": 16,
        "title_en": "Governance, Safety, and Risk Management",
        "title_vi": "Quản trị, an toàn và quản lý rủi ro",
        "summary_en": "Place controls around the system, manage high-consequence risks, and preserve compliance evidence.",
        "summary_vi": "Đặt cơ chế kiểm soát quanh hệ thống, quản lý rủi ro hậu quả lớn và duy trì bằng chứng tuân thủ.",
    },
    {
        "id": "d6",
        "weight": 7,
        "title_en": "Stakeholder Communication and Lifecycle Management",
        "title_vi": "Giao tiếp stakeholder và quản lý vòng đời",
        "summary_en": "Make commitments traceable, record decisions, and hand systems over operationally.",
        "summary_vi": "Làm cho cam kết truy vết được, ghi lại quyết định và bàn giao hệ thống để vận hành.",
    },
    {
        "id": "d7",
        "weight": 8,
        "title_en": "Developer Productivity and Operational Enablement",
        "title_vi": "Năng suất developer và hỗ trợ vận hành",
        "summary_en": "Package repeatable workflows, configure development tools narrowly, and keep human accountability.",
        "summary_vi": "Đóng gói workflow có thể tái sử dụng, cấu hình công cụ phát triển ở phạm vi hẹp và giữ trách nhiệm của con người.",
    },
]


def clean_text(text):
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def extract_principles(html_path):
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")
    result = []
    for domain in DOMAINS:
        domain_articles = soup.select(f'article[id^="{domain["id"]}-p"]')
        for article in domain_articles:
            title = article.select_one("h4")
            body = article.select_one(".body")
            vi = article.select_one(".vi")
            if not title or not body or not vi:
                continue

            vi_title = vi.find("b")
            vi_title_text = clean_text(vi_title.get_text(" ", strip=True)).rstrip(". ").strip()
            vi_body = vi.get_text(" ", strip=True)
            if vi_title:
                vi_title.extract()
                vi_body = clean_text(vi.get_text(" ", strip=True))

            result.append({
                "id": article["id"],
                "domain": domain["id"],
                "number": int(re.search(r"-p(\d+)$", article["id"]).group(1)),
                "title": clean_text(title.get_text(" ", strip=True)),
                "body": clean_text(body.get_text(" ", strip=True)),
                "title_vi": vi_title_text,
                "body_vi": vi_body,
            })
    return result


def main():
    source_en = Path("/tmp/ccar-en.html")
    if not source_en.exists():
        raise SystemExit("Missing /tmp/ccar-en.html")

    principles = extract_principles(source_en)
    if len(principles) != 39:
        raise SystemExit(f"Expected 39 principles, found {len(principles)}")

    output = ROOT / "data" / "principles.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(
            {
                "exam": "CCAR-P",
                "source": "https://certprep.practica.asia/ccar-p/knowledge",
                "official_source": "Anthropic Partner Academy",
                "domains": DOMAINS,
                "principles": principles,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Wrote {len(principles)} principles to {output}")


if __name__ == "__main__":
    main()
