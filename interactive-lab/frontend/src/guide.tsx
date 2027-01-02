import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  CircleHelp,
  FolderOpen,
  Info,
  MousePointerClick,
  X,
} from "lucide-react";
import type { ScreenRect } from "./scene";
import "./styles/guide.css";

const tips = {
  files: "Mỗi thư mục là một lần huấn luyện. Mở một thư mục để xem kết quả.",
  compare: "Chọn “So sánh” để xem kết quả của hai Run cạnh nhau.",
  config: "Mở params.yaml của Run đã chọn rồi bấm “Đính kèm cấu hình”.",
};
type Topic = "desk" | keyof typeof tips;
const key = "lab.mlflow.quiz1.guide.v2";
function load() {
  try {
    return new Set<string>(
      (localStorage.getItem(key) || "").split(",").filter(Boolean),
    );
  } catch {
    return new Set<string>();
  }
}

export function useGuide(fresh: boolean) {
  const [seen] = useState(load);
  const [intro, setIntro] = useState(fresh && !seen.has("intro"));
  const [round, refresh] = useState(0);
  function remember(item: string) {
    if (seen.has(item)) return;
    seen.add(item);
    try {
      localStorage.setItem(key, [...seen].join(","));
    } catch {
      // Keep the in-memory preferences when browser storage is blocked.
    }
  }
  function dismiss(item: Topic | "pipeline" | "all") {
    remember(item);
    refresh((n) => n + 1);
  }
  function replayIntro() {
    for (const item of ["intro", "desk", "files", "compare", "config", "pipeline", "all"])
      seen.delete(item);
    try {
      localStorage.setItem(key, [...seen].join(","));
    } catch {
      // Keep the in-memory preferences when browser storage is blocked.
    }
    setIntro(true);
    refresh((n) => n + 1);
  }
  useEffect(() => {
    if (!intro) remember("intro");
  }, [intro]);
  return {
    intro,
    round,
    seen,
    remember,
    dismiss,
    read: () => setIntro(false),
    replayIntro,
  };
}
type Guide = ReturnType<typeof useGuide>;

function Project() {
  return (
    <>
      <p>
        Bạn là <strong>ML Engineer</strong> phụ trách mô hình phát hiện lỗi sản
        phẩm qua ảnh chụp trên dây chuyền.
      </p>
      <p>
        Nhóm dùng DVC để quản lý dữ liệu và pipeline. Mỗi lần huấn luyện, nhóm
        lưu cấu hình và kết quả vào một thư mục riêng.
      </p>
      <div className="project-path row">
        <FolderOpen size={20} />
        <code>anomaly-detector/</code>
      </div>
    </>
  );
}

export function Intro({ onRead }: { onRead: () => void }) {
  return (
    <div className="scroll intro">
      <h1>Quản lý thí nghiệm</h1>
      <Project />
      <button className="primary" onClick={onRead}>
        <i aria-hidden /> Xem tin nhắn mới <ArrowRight size={18} />
      </button>
    </div>
  );
}

export function Tip({
  topic,
  guide,
  target,
}: {
  topic: Topic;
  guide: Guide;
  target?: ScreenRect;
}) {
  const [visible] = useState(
    () => !guide.seen.has("all") && !guide.seen.has(topic),
  );
  useEffect(() => {
    if (!visible) return;
    guide.remember(topic);
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || document.querySelector('[role="dialog"]'))
        return;
      event.preventDefault();
      guide.dismiss(topic);
    }
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [visible, topic, guide]);
  if (!visible) return null;
  const center = target ? target.left + target.width / 2 : 0;
  const maxWidth = target ? Math.min(280, target.canvasWidth - 24) : 280;
  const left = target
    ? Math.max(
        12,
        Math.min(center - maxWidth / 2, target.canvasWidth - maxWidth - 12),
      )
    : 12;
  const position =
    topic === "desk" && target
      ? ({
          "--tip-left": left + "px",
          "--tip-y": Math.max(16, target.top - 10) + "px",
          "--hand-left": Math.max(14, center - left - 12) + "px",
        } as CSSProperties)
      : undefined;
  return (
    <div
      className={topic === "desk" ? "guide-tip guide-tip-desk" : "guide-tip"}
      style={position}
      role="note"
      aria-label="Gợi ý thao tác"
    >
      {topic === "desk" ? (
        <span>
          <FolderOpen size={18} />
          <span className="guide-copy">
            Bấm vào <code>outputs/</code> trên bàn để xem các Run.
          </span>
        </span>
      ) : (
        <span>
          <Info size={16} />
          {tips[topic]}
        </span>
      )}
      {topic === "desk" && (
        <MousePointerClick className="guide-hand" size={26} aria-hidden />
      )}
      <button
        aria-label="Đóng gợi ý"
        title="Bỏ qua gợi ý"
        onClick={() => guide.dismiss(topic)}
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function GuideHelp({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label="Hướng dẫn Quiz 1" title="Hướng dẫn Quiz 1">
        <CircleHelp size={20} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content
          className="confirm-dialog guide-help"
          aria-describedby={undefined}
        >
          <div className="row">
            <Dialog.Title>Quản lý thí nghiệm</Dialog.Title>
            <Dialog.Close className="end" aria-label="Đóng hướng dẫn">
              <X size={18} />
            </Dialog.Close>
          </div>
          <Project />
          <h3>Thao tác trong Workspace</h3>
          <p>
            Mở một Run trong <code>outputs/</code>. Dùng “So sánh” để đối chiếu
            hai tệp <code>metrics.json</code>.
          </p>
          <p>
            Chọn Run làm ứng viên, đính kèm <code>params.yaml</code> rồi xem lại
            trước khi gửi.
          </p>
          <Dialog.Close className="primary" onClick={onReplayIntro}>
            Xem lại giới thiệu
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
