import React,{useMemo} from 'react';
import WebLab from './WebLab.jsx';
import Screening from './Screening.jsx';
import Exhibition from './Exhibition.jsx';
export default function Work({projects,onOpen,paused}){const web=useMemo(()=>projects.filter(p=>p.group==='web'),[projects]),films=useMemo(()=>projects.filter(p=>['client','motion'].includes(p.group)),[projects]),art=useMemo(()=>projects.filter(p=>p.group==='design'),[projects]);return <div id="work"><WebLab projects={web}/><Screening projects={films} onOpen={onOpen} paused={paused}/><Exhibition projects={art} onOpen={onOpen}/></div>}
