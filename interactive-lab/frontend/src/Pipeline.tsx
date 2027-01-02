import {useEffect, useRef, useState} from "react";
import {Minus, Plus, RotateCcw, X, MousePointerClick} from "lucide-react";
import {Action} from "./ui";
import {Materials, Machine} from "./Machines";
import "./styles/pipeline.css";

const nodes = [
  ["data","Dataset",135,166,"Bộ ảnh dùng để huấn luyện và đánh giá mô hình. Mỗi lần chạy có thể dùng một phiên bản khác nhau."],
  ["params","params.yaml",135,420,"Số ảnh mẫu và ngưỡng phân vị dùng để thiết lập bộ phát hiện lỗi."],
  ["train","train.py",430,283,"Chương trình đọc dữ liệu và cấu hình, huấn luyện mô hình rồi đánh giá trên tập validation."],
  ["metrics","metrics.json",705,155,"Recall cho biết tỉ lệ phát hiện sản phẩm lỗi. FPR cho biết tỉ lệ báo nhầm trên sản phẩm đạt chuẩn."],
  ["files","outputs/",860,376,"Mỗi lần chạy có một thư mục riêng. Nhóm đang mở từng thư mục để đối chiếu kết quả."],
  ["tracking","MLflow Tracking",474,526,"Chương trình huấn luyện có thể ghi cấu hình và kết quả của từng lần chạy vào cùng một Experiment."],
] as const;
type Id = typeof nodes[number][0];
const paths = [
  ["data","train","M135 166 L273 221 L430 283"],
  ["params","train","M135 420 L274 355 L430 283"],
  ["train","metrics","M430 283 L566 220 L705 155"],
  ["metrics","files","M705 155 L858 221 Q883 232 883 256 L860 376"],
  ["train","files","M430 283 L594 350 Q612 357 634 355 L746 340 Q766 337 783 345 L860 376"],
  ["train","tracking","M430 283 L365 363 Q351 381 368 400 L474 526"],
] as const;

const portraitPositions: Record<Id, [number,number]> = {
  data:[130,165], params:[420,165], train:[275,395],
  metrics:[130,640], files:[420,640], tracking:[275,870],
};
const portraitPaths = [
  "M130 165 L186 254 L275 395", "M420 165 L364 254 L275 395",
  "M275 395 L214 498 L130 640", "M130 640 H275 H420", "M275 395 L336 498 L420 640",
  "M275 395 H55 Q24 395 24 426 V735 Q24 763 54 775 L275 870",
];

type Props = {
  run:string;
  sample:Record<"metrics.json"|"params.yaml",Record<string,string|number>>;
  guided:boolean;
  dismiss:()=>void;
};

