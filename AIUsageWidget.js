// AI使用量ウィジェット (Scriptable)
// usage.json を GitHub の公開リポジトリから読みます。
// 取得できない場合はサンプル表示になります。

const DATA_URL =
  "https://raw.githubusercontent.com/TokyoStreetPix/ai-usage-widget/main/usage.json";

let data = null;
try {
  const req = new Request(`${DATA_URL}?t=${Date.now()}`);
  data = await req.loadJSON();
} catch (e) {
  data = {
    updated_at: "サンプル表示",
    items: [
      { label: "Muse", percent: 1, detail: "週上限" },
      { label: "Claude", percent: null, detail: "本日 入力19,058 / 出力26 tokens" },
      { label: "GPT", percent: 0, detail: "30日枠" },
      { label: "Gemini", percent: 1, detail: "週上限" },
    ],
  };
}

const widget = new ListWidget();
widget.backgroundColor = new Color("#1c1c1e");
widget.setPadding(12, 16, 12, 16);

const title = widget.addText("AI使用量");
title.font = Font.boldSystemFont(15);
title.textColor = Color.white();

widget.addSpacer(6);

for (const item of data.items) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const label = row.addText(item.label);
  label.font = Font.systemFont(13);
  label.textColor = Color.white();

  row.addSpacer();

  const value = row.addText(item.percent == null ? "—" : `${item.percent}%`);
  value.font = Font.boldSystemFont(13);
  value.textColor = new Color("#ffd60a");

  widget.addSpacer(3);

  // バー
  const barBg = widget.addStack();
  barBg.backgroundColor = new Color("#3a3a3c");
  barBg.cornerRadius = 3;
  barBg.size = new Size(0, 6);
  if (item.percent != null && item.percent > 0) {
    const bar = barBg.addStack();
    bar.backgroundColor = new Color("#ffd60a");
    bar.cornerRadius = 3;
    // 幅はウィジェット幅に対する割合の目安 (中サイズ想定 320pt)
    bar.size = new Size(Math.max(6, 288 * Math.min(item.percent, 100) / 100), 6);
  }

  widget.addSpacer(2);
  const detail = widget.addText(item.detail);
  detail.font = Font.systemFont(10);
  detail.textColor = new Color("#aeaeb2");

  widget.addSpacer(6);
}

const updated = widget.addText(`更新: ${data.updated_at}`);
updated.font = Font.systemFont(9);
updated.textColor = new Color("#8e8e93");

// 30分後に再読み込みを希望
widget.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
