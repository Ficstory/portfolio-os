"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Anchor, ArrowUpRight, ChevronDown, CircleHelp, Crosshair, FileText, Fish, LandPlot,
  Map as MapIcon, Minus, Pause, Pizza, Play, Plus, X, ClipboardCheck, ChartColumn, Store, ShoppingBag,
} from "lucide-react";
import { projects } from "@/app/pf/content";
import HarborPanel from "./HarborPanel";
import { fieldMemories } from "./harborStories";
import Sea, { SailingBoat } from "./Sea";
import { docks, type Point, type View } from "./navigation";
import { useVoyage } from "./useVoyage";
import styles from "./Harbor.module.css";

type Frame = { w: number; h: number };
type Menu = "work" | "journey" | "help";

// Map units match the orthographic camera in scripts/harbor/models.py.
const stops = [
  { id: "school", x: 0, y: 0, art: "campus", title: "한국해양대학교", short: "한국해양대", info: "조도 · 동아시아학과", labelX: .51, labelY: -4.28 },
  { id: "civic", x: 23.5, y: -4, art: "civic", title: "부산참여연대", short: "부산참여연대", info: "의정감시 · 언론 인터뷰", labelX: -1.74, labelY: -5.74 },
  { id: "ssafy", x: 3.7, y: 16.3, art: "ssafy", title: "SSAFY", short: "싸피", info: "부산이음길 · 애낌", labelX: -2.53, labelY: -6.24 },
  { id: "fnda", x: 24, y: 13.5, art: "fnda", title: "신세계 퓨처앤드림", short: "신세계 FNDA", info: "이보쇼 · 고래잇 세이프 카트", labelX: -.79, labelY: -5.65 },
] as const;
const memories = [
  { id: "hsk", title: "HSK iBT 감독관", x: 13.18, y: 11.81, offset: 2.82, icon: ClipboardCheck },
  { id: "survey", title: fieldMemories.survey.name, x: -4.45, y: 11.85, offset: 3.22, icon: ChartColumn },
  { id: "ball", title: fieldMemories.ball.name, x: 7.1, y: 16.91, offset: 2.8, icon: LandPlot },
  { id: "fish", title: fieldMemories.fish.name, x: 27.42, y: -2.94, offset: 3.54, icon: Fish },
  { id: "pizza", title: fieldMemories.pizza.name, x: 12.95, y: 4.21, offset: 4.38, icon: Pizza },
  { id: "gs25", title: fieldMemories.gs25.name, x: 28.69, y: 14.55, offset: 4.43, icon: ShoppingBag },
  { id: "seven", title: fieldMemories.seven.name, x: 26.06, y: 13.55, offset: 4.18, icon: Store },
] as const;
const destinations: Record<string, string> = { ibosho: "fnda", cart: "fnda", busan: "ssafy", aekkim: "ssafy", jos: "jos" };
const known = new Set<string>([...stops.map(s => s.id), ...memories.map(m => m.id), "about", ...Object.keys(destinations)]);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const position = (x: number, y: number): CSSProperties => ({ left: x + "em", top: y + "em" });
const identity = { x: 0, y: 0, scale: 1 };
const bottomSheet = ({ w, h }: Frame) => w < 800 && (h > 500 || w <= h);

function frameView(id: string, frame: Frame, detail = false): View {
  const { w, h } = frame;
  const small = bottomSheet(frame);
  if (id === "map") {
    return { x: 11.9, y: 5.65, scale: Math.min((w - 30) / 43, Math.max(100, h - 138) / 34) };
  }
  const target = stops.find(s => s.id === id) ?? memories.find(m => m.id === id) ?? stops[0];
  const school = target.id === "school";
  const side = memories.some(m => m.id === id);
  const free = detail && !small ? w - Math.min(id === "school" ? 520 : side || id === "about" ? 450 : 690, w * .55) - 16 : w;
  const usableH = Math.max(h * .64, h - 126);
  let scale = Math.min(free / (side ? 11.6 : detail ? 17.2 : school ? 26.8 : 23), usableH / (side ? 10.5 : 14.15));
  if (small && h > w) scale = Math.min(w / (side ? 10.7 : 16.6), h / 13);
  if (detail && small) {
    const dock = docks[target.id];
    const exposed = Math.max(40, h * (side || school || id === "about" ? .35 : .22) - 68);
    scale = Math.min(scale, exposed / 4.5);
    return { x: (dock.x + target.x) / 2, y: dock.y - .85 + (h / 2 - 62 - exposed / 2) / scale, scale };
  }
  if (detail && side) scale = Math.min(free / 13.5, usableH / 12);
  const dx = detail ? (w - free) / (2 * scale) : !small && school ? 2.15 : 0;
  return { x: target.x + dx, y: target.y + (detail ? .28 : school ? -.18 : -1.08), scale };
}

