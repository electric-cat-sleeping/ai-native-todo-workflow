"""Generate the AI-native workflow diagram as a self-contained SVG.

Run from the repository root:
    python scripts/make_workflow.py
"""

from __future__ import annotations

from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "images" / "workflow.svg"

WIDTH = 1600
HEIGHT = 1800

STAGES = [
    {
        "number": "01",
        "code": "DEFINE",
        "title": "需求分析与契约化",
        "desc": ["把模糊需求写成", "可验证的契约"],
        "tag": "契约先行",
        "ai": [
            "追问边界、隐含约束与反例",
            "起草 Given-When-Then 验收标准",
            "提出数据 Schema 与验证策略",
            "生成测试清单与人工审查点",
        ],
        "human": [
            "确认问题与非目标",
            "拒绝不可验证的描述",
            "G1：签字接受验收标准",
            "承担最终验收责任",
        ],
        "artifacts": ["GitHub Issue（GWT）", "docs/Requirements.md", "prompt_contract.md"],
        "gate": "G1 · 验收标准签字",
    },
    {
        "number": "02",
        "code": "PROTOTYPE",
        "title": "原型与设计",
        "desc": ["把方向快速做成", "可点击的原型"],
        "tag": "先试错，再投入",
        "ai": [
            "生成 2–3 个可点击原型",
            "比较信息架构与状态",
            "输出设计 tokens 与交互",
            "给出可访问性建议",
        ],
        "human": [
            "选择方向与品牌气质",
            "检查可读性与可访问性",
            "判断原型是否值得投入",
            "G2：确认进入实现",
        ],
        "artifacts": ["界面原型与截图", "设计 tokens", "原型方案备注"],
        "gate": "G2 · 原型值得实现",
    },
    {
        "number": "03",
        "code": "BUILD",
        "title": "实现",
        "desc": ["在 VS Code 中", "与 Codex 小步共创"],
        "tag": "人类逐段 review",
        "ai": [
            "先复述计划再修改",
            "实现功能并补边界测试",
            "解释 diff 与未验证风险",
            "保持纯函数与可测试性",
        ],
        "human": [
            "确认文件范围与接口",
            "逐段 review 代码与测试",
            "拒绝盲目合并",
            "G3：本地 diff 可审",
        ],
        "artifacts": ["src/ · tests/", "失败测试 → 修复提交", "本地可运行构建"],
        "gate": "G3 · 本地 diff 可审",
    },
    {
        "number": "04",
        "code": "COLLABORATE",
        "title": "版本控制与协作",
        "desc": ["用 Git 与 PR", "留下决策轨迹"],
        "tag": "一分支一主题",
        "ai": [
            "建议小步提交粒度",
            "生成 Conventional Commit",
            "生成 PR 摘要与风险",
            "披露 AI 贡献比例",
        ],
        "human": [
            "创建 feat/* 特性分支",
            "审 PR，检查测试证据",
            "维护提交可读性",
            "G4：人工批准后合并",
        ],
        "artifacts": ["Conventional Commits", "Feature Branch / PR", "AI 贡献声明"],
        "gate": "G4 · 人工批准合并",
    },
    {
        "number": "05",
        "code": "VERIFY",
        "title": "测试与质量保障",
        "desc": ["用测试与 CI", "把证据变成门禁"],
        "tag": "证据放行",
        "ai": [
            "生成边界与失败用例",
            "分析 CI 红灯根因",
            "给出最小修复方案",
            "更新测试与证据",
        ],
        "human": [
            "判断测试是否真的有效",
            "处理剩余风险与例外",
            "G5：CI 绿灯 + 人工验收",
            "决定是否发布与复盘",
        ],
        "artifacts": ["Vitest 50 tests", "GitHub Actions", "TestReport / 运行链接"],
        "gate": "G5 · CI 绿灯 + 验收",
    },
]