export function Pipeline({run,sample,guided,dismiss}:Props) {
  const [selected,select]=useState<Id>();
  const [portrait,setPortrait]=useState(false);
  const [zoom,setZoom]=useState(1);
  const viewport=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const box=viewport.current!;
    const observer=new ResizeObserver(()=>setPortrait(box.clientWidth<610 && box.clientHeight>box.clientWidth));
    observer.observe(box);
    return ()=>observer.disconnect();
  },[]);
  const trigger=useRef<HTMLButtonElement>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const node=nodes.find(([id])=>id===selected);
  const values=selected==="data" ? {dataset:sample["metrics.json"].dataset}
    : selected==="params" ? {shots:sample["params.yaml"].shots,quantile:sample["params.yaml"].quantile}
    : selected==="metrics" ? {recall:sample["metrics.json"].recall,fpr:sample["metrics.json"].fpr}
    : null;
  function close(){
    select(undefined);
    requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));
  }
  useEffect(()=>{
    if(!selected) return;
    closeButton.current?.focus({preventScroll:true});
    function escape(e:KeyboardEvent){
      if(e.key==="Escape" && !document.querySelector('[role="dialog"]')){
        e.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown",escape,true);
    return ()=>window.removeEventListener("keydown",escape,true);
  },[selected]);
  useEffect(()=>{
    const box=viewport.current!;
    box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
    box.scrollTop=(box.scrollHeight-box.clientHeight)/2;
  },[zoom,portrait]);

  return <section className="pipeline" aria-label="Pipeline huấn luyện">
    <div className="rig">
      <div ref={viewport} className="rig-scroll" onClick={()=>selected && close()}>
        <div className={portrait?"rig-size portrait":"rig-size"} style={{width:zoom*100+"%",height:zoom*100+"%"}}>
          <div className="rig-map">
            <svg viewBox={portrait?"0 0 550 960":"0 0 1000 620"} aria-hidden="true">
              <Materials/>
              <marker id="flow-arrow" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto" markerUnits="userSpaceOnUse">
                <path d="M3 2L8 6L3 10" stroke="var(--lab-green-900)" strokeWidth="2.6" strokeLinejoin="round"/>
              </marker>
              {paths.map(([from,to,path],i)=>{
                const d=portrait?portraitPaths[i]:path;
                return <g key={from+to} className={selected===from||selected===to?"lit":""}>
                {to==="tracking" ? <path className="pending-track" d={d}/> : <>
                  <path className="track-edge" transform="translate(0 4)" d={d}/>
                  <path className="track" d={d}/>
                  <path className="direction" markerMid={portrait || i<3 ? "url(#flow-arrow)" : undefined} d={d} pathLength="100"/>
                </>}
              </g>})}
            </svg>
            {nodes.map(([id,label,x,y])=>
              <button key={id} className="machine" aria-pressed={selected===id}
                style={portrait ? {
                  left:portraitPositions[id][0]/5.5+"%",
                  top:portraitPositions[id][1]/9.6+"%",
                } : {left:x/10+"%",top:y/6.2+"%"}}
                onClick={e=>{
                  e.stopPropagation();
                  trigger.current=e.currentTarget;
                  if(guided) dismiss();
                  if(selected===id) close(); else select(id);
                }}>
                <svg viewBox="-108 -158 216 226" aria-hidden="true">
                  <ellipse cx="9" cy="28" rx="85" ry="33" fill="#423627" opacity=".17" filter="url(#contact)"/>
                  <ellipse cy="10" rx="91" ry="39" fill="url(#oak)"/>
                  <ellipse className="plinth" rx="91" ry="39" fill="url(#cream)"/>
                  <ellipse cy="1" rx="85" ry="34" fill="#fff9eb"/>
                  <ellipse cy="6" rx="66" ry="21" fill={undefined} opacity=".12" filter="url(#contact)"/>
                  <g className="machine-body"><Machine id={id}/></g>
                </svg>
                <span>{label}</span>
                {guided && id==="params" && <MousePointerClick aria-hidden="true" className="first-click"/>}
              </button>)}
          </div>
        </div>
      </div>
      {guided && <div className="pipeline-tip">Chọn một thành phần để xem chi tiết.
        <Action label="Đóng gợi ý" onClick={dismiss}><X size={15}/></Action>
      </div>}
      <div className="zoom">
        <Action label="Đặt lại góc nhìn" onClick={()=>{setZoom(1);viewport.current?.scrollTo(0,0)}}><RotateCcw/></Action>
        <Action label="Thu nhỏ" disabled={zoom<=.81} onClick={()=>setZoom(zoom-.2)}><Minus/></Action>
        <Action label="Phóng to" disabled={zoom>=1.79} onClick={()=>setZoom(zoom+.2)}><Plus/></Action>
      </div>
    </div>
    {node && <section className="inspector" aria-labelledby="node-heading">
      <div className="row">
        <h2 id="node-heading">{node[1]}</h2>
        <button ref={closeButton} aria-label={"Đóng chi tiết "+node[1]} className="end" onClick={close}><X size={20}/></button>
      </div>
      <p>{node[4]}</p>
      {(values || selected==="files") && <>
        <h3>Ví dụ từ <code>{run}</code></h3>
        {values ? <dl>{Object.entries(values).map(([k,v])=><div key={k}><dt><code>{k}</code></dt><dd>{v}</dd></div>)}</dl>
        : <ul><li>params.yaml</li><li>metrics.json</li></ul>}
      </>}
      {selected==="train" && <ol><li>Đọc Dataset và params.yaml</li><li>Huấn luyện và đánh giá</li><li>Lưu kết quả vào outputs/</li></ol>}
      {selected==="tracking" && <><h3>Cấu hình ghi nhận</h3><p>Chưa có thông tin nào được chọn.</p></>}
    </section>}
  </section>
}
