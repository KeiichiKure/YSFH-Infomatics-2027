'use client';
import {useState,useEffect,useRef,type ReactNode} from 'react';
import { SectionTerms } from '@/app/components/revision2027/ImportantTerms';
import { importantTerms, markStudyText, sections } from './worksheet';

export function Frame({ title, children, controls, note }: { title: string; children: ReactNode; controls: ReactNode; note?: string }) {
  const root = useRef<HTMLDivElement>(null);
  return <div className="nx-frame" ref={root} data-activity-workspace data-activity-align="start">
    <header><h3>{markStudyText(title)}</h3><button type="button" data-activity-jump onClick={() => root.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })}>画面に合わせる</button></header>
    <div className="nx-body">{markStudyText(children)}</div>
    {note && <p className="nx-footnote">{markStudyText(note)}</p>}
    <footer>{controls}</footer>
  </div>;
}

export function Section({ id, n, title, blank, children }: { id: string; n: number; title: string; blank: string; children: ReactNode }) {
  const section = { id, number: n, label: sections[n - 1][1], worksheetLabel: '05-01　' + blank };
  return <section id={id} className="net-section u27-section">
    <div className="net-kicker"><span>{n}</span><p>体験して、しくみをつかもう</p></div>
    <div className="net-heading"><h2>{markStudyText(title)}</h2></div>
    {markStudyText(children)}
    <SectionTerms section={section} terms={importantTerms} />
  </section>;
}
export function usePlayer(max:number,delay:number|((step:number)=>number)=1800){const [step,setStep]=useState(0),[playing,setPlaying]=useState(false);useEffect(()=>{if(!playing||step>=max)return;const timer=setTimeout(()=>setStep(s=>s+1),typeof delay==='function'?delay(step):delay);return()=>clearTimeout(timer)},[playing,step,max,delay]);return {step,setStep,playing:playing&&step<max,setPlaying,reset:()=>{setStep(0);setPlaying(false)}}}
export function Player({p,max}:{p:ReturnType<typeof usePlayer>;max:number}){return <><button disabled={!p.step} onClick={()=>{p.setPlaying(false);p.setStep(s=>s-1)}}>← 戻る</button><button className="nx-primary" onClick={()=>{if(p.step===max)p.setStep(0);p.setPlaying(!p.playing)}}>{p.playing?'一時停止':p.step===max?'もう一度再生':'自動で再生'}</button><button disabled={p.step>=max} onClick={()=>{p.setPlaying(false);p.setStep(s=>s+1)}}>次へ →</button><span>{p.step+1}/{max+1}</span><button onClick={p.reset}>最初へ</button></>}
