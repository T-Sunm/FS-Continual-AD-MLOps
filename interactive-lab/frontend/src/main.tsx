import { Pipeline } from "./Pipeline";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ChevronRight,
  FileCode,
  X,
  Paperclip,
  Columns2,
  ArrowRight,
  Folder,
  FolderOpen,
  Maximize,
  Minimize,
  Minus,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Send,
  Star,
  Search,
  Check,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Action, Avatar, Header, PanelDrawer } from "./ui";
import "./styles/app.css";

import "./styles/before.css";
import { Intro, GuideHelp, Tip, useGuide } from "./guide";
import type { ScreenRect } from "./scene";
type Doc = { run: string; name: "metrics.json" | "params.yaml" };
type Draft = {
  view: "lab" | "files" | "pipeline";
  editors: Doc[];
  pins: string[];
  candidate: string;
  attachment: string;
  notes: string;
  message: string;
  review: boolean;
  mission: boolean;
};
type Session = {
  attempt_id: string;
  revision: number;
  draft: Draft;
  runs: Record<string, Record<Doc["name"], Record<string, string | number>>>;
  scenario: { dataset: string; max_fpr: number };
  result: "accepted" | "attachment" | "dataset" | "fpr" | "recall" | null;
};
function Lab({
  open,
  children,
  guideTarget,
  target,
  onTargetBounds,
}: {
  open?: () => void;
  children: React.ReactNode;
  guideTarget: boolean;
  target?: ScreenRect;
  onTargetBounds: (bounds: ScreenRect) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, zoom] = useState(1);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let alive = true;
    import("./scene")
      .then(({ desk }) => {
        if (alive && ref.current) cleanup = desk(ref.current, onTargetBounds);
      })
      .catch(() => setFallback(true));
    return () => {
      alive = false;
      cleanup?.();
    };
  }, []);
  return (
    <section className="scene">
      <div className="desk" style={{ transform: "scale(" + scale + ")" }}>
        {fallback ? (
          open && (
            <button className="outputs-fallback" onClick={open}>
              <FolderOpen size={24} />
              outputs/
            </button>
          )
        ) : (
          <>
            <canvas ref={ref} />
            {open && target && (
              <button
                className="outputs-hitbox"
                data-guided={guideTarget || undefined}
                aria-label="Mở thư mục outputs trên bàn làm việc"
                style={{
                  left: target.left,
                  top: target.top,
                  width: target.width,
                  height: target.height,
                }}
                onClick={open}
              />
            )}
          </>
        )}
      </div>
      {children}
      <div className="zoom">
        <Action label="Đặt lại góc nhìn" onClick={() => zoom(1)}>
          <RotateCcw />
        </Action>
        <Action
          label="Thu nhỏ"
          disabled={scale <= 0.71}
          onClick={() => zoom(scale - 0.15)}
        >
          <Minus />
        </Action>
        <Action
          label="Phóng to"
          disabled={scale >= 1.44}
          onClick={() => zoom(scale + 0.15)}
        >
          <Plus />
        </Action>
      </div>
    </section>
  );
}

function Files({
  session,
  pins,
  pin,
  open,
}: {
  session: Session;
  pins: string[];
  pin: (pins: string[]) => void;
  open: (label: string) => void;
}) {
  const [query, search] = useState("");

  const [only, filter] = useState(false);
  const labels = Object.keys(session.runs).filter(
    (k) =>
      k.includes(query.trim().toLowerCase()) && (!only || pins.includes(k)),
  );
  return (
    <section className="files">
      <div className="row path">
        <span>anomaly-detector</span>
        <ChevronRight />
        outputs
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Tìm trong outputs"
            placeholder="Tìm trong outputs"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="row">
        <h1>outputs/</h1>
        {labels.length} thư mục
        <button
          className="outline end"
          aria-pressed={only}
          onClick={() => filter(!only)}
        >
          <Star />
          Đã ghim
        </button>
      </div>
      <div className="row headings">
        Tên<span className="end">Ghim</span>
      </div>
      {labels.map((k) => (
        <div key={k} className="row file">
          <button onClick={() => open(k)}>
            <Folder />
            <code>{k}</code>
            <ChevronRight />
          </button>
          <Action
            label={(pins.includes(k) ? "Bỏ ghim " : "Ghim ") + k}
            aria-pressed={pins.includes(k)}
            onClick={() =>
              pin(
                pins.includes(k) ? pins.filter((id) => id !== k) : [...pins, k],
              )
            }
          >
            <Star />
          </Action>
        </div>
      ))}
      {!labels.length && <p>Không có thư mục phù hợp.</p>}
    </section>
  );
}