function Artwork({ file, x, y }: Point & { file: string }) {
  return <div className={styles.art} aria-hidden="true" style={position(x - 10, y - 9.5)}>
    <Image src={"/harbor/" + file + ".webp"} alt="" width={2048} height={1638} unoptimized
      loading="eager" fetchPriority={file === "campus" ? "high" : "auto"} draggable={false} />
  </div>;
}

function mapId(hash: string) {
  const id = hash.slice(1);
  return known.has(id) ? id : "";
}

export default function Harbor() {
  const [intro, setIntro] = useState(true);
  const [destination, setDestination] = useState(docks.school);
  const [hint, setHint] = useState(true);
  const [selection, setSelection] = useState("");
  const [menu, setMenu] = useState<Menu | null>(null);
  const [frame, setFrame] = useState<Frame>({ w: 0, h: 0 });
  const [paused, setPaused] = useState(true);
  const [custom, setCustom] = useState<View | null>(null);
  const [moving, setMoving] = useState(false);
  const [base, setBase] = useState("school");
  const [serial, setSerial] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const help = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const wasShowing = useRef(false);
  const journeyButton = useRef<HTMLButtonElement>(null);
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  const track = useRef(new Map<number, Point>());
  const gesture = useRef({ center: identity as Point, span: 0, view: identity, moved: false });
  const ownEntry = useRef(false);
  const id = destinations[selection] ?? selection;
  const showing = Boolean(id);
  const fitted = frame.w ? frameView(id || base, frame, showing) : identity;
  const view = custom ?? fitted;
  const overview = frame.w && view.scale < frameView("school", frame).scale * .71;
  const { world, vessel, ripple, camera } = useVoyage(view, destination, !!frame.w, paused, moving, showing && bottomSheet(frame));

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => {
      setPaused(reduce.matches);
      if (reduce.matches) setIntro(false);
    };
    const resize = () => {
      setFrame({ w: window.innerWidth, h: window.innerHeight });
      setCustom(null);
    };
    const sync = () => {
      const next = mapId(location.hash);
      const station = destinations[next] ?? next;
      if (location.hash) {
        setIntro(false);
        setHint(false);
      }
      if (docks[station]) {
        setDestination(docks[station]);
        setBase(station);
      }
      setSelection(next);
      setCustom(null);
      setMenu(null);
      ownEntry.current = Boolean(history.state?.harbor);
    };
    resize();
    motion();
    sync();
    window.addEventListener("resize", resize);
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    reduce.addEventListener("change", motion);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      reduce.removeEventListener("change", motion);
    };
  }, []);

  useEffect(() => {
    if (!frame.w) return;
    const timer = window.setTimeout(() => intro ? setIntro(false) : setHint(false), intro ? 3250 : 5500);
    return () => window.clearTimeout(timer);
  }, [intro, frame.w]);

  const close = useCallback(() => {
    if (ownEntry.current) {
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      setSelection("");
      setCustom(null);
    }
  }, []);

  useEffect(() => {
    if (wasShowing.current && !showing) {
      const trigger = returnTo.current;
      const visible = trigger?.getBoundingClientRect();
      const inView = visible && visible.width && visible.left >= 0 && visible.top >= 0
        && visible.right <= window.innerWidth && visible.bottom <= window.innerHeight;
      (inView && trigger !== document.body ? trigger : journeyButton.current)?.focus({ preventScroll: true });
    }
    wasShowing.current = showing;
  }, [showing]);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (intro) setIntro(false);
      else if (menu) {
        setMenu(null);
        menuTrigger.current?.focus({ preventScroll: true });
      } else if (showing) close();
    }
    function dismiss(e: Event) {
      if (e.target instanceof Node && !nav.current?.contains(e.target) && !help.current?.contains(e.target)) setMenu(null);
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [close, menu, showing, intro]);

  function choose(next: string) {
    if (!known.has(next)) return;
    if (!showing) {
      returnTo.current = menu ? menuTrigger.current : document.activeElement as HTMLElement;
      history.pushState({ harbor: true }, "", "#" + next);
      ownEntry.current = true;
    } else {
      history.replaceState({ harbor: ownEntry.current }, "", "#" + next);
    }
    const station = destinations[next] ?? next;
    if (docks[station]) {
      setBase(station);
      setDestination({ ...docks[station] });
    }
    setHint(false);
    setSelection(next);
    if (next === selection && destinations[next]) setSerial(s => s + 1);
    setMenu(null);
    setCustom(null);
  }

  function reset(next: string) {
    if (next === "school") setDestination({ ...docks.school });
    setHint(false);
    setBase(next);
    setCustom(null);
    setMenu(null);
    if (showing) close();
  }

  function sail(e: MouseEvent<HTMLDivElement>) {
    const current = camera.current;
    if (!current || (e.target as Element).closest("button")) return;
    const x = current.x + (e.clientX - frame.w / 2) / current.scale;
    const y = current.y + (e.clientY - frame.h / 2) / current.scale;
    setHint(false);
    setDestination({ x, y });
    if (!overview && !showing) {
      setCustom({ x: clamp(current.x * .55 + x * .45, -8, 34),
        y: clamp(current.y * .55 + y * .45, -8, 23), scale: current.scale });
    }
  }

  function changeZoom(factor: number, center: Point, from = camera.current ?? view, start = center) {
    if (!frame.w) return;
    setHint(false);
    const scale = clamp(from.scale * factor, frameView("map", frame).scale, Math.max(frame.w / 9, frame.h / 5.5));
    if (showing && bottomSheet(frame) && vessel.current?.dataset.sailing === "true" && factor !== 1) {
      setCustom({
        x: destination.x + (fitted.x - destination.x) * fitted.scale / scale,
        y: destination.y + (fitted.y - destination.y) * fitted.scale / scale,
        scale,
      });
      return;
    }
    const x = from.x + (start.x - frame.w / 2) / from.scale - (center.x - frame.w / 2) / scale;
    const y = from.y + (start.y - frame.h / 2) / from.scale - (center.y - frame.h / 2) / scale;
    setCustom({ x: clamp(x, -6, 34), y: clamp(y, -8, 21), scale });
  }

  function touchInfo() {
    const [p, q] = Array.from(track.current.values());
    if (!q) return { center: p, span: 0 };
    return { center: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, span: Math.hypot(p.x - q.x, p.y - q.y) };
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    track.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gesture.current = { ...touchInfo(), view: camera.current ?? view, moved: track.current.size > 1 };
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!track.current.has(e.pointerId)) return;
    track.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const { center, span } = touchInfo();
    const prev = gesture.current;
    if (!prev.moved && Math.hypot(center.x - prev.center.x, center.y - prev.center.y) < 5) return;
    prev.moved = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setMoving(true);
    changeZoom(prev.span ? span / prev.span : 1, center, prev.view, prev.center);
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    track.current.delete(e.pointerId);
    if (track.current.size) gesture.current = { ...touchInfo(), view, moved: true };
    else setMoving(false);
  }
  function toggle(key: Menu, button: HTMLButtonElement) {
    menuTrigger.current = button;
    setMenu(key === menu ? null : key);
  }
  const center = { x: frame.w / 2, y: frame.h / 2 };
  return <>
  {intro && <button type="button" className={styles.entry} onClick={() => setIntro(false)}
    data-start={!!frame.w} aria-label="소개 건너뛰고 조도에서 시작하기">
    <span className={styles.atlas}>
      <svg viewBox="0 0 100 55" aria-hidden="true"><path d="M15 16 Q31 2 42 10 T69 28 T88 42" /></svg>
      {stops.map((s, i) => <span key={s.id} className={styles.mini} style={{"--i":i} as CSSProperties}>
        <Image src={"/harbor/" + s.art + ".webp"} draggable={false} unoptimized loading="eager" width={2048} height={1638} alt="" />
        {i === 0 && <><span className={styles.flag}><Anchor size={15} /></span>
          <Image className={styles.tender} src="/harbor/ship.webp" width={320} height={256} alt="" unoptimized /></>}
        <span className={styles.port}>{s.short}</span>
      </span>)}
    </span>
    <span className={styles.caption}><strong>이재호</strong> Jaeho Lee
      <span>제가 일하고 배운 곳들을 부산 앞바다에 모았습니다.</span>
    </span>
    <span className={styles.skip}>건너뛰기 <ArrowUpRight size={14}/></span>
  </button>}
  <main className={styles.home} inert={intro} data-paused={paused} data-panel={showing}>
    <h1 className="sr-only">이재호의 항구 · 포트폴리오</h1>
    <Sea />
    <div className={styles.map} role="region" aria-label="부산 항구 지도" data-moving={moving}
      onPointerDown={start} onPointerMove={drag} onPointerUp={end} onPointerCancel={end}
      onPointerLeave={e => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) end(e); }}
      onClickCapture={e => { if (gesture.current.moved && e.detail) e.stopPropagation(); }}
      onClick={sail}
      onWheel={e => { if (!e.ctrlKey && !e.metaKey) changeZoom(Math.exp(-clamp(e.deltaY,-110,110) * .002), { x:e.clientX, y:e.clientY }); }}>
      <div className={styles.world} ref={world} data-ready={Boolean(frame.w)} data-overview={Boolean(overview)}>
        <svg className={styles.routes} viewBox="0 0 54 38" aria-hidden="true">
          <path d="M17 7 Q21 1 28 6 M36 12 Q38 20 32 20 T19 24 M20 28 Q24 33 30 27" />
        </svg>
        {[[0,0],[23.5,-4],[3.7,16.3],[24,13.5],[12.95,4.21,11],[13.18,11.81,8],[-4.45,11.85,8]].map(([x,y,w])=>
          <div key={x} className={styles.reef} style={{ ...position(x,y),width:(w??23)+"em" }} />)}
        {stops.map(s=><Artwork key={s.id} file={s.art} x={s.x} y={s.y} />)}
        <Artwork file="pizza" x={12.95} y={4.21} />
        <Artwork file="exam" x={13.18} y={11.81} />
        <Artwork file="survey" x={-4.45} y={11.85} />
        <div className={styles.ripple} ref={ripple} aria-hidden="true" />
        <div className={styles.vessel} ref={vessel} aria-hidden="true">
          <div className={styles.wake}><span /></div>
          <div className={styles.hull} />
        </div>
        {[[-10,-2,1.49],[8,-5.7,.99],[9.26,-6.61,.65],[-7.4,8.07,1.82],[11.4,-4.2,1.28],[14.52,21.5,1.57],[25,4.96,1.18]].map(([x,y,size])=>
          <div key={x} className={styles.boat} style={{ ...position(x,y), width:size+"em" }}><SailingBoat /></div>)}
        {[[6,6.32],[-9.2,1.33],[-8.83,1.61],[7.53,-2.88],[14,-4.1],[12.44,8],[21,4.74],[31,6.1],[11.42,19.75]].map(([x,y])=>
          <span className={styles.buoy} key={x} style={position(x,y)} />)}
        {stops.map((s,i)=><div className={styles.place} key={s.id} style={position(s.x,s.y)}>
          <button type="button" tabIndex={-1} aria-hidden="true" className={styles.area} aria-label={s.title}
            style={{left:s.id==="school"?"-6.5em":"-5.6em",width:s.id==="school"?"13em":"7.3em"}} onClick={()=>choose(s.id)} />
          <div className={styles.pin} style={position(s.labelX,s.labelY)}>
            <button type="button" aria-label={s.title+" 상세 보기"} onClick={()=>choose(s.id)} data-current={s.id===id} tabIndex={-1}>
              <span className={styles.number}>0{i+1}</span><span><small>{i===0?"조도 · 앵커탑":s.info}</small>{s.title}</span>
            </button>
          </div>
        </div>)}
        {memories.map(({id:key,title,x,y,offset,icon:Icon})=><div className={styles.place} key={key} style={position(x,y)}>
          <button type="button" tabIndex={-1} aria-hidden="true" aria-label={title} className={styles.area} data-kind={key}
            style={key==="seven"||key==="gs25" ? {left:"-1.73em",top:"-3.04em",width:"2.65em",height:"3.67em"} : {left:"-2.03em",top:"-2.69em",width:"4.2em",height:"3.68em"}} onClick={()=>choose(key)} />
          <div className={styles.memory} data-site={key} style={position(0,-offset)}>
            <button type="button" aria-label={title+" 살펴보기"} data-picked={id===key} onClick={()=>choose(key)} tabIndex={-1}>
              <Icon size={16} aria-hidden="true" /><span>{title}</span>
            </button>
          </div>
        </div>)}
      </div>
    </div>
    {hint && !intro && !showing && <p className={styles.hint}>바다를 누르면 한바다호가 그곳으로 이동해요</p>}
    <div className={styles.gulls} aria-hidden="true">
      {[0,1,2].map(i=><svg key={i} viewBox="0 0 50 16"><path d="M1 1 Q16 1 25 9 Q36 0 49 1 Q35 5 25 16 Q15 5 1 1" /></svg>)}
    </div>
    <button type="button" className={styles.brand} onClick={()=>choose("about")} aria-label="이재호 소개">
      <span><Anchor size={22} strokeWidth={2.3}/></span> 이재호 <small>Ficstory</small>
    </button>
    <nav ref={nav} aria-label="포트폴리오 바로가기" className={styles.nav}>
      <button type="button" ref={journeyButton} onClick={e=>toggle("journey",e.currentTarget)} aria-expanded={menu==="journey"}>이력 <ChevronDown size={14}/></button>
      <button type="button" onClick={e=>toggle("work",e.currentTarget)} aria-expanded={menu==="work"}>프로젝트 <ChevronDown size={14}/></button>
      <Link href="/pf/" prefetch={false}>포트폴리오 <ArrowUpRight size={15}/></Link>
      <button type="button" className={styles.motion} onClick={()=>setPaused(!paused)} aria-label={paused?"지도 움직임 재생":"지도 움직임 정지"}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
      {(menu==="journey" || menu==="work") && <div className={styles.dropdown}>
        {menu==="journey" ? <>
          <button type="button" onClick={()=>choose("about")}><b>이재호</b><span>소개 · 연락처</span></button>
          {stops.map((s,i)=><button type="button" key={s.id} onClick={()=>choose(s.id)}>
            <b>0{i+1}　{s.title}</b><span>{s.info}</span>
          </button>)}
          <div className={styles.list}>{memories.map(m=><button type="button" key={m.id} onClick={()=>choose(m.id)}><m.icon size={15}/>{m.title}</button>)}</div>
        </> : <>
          {projects.map(p=><button type="button" key={p.id} onClick={()=>choose(p.id)}><b>{p.name}</b><span>{p.area}</span></button>)}
          <button type="button" onClick={()=>choose("civic")}><b>부산참여연대</b><span>조사 보고서 · 인터뷰</span></button>
          <Link href="/pf/print/" prefetch={false}><FileText size={16}/> 인쇄용 포트폴리오 <ArrowUpRight size={15}/></Link>
        </>}
      </div>}
    </nav>
    <div className={styles.help} ref={help}>
      <button type="button" aria-label="지도 이용 방법" aria-expanded={menu==="help"} onClick={e=>toggle("help",e.currentTarget)}><CircleHelp size={21}/></button>
      {menu==="help" && <section><button type="button" onClick={()=>setMenu(null)} aria-label="도움말 닫기"><X size={17}/></button>
        <h2>조도에서 출발합니다</h2>
        <p>바다를 누르면 한바다호가 그곳으로 이동해요. 섬이나 건물을 누르면 배가 가까운 부두로 향하고 그곳에서 한 일이 열립니다.</p>
        <p>작은 아이콘에는 아르바이트 경험을 담았습니다.</p>
        <p>지도를 끌어 이동하고 휠이나 두 손가락으로 확대할 수 있어요. 키보드로는 상단 이력 메뉴에서 모든 장소를 열 수 있습니다.</p>
      </section>}
    </div>
    <nav className={styles.journey} aria-label="주요 이력">
      {stops.map((s,i)=><button key={s.id} type="button" aria-current={(id||base)===s.id?"location":undefined} onClick={()=>choose(s.id)}>
        <span>0{i+1}</span>{s.short}
      </button>)}
    </nav>
    <div className={styles.tools}>
      <button type="button" aria-label="지도 확대" onClick={()=>changeZoom(1.3,center)}><Plus size={19}/></button>
      <button type="button" aria-label="지도 축소" onClick={()=>changeZoom(1/1.3,center)}><Minus size={19}/></button>
      <button type="button" aria-label="전체 지도 보기" onClick={()=>reset("map")}><MapIcon size={18}/></button>
      <button type="button" aria-label="조도로 돌아가기" onClick={()=>reset("school")}><Crosshair size={18}/></button>
    </div>
    {showing && <HarborPanel key={serial} id={id} focusProject={id===selection ? undefined : selection} onChoose={choose} onClose={close}/>}
  </main></>;
}