def svg_text(
    x: float,
    y: float,
    value: str,
    *,
    size: float = 18,
    fill: str = "#26332B",
    weight: int = 400,
    family: str = "sans",
    anchor: str = "start",
    letter_spacing: float | None = None,
    opacity: float | None = None,
) -> str:
    attrs = [
        f'x="{x}"',
        f'y="{y}"',
        f'font-size="{size}"',
        f'fill="{fill}"',
        f'font-weight="{weight}"',
        f'text-anchor="{anchor}"',
    ]
    if family == "serif":
        attrs.append('class="serif"')
    if letter_spacing is not None:
        attrs.append(f'letter-spacing="{letter_spacing}"')
    if opacity is not None:
        attrs.append(f'opacity="{opacity}"')
    return f'<text {" ".join(attrs)}>{escape(value)}</text>'


def bullet(x: float, y: float, color: str) -> str:
    return f'<circle cx="{x}" cy="{y - 6}" r="3.2" fill="{color}"/>'


def make_svg() -> str:
    parts: list[str] = []
    parts.append(
        f'''<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="workflow-title workflow-desc">
  <title id="workflow-title">AI 原生软件工程工作流</title>
  <desc id="workflow-desc">从需求契约、原型、实现、版本协作到测试质量门的五阶段闭环流程，标出 AI 助手的职责与人类工程师的审核决策点。</desc>
  <defs>
    <style>
      text {{ font-family: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif; }}
      .serif {{ font-family: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif; }}
      .stage-title {{ font-family: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif; }}
    </style>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8F3E8"/>
      <stop offset="1" stop-color="#EDE4D2"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#F2CE8C" stop-opacity=".62"/>
      <stop offset="1" stop-color="#F2CE8C" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sageGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#7FA58E" stop-opacity=".42"/>
      <stop offset="1" stop-color="#7FA58E" stop-opacity="0"/>
    </radialGradient>
    <filter id="cardShadow" x="-8%" y="-10%" width="118%" height="130%">
      <feDropShadow dx="0" dy="5" stdDeviation="8" flood-color="#4D432D" flood-opacity=".08"/>
    </filter>
    <marker id="arrowSage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#A89B84"/>
    </marker>
    <marker id="arrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#C7795D"/>
    </marker>
  </defs>

  <rect width="{WIDTH}" height="{HEIGHT}" fill="url(#paper)"/>
  <circle cx="1460" cy="70" r="340" fill="url(#sunGlow)"/>
  <circle cx="90" cy="1660" r="390" fill="url(#sageGlow)"/>
  <circle cx="1488" cy="330" r="200" fill="none" stroke="#DDD0B7" stroke-width="1.2" opacity=".7"/>
  <circle cx="1488" cy="330" r="238" fill="none" stroke="#E6DBC7" stroke-width="1" opacity=".65"/>
'''
    )

    # Header
    parts.append(
        svg_text(80, 72, "PROMPT AS CONTRACT  ·  EVIDENCE AS GATE", size=15, fill="#9E5B41", weight=700, letter_spacing=2.4)
    )
    parts.append(svg_text(80, 145, "AI 原生软件工程工作流", size=58, fill="#22342B", weight=600, family="serif"))
    parts.append(
        svg_text(
            80,
            194,
            "把模糊需求变成可验证的契约；让 AI 加速，让人类决定，让证据放行。",
            size=21,
            fill="#5F6D63",
        )
    )
    parts.append(svg_text(1520, 68, "实践项目 · 拾光清单（待办 Web 应用）", size=15, fill="#6A776D", anchor="end"))

    # Legend
    legend_y = 88
    legend = [
        (1112, "#436554", "AI 行动"),
        (1232, "#BE6A4F", "人类决策"),
        (1367, "#B98A3D", "质量门禁"),
    ]
    for x, color, label in legend:
        parts.append(f'<circle cx="{x}" cy="{legend_y - 6}" r="7" fill="{color}"/>')
        parts.append(svg_text(x + 17, legend_y, label, size=16, fill="#5F6D63"))

    # Column header band
    parts.append('<rect x="80" y="242" width="1440" height="56" rx="16" fill="#22342B"/>')
    parts.append(svg_text(102, 278, "阶段", size=19, fill="#F1EADA", weight=600))
    parts.append(svg_text(352, 278, "AI 的职责与产出", size=19, fill="#F1EADA", weight=600))
    parts.append(svg_text(782, 278, "人类审核 / 决策点", size=19, fill="#F1EADA", weight=600))
    parts.append(svg_text(1212, 278, "工件与门禁", size=19, fill="#F1EADA", weight=600))

    row_start = 330
    row_height = 220
    row_gap = 22
    col_x = {"stage": 80, "ai": 330, "human": 760, "artifact": 1190}
    col_w = {"stage": 220, "ai": 400, "human": 400, "artifact": 330}

    for index, stage in enumerate(STAGES):
        y = row_start + index * (row_height + row_gap)

        # Stage block
        parts.append(
            f'<rect x="{col_x["stage"]}" y="{y}" width="{col_w["stage"]}" height="{row_height}" rx="18" fill="#23362C" filter="url(#cardShadow)"/>'
        )
        parts.append(svg_text(104, y + 46, f'{stage["number"]} / {stage["code"]}', size=14, fill="#D8A453", weight=700, letter_spacing=1.8))
        parts.append(
            f'<text x="104" y="{y + 93}" class="stage-title" font-size="23" font-weight="600" fill="#F3ECDB">{escape(stage["title"])}</text>'
        )
        parts.append(svg_text(104, y + 129, stage["desc"][0], size=14.5, fill="#BDCBBF"))
        parts.append(svg_text(104, y + 153, stage["desc"][1], size=14.5, fill="#BDCBBF"))
        chip_w = 106
        parts.append(
            f'<rect x="{col_x["stage"] + 20}" y="{y + 174}" width="{chip_w}" height="27" rx="13.5" fill="rgba(255,255,255,.08)" stroke="rgba(216,164,83,.35)"/>'
        )
        parts.append(svg_text(col_x["stage"] + 32, y + 192, stage["tag"], size=11.5, fill="#E7BE7A", weight=600))

        # AI card
        parts.append(
            f'<rect x="{col_x["ai"]}" y="{y}" width="{col_w["ai"]}" height="{row_height}" rx="18" fill="#E6F0E8" stroke="#A7C0AC" stroke-width="1.3" filter="url(#cardShadow)"/>'
        )
        parts.append(f'<circle cx="{col_x["ai"] + 28}" cy="{y + 29}" r="6" fill="#436554"/>')
        parts.append(svg_text(col_x["ai"] + 43, y + 35, "AI 行动", size=15, fill="#436554", weight=700, letter_spacing=0.8))
        for line_index, line in enumerate(stage["ai"]):
            line_y = y + 78 + line_index * 29
            parts.append(bullet(col_x["ai"] + 26, line_y, "#6F917C"))
            parts.append(svg_text(col_x["ai"] + 42, line_y, line, size=18, fill="#263D30"))

        # Human card
        parts.append(
            f'<rect x="{col_x["human"]}" y="{y}" width="{col_w["human"]}" height="{row_height}" rx="18" fill="#FAEAE2" stroke="#DFAE9B" stroke-width="1.3" filter="url(#cardShadow)"/>'
        )
        parts.append(f'<circle cx="{col_x["human"] + 28}" cy="{y + 29}" r="6" fill="#BE6A4F"/>')
        parts.append(svg_text(col_x["human"] + 43, y + 35, "人类决策", size=15, fill="#9C4B36", weight=700, letter_spacing=0.8))
        for line_index, line in enumerate(stage["human"]):
            line_y = y + 78 + line_index * 29
            parts.append(bullet(col_x["human"] + 26, line_y, "#C27A61"))
            parts.append(svg_text(col_x["human"] + 42, line_y, line, size=18, fill="#4A2E25"))

        # Artifact card
        parts.append(
            f'<rect x="{col_x["artifact"]}" y="{y}" width="{col_w["artifact"]}" height="{row_height}" rx="18" fill="#FFFDF8" stroke="#D8CDBA" stroke-width="1.3" filter="url(#cardShadow)"/>'
        )
        parts.append(f'<circle cx="{col_x["artifact"] + 28}" cy="{y + 29}" r="6" fill="#B98A3D"/>')
        parts.append(svg_text(col_x["artifact"] + 43, y + 35, "工件 / 证据", size=15, fill="#7B632E", weight=700, letter_spacing=0.8))
        for line_index, line in enumerate(stage["artifacts"]):
            line_y = y + 74 + line_index * 27
            parts.append(f'<rect x="{col_x["artifact"] + 22}" y="{line_y - 14}" width="5" height="5" rx="1" fill="#BBA57B"/>')
            parts.append(svg_text(col_x["artifact"] + 37, line_y, line, size=16.5, fill="#4C564D"))
        gate_y = y + 153
        parts.append(
            f'<rect x="{col_x["artifact"] + 16}" y="{gate_y}" width="{col_w["artifact"] - 32}" height="39" rx="11" fill="#F5E8CE" stroke="#D8B776" stroke-width="1.2"/>'
        )
        parts.append(
            svg_text(
                col_x["artifact"] + col_w["artifact"] / 2,
                gate_y + 26,
                "◆  " + stage["gate"],
                size=15.5,
                fill="#805716",
                weight=700,
                anchor="middle",
            )
        )

        # Stage-to-stage arrow
        if index < len(STAGES) - 1:
            arrow_x = col_x["stage"] + col_w["stage"] / 2
            arrow_start = y + row_height + 2
            arrow_end = y + row_height + row_gap - 2
            parts.append(
                f'<line x1="{arrow_x}" y1="{arrow_start}" x2="{arrow_x}" y2="{arrow_end}" stroke="#A99B84" stroke-width="2.5" marker-end="url(#arrowSage)"/>'
            )

    # Feedback loop panel
    panel_y = 1550
    parts.append('<rect x="80" y="1550" width="1440" height="160" rx="24" fill="#22342B" filter="url(#cardShadow)"/>')
    parts.append('<rect x="80" y="1550" width="7" height="160" rx="3.5" fill="#D8A453"/>')
    parts.append(svg_text(118, 1598, "闭环：测试失败与复盘都会回到契约", size=27, fill="#F5EDDB", weight=600, family="serif"))
    parts.append(
        svg_text(
            118,
            1640,
            "CI 红灯 / 人工审查不通过 → 补一个失败测试 → 回到实现；需求缺失 → 修改 Issue 的 Given-When-Then",
            size=17.5,
            fill="#C6D3C8",
        )
    )
    parts.append(
        svg_text(
            118,
            1674,
            "复盘沉淀 → 更新 prompt_contract.md 与 Issue 模板 → 下一轮从更清楚的契约开始",
            size=17.5,
            fill="#C6D3C8",
        )
    )
    parts.append('<circle cx="1410" cy="1634" r="40" fill="none" stroke="#D8A453" stroke-width="2" opacity=".8"/>')
    parts.append(
        '<path d="M 1428 1610 A 25 25 0 1 0 1434 1649" fill="none" stroke="#D8A453" stroke-width="4.5" stroke-linecap="round"/>'
    )
    parts.append('<path d="M 1425 1648 L 1438 1650 L 1431 1639 Z" fill="#D8A453"/>')
    parts.append(svg_text(1410, 1696, "LOOP", size=10.5, fill="#C9A364", weight=700, letter_spacing=2, anchor="middle"))

    # Dashed return path on the left
    parts.append(
        '<path d="M 80 1630 H 40 V 392 H 74" fill="none" stroke="#C7795D" stroke-width="2.2" stroke-dasharray="7 8" marker-end="url(#arrowCoral)"/>'
    )
    parts.append(
        '<text x="26" y="1010" fill="#B5684C" font-size="14" font-weight="600" letter-spacing="2" transform="rotate(-90 26 1010)">复盘 · 更新契约 · 进入下一轮</text>'
    )

    # Footer
    parts.append(
        svg_text(
            WIDTH / 2,
            1766,
            "人类承担最终责任  ·  AI 提出方案并加速  ·  证据决定能否合并",
            size=17,
            fill="#7A857B",
            anchor="middle",
        )
    )

    parts.append("</svg>")
    return "\n".join(parts)


if __name__ == "__main__":
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(make_svg(), encoding="utf-8")
    print(f"wrote {OUT}")