async function request(action: string, body?: object): Promise<Session> {
  const response = await fetch("/api/before/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
function App() {
  const [session, setSession] = useState<Session>();
  const [error, fail] = useState("");
  useEffect(() => {
    request("session")
      .then(setSession)
      .catch(() =>
        fail("Chưa mở được lượt làm. Kiểm tra dịch vụ Lab và tải lại trang."),
      );
  }, []);
  if (!session) return <p className="files">{error || "Đang mở Phòng lab…"}</p>;
  return (
    <Workspace
      key={session.attempt_id}
      session={session}
      restart={setSession}
    />
  );
}
function Workspace({
  session,
  restart,
}: {
  session: Session;
  restart: (s: Session) => void;
}) {
  const [draft, setDraft] = useState(session.draft);
  const {
    view,
    editors,
    candidate,
    attachment,
    notes,
    review,
    mission: pipelineUnlocked,
  } = draft;
  const lab = view === "lab";
  const pipeline = view === "pipeline";
  const [result, show] = useState(session.result);
  const accepted = result === "accepted";
  const [hidden, collapse] = useState(false),
    [full, fullscreen] = useState(false),
    [dock, toggle] = useState(false);
  const [resetOpen, setResetOpen] = useState(false),
    [resetting, setResetting] = useState(false);
  const [busy, wait] = useState(false),
    [error, fail] = useState("");
  const [slot, setSlot] = useState<number | null>(null);
  const [highlight, mark] = useState("");
  const [deskTarget, setDeskTarget] = useState<ScreenRect>();
  const [drawerKey, closeDrawer] = useState(0);
  const pending = useRef(Promise.resolve()),
    revision = useRef(session.revision);
  const latest = useRef(draft);
  const guide = useGuide(lab && session.revision === 0);
  const topic =
    guide.intro || result || review
      ? null
      : lab
        ? "desk"
        : view !== "files"
          ? null
          : !editors.length
            ? "files"
            : candidate &&
                !attachment &&
                editors.some((e) => e.run === candidate)
              ? "config"
              : !candidate &&
                  editors.length === 1 &&
                  editors[0].name === "metrics.json"
                ? "compare"
                : null;
  const tip = topic && (topic !== "desk" || deskTarget) && (
    <Tip
      key={topic + guide.round}
      topic={topic}
      guide={guide}
      target={topic === "desk" ? deskTarget : undefined}
    />
  );
  function save(next: Draft, action = "progress") {
    pending.current = pending.current
      .then(async () => {
        if (action === "progress" && latest.current !== next) return;
        const saved = await request(action, {
          attempt_id: session.attempt_id,
          revision: revision.current,
          draft: next,
        });
        revision.current = saved.revision;
        fail("");
        if (action === "reset") restart(saved);
        if (action === "submit") {
          show(saved.result);
          setDraft(saved.draft);
          latest.current = saved.draft;
        }
      })
      .catch((e) =>
        fail(
          e.message === "409"
            ? "Lượt làm đã thay đổi. Hãy tải lại trang."
            : "Chưa lưu được. Kiểm tra kết nối rồi thử lại.",
        ),
      );
    return pending.current;
  }
  function change(fields: Partial<Draft>) {
    if (busy || resetting) return;
    const next = { ...latest.current, ...fields };
    latest.current = next;
    setDraft(next);
    save(next);
    if (
      next.candidate !== candidate || next.attachment !== attachment
    ) {
      show(null);
      mark("");
    }
  }
  function go(view: Draft["view"]) {
    if (view === draft.view) return;
    change({ view, mission: pipelineUnlocked || view === "pipeline" });
    fullscreen(false);
    collapse(false);
    setSlot(null);
  }
  async function resetAttempt() {
    setResetting(true);
    await save(draft, "reset");
    setResetting(false);
  }
  async function verify() {
    wait(true);
    await save(draft, "submit");
    wait(false);
  }
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector('[role="dialog"]')
      ) {
        setSlot(null);
        fullscreen(false);
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  function open(run: string, name: Doc["name"] = "metrics.json", index = 0) {
    const next = editors.slice();
    next[index] = { run, name };
    change({ view: "files", editors: next });
    setSlot(null);
    mark("");
    closeDrawer((n) => n + 1);
  }
  function openConfig(run: string) {
    change({
      view: "files",
      editors: [
        { run: candidate || run, name: "metrics.json" },
        { run, name: "params.yaml" },
      ],
    });
    mark("");
    closeDrawer((n) => n + 1);
  }
  function evidence() {
    if (!result || accepted) return;
    const config = result === "attachment";
    const run = config ? attachment : candidate;
    if (config) {
      openConfig(run);
      return;
    }
    open(
      run,
      "metrics.json",
      Math.max(
        0,
        editors.findIndex((f) => f.run === run),
      ),
    );
    mark(result);
  }
  const feedback = {
    dataset:
      "Kết quả này dùng bộ dữ liệu khác. Em kiểm tra lại phiên bản dataset nhé.",
    fpr: "Tỉ lệ báo động giả vượt 10%. Em xem lại FPR trước khi chọn nhé.",
    recall:
      "Có Run khác đạt Recall cao hơn và vẫn thỏa cả hai điều kiện. Em so sánh lại nhé.",
    attachment:
      "Tệp cấu hình thuộc một Run khác. Em đính kèm đúng cấu hình của ứng viên nhé.",
    accepted: "Anh nhận được cấu hình rồi. Run này đạt yêu cầu của bên QC.",
  };
  const title = pipeline
    ? "Ghi kết quả huấn luyện"
    : accepted
      ? "Đã chấp nhận"
      : result
        ? "Cần điều chỉnh"
        : "Chọn mô hình cho QC";
  const panel = guide.intro ? (
    <Intro onRead={guide.read} />
  ) : (
    <div className="panel" key={view}>
      <div className="scroll">
        {pipeline && (
          <button className="mission-back" onClick={() => go("files")}>
            <ArrowLeft size={18} />
            Chọn mô hình cho QC
          </button>
        )}
        <div className="row title">
          {lab && !result ? (
            <strong>
              <i />
              Tin nhắn mới
            </strong>
          ) : (
            <h2>{title}</h2>
          )}
          <Action
            className="end fold"
            label="Thu gọn nhiệm vụ"
            onClick={() => collapse(true)}
          >
            <PanelLeftClose />
          </Action>
        </div>
        <div className="person row">
          <Avatar />
          <div>
            <h2>Trưởng nhóm ML</h2>
          </div>
          <time className="end">{pipeline ? "09:20" : "09:15"}</time>
        </div>

        {pipeline ? (
          <p>
            Đợt tới nhóm sẽ thử thêm nhiều cấu hình. Mở từng thư mục để so sánh
            như vừa rồi sẽ mất khá nhiều thời gian. Em thêm MLflow vào pipeline
            để mỗi lần chạy đều lưu lại cấu hình, kết quả và phiên bản dữ liệu nhé.
          </p>
        ) : result ? (
          <div role="status">
            <p>{feedback[result]}</p>
            {!accepted && (
              <button className="warn" onClick={evidence}>
                {result === "attachment"
                  ? attachment + "/params.yaml"
                  : candidate +
                    " · " +
                    result.toUpperCase() +
                    " " +
                    (result === "dataset"
                      ? session.runs[candidate]["metrics.json"].dataset
                      : Number(
                          session.runs[candidate]["metrics.json"][result],
                        ).toLocaleString("vi-VN", {
                          style: "percent",
                          maximumFractionDigits: 2,
                        }))}
                <ChevronRight />
              </button>
            )}
          </div>
        ) : (
          <>
            <details open={lab}>
              <summary>{lab ? "Yêu cầu của nhóm" : "Xem tin nhắn"}</summary>
              <p>
                Bên QC muốn chạy thử mô hình trên bộ ảnh{" "}
                {session.scenario.dataset}. Em xem kết quả trong{" "}
                <code>outputs/</code>, chọn Run phát hiện được nhiều sản phẩm
                lỗi nhất mà tỷ lệ báo nhầm không vượt quá{" "}
                {session.scenario.max_fpr * 100}%. Gửi anh tên Run kèm tệp cấu
                hình để anh chạy lại nhé.
              </p>
            </details>
            <section>
              <h3>Yêu cầu từ QC</h3>
              <dl>
                {[
                  ["Dataset", session?.scenario.dataset ?? "…"],
                  ["Recall", "Cao nhất"],
                  [
                    "FPR",
                    session ? "≤ " + session.scenario.max_fpr * 100 + "%" : "…",
                  ],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </>
        )}
        {!pipeline && (
          <section className="handover-state">
            <h3>
              {accepted
                ? "Đã bàn giao"
                : candidate
                  ? "Bản nháp bàn giao"
                  : "Cần bàn giao"}
            </h3>
            {candidate ? (
              <div className="handover-candidate">
                <code>{candidate}</code>
                {!accepted && !review && (
                  <Action
                    label="Bỏ chọn Run ứng viên"
                    onClick={() => change({ candidate: "", attachment: "" })}
                  >
                    <X />
                  </Action>
                )}
              </div>
            ) : (
              <p className="hint">
                Tên Run và tệp cấu hình <code>params.yaml</code> của Run đó.
              </p>
            )}
            {attachment && (
              <div className="attachment-row">
                <button
                  className="attachment"
                  onClick={() => openConfig(attachment)}
                >
                  <Paperclip size={16} />
                  {attachment}/params.yaml
                </button>
                {!accepted && !review && (
                  <Action
                    label="Gỡ cấu hình"
                    onClick={() => change({ attachment: "" })}
                  >
                    <X />
                  </Action>
                )}
              </div>
            )}
            {candidate && candidate !== attachment && !lab && (
              <button className="outline" onClick={() => openConfig(candidate)}>
                Mở params.yaml của {candidate}
              </button>
            )}
          </section>
        )}
      </div>
      {!pipeline && (!lab || accepted) && (
        <footer>
          {accepted ? (
            <button
              className="primary"
              onClick={() => go("pipeline")}
            >
              {pipelineUnlocked ? "Tiếp tục nhiệm vụ" : "Nhận nhiệm vụ tiếp theo"}
              <ArrowRight />
            </button>
          ) : review ? (
            <Dialog.Root
              open
              onOpenChange={(open) => {
                if (!open) change({ review: false });
              }}
            >
              <Dialog.Portal>
                <Dialog.Overlay className="veil" />
                <Dialog.Content className="confirm-dialog handover-dialog">
                  <Dialog.Title>Xác nhận bàn giao</Dialog.Title>
                  <Dialog.Description>
                    Kiểm tra Run và tệp cấu hình trước khi gửi cho trưởng nhóm.
                  </Dialog.Description>
                  <div className="handover-summary">
                    <div>
                      <span>Run ứng viên</span>
                      <code>{candidate}</code>
                    </div>
                    <div>
                      <span>Dataset</span>
                      <b>{session.runs[candidate]["metrics.json"].dataset}</b>
                    </div>
                    <div>
                      <span>Recall</span>
                      <b>
                        {Number(
                          session.runs[candidate]["metrics.json"].recall,
                        ).toLocaleString("vi-VN", {
                          style: "percent",
                          maximumFractionDigits: 1,
                        })}
                      </b>
                    </div>
                    <div>
                      <span>FPR</span>
                      <b>
                        {Number(
                          session.runs[candidate]["metrics.json"].fpr,
                        ).toLocaleString("vi-VN", {
                          style: "percent",
                          maximumFractionDigits: 1,
                        })}
                      </b>
                    </div>
                    <div className="handover-file">
                      <span>Cấu hình</span>
                      <code>{attachment}/params.yaml</code>
                    </div>
                  </div>
                  <div className="confirm-actions">
                    <Dialog.Close asChild>
                      <button className="outline">Quay lại chỉnh sửa</button>
                    </Dialog.Close>
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={verify}
                    >
                      <Send />
                      {busy ? "Đang gửi…" : "Gửi cho trưởng nhóm"}
                    </button>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          ) : (
            <button
              className="primary"
              disabled={!candidate || !attachment}
              onClick={() => change({ review: true })}
            >
              Xem lại bàn giao
              <ChevronRight />
            </button>
          )}
        </footer>
      )}
    </div>
  );
  return (
    <>
      {!full && (
        <Header
          intro={guide.intro}
          help={
            !guide.intro && (
              <GuideHelp
                onReplayIntro={() => {
                  go("lab");
                  guide.replayIntro();
                }}
              />
            )
          }
          lab={lab}
          tool="MLflow"
          quiz={1}
          total={3}
          drawer={
            !lab && <PanelDrawer key={view + drawerKey}>{panel}</PanelDrawer>
          }
          onChange={(isLab) => {
            if (isLab !== lab) go(isLab ? "lab" : pipelineUnlocked ? "pipeline" : "files");
          }}
        />
      )}

      {error && (
        <div className="row" role="alert">
          {error}
          <button onClick={() => save(draft)}>Thử lưu lại</button>
        </div>
      )}
      <main className={lab ? "brief" : pipeline ? "tracking" : pipelineUnlocked ? "revisit" : ""}>
        {!full && (
          <aside className={hidden ? "rail" : ""}>
            {hidden ? (
              <Action label="Mở nhiệm vụ" onClick={() => collapse(false)}>
                <PanelLeftOpen />
              </Action>
            ) : (
              panel
            )}
          </aside>
        )}
        {lab && <div className="mobile-brief">{panel}</div>}
        <article>
          {lab && (
            <Lab
              open={guide.intro ? undefined : () => go("files")}
              guideTarget={topic === "desk"}
              target={deskTarget}
              onTargetBounds={setDeskTarget}
            >
              {tip}
            </Lab>
          )}
          {!lab && (
            <div className="toolbar row">
              <button
                className={pipeline && !full && !hidden ? "compact-back" : ""}
                onClick={() => go(pipeline ? "files" : "lab")}
              >
                <ArrowLeft />
                {pipeline ? "Chọn mô hình cho QC" : "Phòng lab"}
              </button>

              {view === "files" && editors.length > 0 && (
                <>
                  <button
                    onClick={() => {
                      change({ editors: [] });
                      setSlot(null);
                    }}
                  >
                    <FolderOpen />
                    outputs/
                  </button>
                  <button
                    className="outline"
                    onClick={() => {
                      if (topic === "compare") guide.dismiss("compare");
                      setSlot(editors.length === 1 ? 1 : 0);
                    }}
                  >
                    <Columns2 />
                    {editors.length === 1 ? "So sánh" : "Đổi Run"}
                  </button>
                </>
              )}
              <span className="end" />
              <Dialog.Root open={resetOpen} onOpenChange={setResetOpen}>
                <Dialog.Trigger asChild>
                  <button
                    className="reset-button"
                    aria-label="Đặt lại lượt"
                    title="Đặt lại lượt"
                    disabled={!session || busy || resetting}
                  >
                    <RotateCcw />
                    <span className="reset-label">Đặt lại lượt</span>
                  </button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="veil" />
                  <Dialog.Content className="confirm-dialog">
                    <Dialog.Title>Đặt lại lượt Quiz 1?</Dialog.Title>
                    <Dialog.Description>
                      Lượt hiện tại và Run đang chọn sẽ được thay bằng một lượt
                      thực hành mới. Ghi chú hiện tại cũng sẽ bị xóa.
                    </Dialog.Description>
                    {error && (
                      <p role="alert">Chưa tạo được lượt mới. Hãy thử lại.</p>
                    )}
                    <div className="confirm-actions">
                      <Dialog.Close asChild>
                        <button className="outline" disabled={resetting}>
                          Hủy
                        </button>
                      </Dialog.Close>
                      <button
                        className="reset-confirm"
                        disabled={resetting}
                        onClick={resetAttempt}
                      >
                        {resetting ? "Đang tạo lượt mới…" : "Đặt lại lượt"}
                      </button>
                    </div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
              <Action
                label={full ? "Thu về" : "Mở rộng"}
                onClick={() => fullscreen(!full)}
              >
                {full ? <Minimize /> : <Maximize />}
              </Action>
            </div>
          )}

          {!lab && tip}
          {view === "files" && !editors.length && (
            <div className="browser">
              <Files
                session={session}
                pins={draft.pins}
                pin={(pins) => change({ pins })}
                open={(run) => open(run)}
              />
            </div>
          )}
          {view === "files" && editors.length > 0 && (
            <div className="editors">
              {editors.map(({ run, name }, i) => {
                const metrics = name === "metrics.json",
                  selected = candidate === run;
                const entries = Object.entries(session.runs[run][name]);
                return (
                  <section className="editor" key={i}>
                    <div className="row run">
                      <button onClick={() => setSlot(i)}>
                        <FolderOpen />
                        {run}
                        <ChevronRight />
                      </button>
                      {selected && (!i || editors[0].run !== run) && (
                        <span
                          className={accepted ? "chosen submitted" : "chosen"}
                        >
                          {accepted ? "Đã bàn giao" : "Đang chọn"}
                        </span>
                      )}
                      <Action
                        className="end"
                        label={"Đóng " + run}
                        onClick={() => {
                          change({
                            editors: editors.filter((_, j) => j !== i),
                          });
                          mark("");
                        }}
                      >
                        <X />
                      </Action>
                    </div>
                    <div className="row tabs">
                      {(["metrics.json", "params.yaml"] as const).map(
                        (file) => (
                          <button
                            key={file}
                            aria-pressed={file === name}
                            onClick={() => open(run, file, i)}
                          >
                            <FileCode />
                            {file}
                          </button>
                        ),
                      )}
                    </div>
                    <div className="source">
                      {metrics && <code>{"{"}</code>}
                      {entries.map(([k, v], j) => (
                        <code
                          className={
                            run === candidate && metrics && highlight === k
                              ? "evidence"
                              : ""
                          }
                          key={k}
                        >
                          <span>{metrics ? '  "' + k + '"' : k}</span>:{" "}
                          <b>{metrics ? JSON.stringify(v) : v}</b>
                          {metrics && j < entries.length - 1 ? "," : ""}
                        </code>
                      ))}
                      {metrics && <code>{"}"}</code>}
                    </div>
                    {!accepted && !review && (
                      <div className="editor-actions">
                        <button
                          className="outline"
                          aria-pressed={metrics ? selected : attachment === run}
                          onClick={() =>
                            metrics
                              ? change({
                                  candidate: selected ? "" : run,
                                  attachment: selected
                                    ? ""
                                    : attachment === run
                                      ? run
                                      : "",
                                  review: false,
                                })
                              : change({
                                  attachment: attachment === run ? "" : run,
                                  review: false,
                                })
                          }
                        >
                          {metrics ? (
                            selected ? (
                              <X />
                            ) : (
                              <Check />
                            )
                          ) : attachment === run ? (
                            <X />
                          ) : (
                            <Paperclip />
                          )}
                          {metrics
                            ? selected
                              ? "Bỏ chọn"
                              : "Chọn làm ứng viên"
                            : attachment === run
                              ? "Gỡ tệp"
                              : "Đính kèm cấu hình"}
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
          <Dialog.Root
            open={slot !== null}
            onOpenChange={(v) => {
              if (!v) setSlot(null);
            }}
          >
            <Dialog.Portal>
              <Dialog.Overlay className="veil" />
              <Dialog.Content
                className="sheet explorer"
                aria-describedby={undefined}
              >
                <Dialog.Title>
                  {slot === 1 ? "Chọn Run bên phải" : "Mở tệp từ outputs/"}
                </Dialog.Title>
                <Dialog.Close className="close" aria-label="Đóng">
                  <X />
                </Dialog.Close>
                {Object.keys(session.runs).map((run) => (
                  <details key={run} open={run === editors[slot ?? 0]?.run}>
                    <summary>{run}</summary>
                    {(["metrics.json", "params.yaml"] as const).map((file) => (
                      <button
                        key={file}
                        onClick={() => open(run, file, slot ?? 0)}
                      >
                        <FileCode />
                        {file}
                      </button>
                    ))}
                  </details>
                ))}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          {pipeline && (
            <Pipeline
              run={candidate}
              sample={session.runs[candidate]}
              guided={!guide.seen.has("pipeline") && !guide.seen.has("all")}
              dismiss={() => guide.dismiss("pipeline")}
            />
          )}
          {!lab && !full && (
            <div className="dock">
              {candidate && (
                <PanelDrawer
                  key={view + drawerKey}
                  label={
                    pipeline
                      ? "Nhiệm vụ"
                      : result && !review
                        ? "Phản hồi"
                        : "Bàn giao"
                  }
                >
                  {panel}
                </PanelDrawer>
              )}
              <button aria-expanded={dock} onClick={() => toggle(!dock)}>
                <NotebookPen />
                Ghi chú ({notes.trim() ? 1 : 0})<ChevronRight />
              </button>
              {dock && (
                <textarea
                  aria-label="Ghi chú"
                  maxLength={10000}
                  value={notes}
                  onChange={(e) => {
                    change({ notes: e.target.value });
                  }}
                />
              )}
            </div>
          )}
        </article>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
