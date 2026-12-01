import { NETWORK } from '../config/visualization.js';
import { canonicalPair } from '../data/indexes.js';
export function createNetworkView(container, {positions,scales,teamRegistry,config=NETWORK,onSelect=()=>{},onClear=()=>{}}, d3=globalThis.d3) {
    const root = d3.select(container).classed('network-root',true);
    root.selectAll('*').remove();
    const toolbar=root.append('div').attr('class','network-toolbar');
    const status=toolbar.append('span').attr('role','status');
    const reset=toolbar.append('button').attr('type','button').text('Reset layout');
    const fit=toolbar.append('button').attr('type','button').text('Fit view');
    toolbar.append('button').attr('type','button').text('Clear focus').on('click',onClear);
    const svg=root.append('svg').attr('class','network-svg').attr('viewBox',`0 0 ${config.width} ${config.height}`).attr('aria-label','Team confrontation network');
    const scene=svg.append('g');
    const edgeLayer=scene.append('g');
    const nodeLayer=scene.append('g');
    const labelLayer=scene.append('g').attr('pointer-events','none');
    const zoom=d3.zoom().scaleExtent([0.15,8]).on('zoom',e=>scene.attr('transform',e.transform));
    svg.call(zoom).on('dblclick.zoom',null);
    const tip=root.append('div').attr('class','network-tooltip').attr('role','tooltip').style('display','none');
    let model, nodes=[], edges=[], fitted=false;
    const showTip=(event,text)=>{
        const rect=container.getBoundingClientRect();
        tip.text(text).style('display','block');
        tip.style('left',`${Math.max(0,Math.min(event.clientX-rect.left+12,rect.width-tip.node().offsetWidth-4))}px`)
           .style('top',`${Math.max(0,Math.min(event.clientY-rect.top+12,rect.height-tip.node().offsetHeight-4))}px`);
    };
    const hideTip=()=>tip.style('display','none');
    const activate=(event,callback)=>{if(event.type==='click'||event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();callback();}};
    const point=id=>positions.get(id);
    function updateGeometry(teamId){
        const edgeGroups=edgeLayer.selectAll('g.edge');
        const nodeGroups=nodeLayer.selectAll('g.team');
        const labels=labelLayer.selectAll('text');
        const incidentEdges=teamId===undefined ? edgeGroups : edgeGroups.filter(e=>e.source===teamId||e.target===teamId);
        const movedNodes=teamId===undefined ? nodeGroups : nodeGroups.filter(n=>n.teamId===teamId);
        const movedLabels=teamId===undefined ? labels : labels.filter(n=>n.teamId===teamId);
        incidentEdges.each(function(e){
            const a=point(e.source), b=point(e.target);
            d3.select(this).selectAll('line').attr('x1',a.x).attr('y1',a.y).attr('x2',b.x).attr('y2',b.y);
        });
        movedNodes.attr('transform',n=>{const p=point(n.teamId);return `translate(${p.x},${p.y})`;});
        movedLabels.attr('x',n=>point(n.teamId).x).attr('y',n=>point(n.teamId).y+n.radius+config.labelGap+10);
    }
    function fitView(){
        if(!nodes.length){svg.call(zoom.transform,d3.zoomIdentity);return;}
        const b=scene.node().getBBox(), margin=20;
        const k=Math.min(8, (config.width-2*margin)/Math.max(1,b.width),(config.height-2*margin)/Math.max(1,b.height));
        const t=d3.zoomIdentity.translate(config.width/2-k*(b.x+b.width/2),config.height/2-k*(b.y+b.height/2)).scale(k);
        svg.call(zoom.transform,t);
    }
    reset.on('click',()=>{positions.reset();updateGeometry();});
    fit.on('click',fitView);
    const drag=d3.drag().container(()=>scene.node()).subject((e,n)=>point(n.teamId))
        .on('start',hideTip).on('drag',(e,n)=>{positions.move(n.teamId,e.x,e.y);updateGeometry(n.teamId);});
    function render(next){
        model=next; hideTip();
        const R=model.state.relational;
        const focusIds=new Set(R.type==='team'?[R.teamId]:R.type==='pair'?[R.teamA,R.teamB]:[]);
        const neighborIds=model.neighborhood?.neighbors ?? new Set();
        const focusKey=R.type==='pair'?canonicalPair(R.teamA,R.teamB):null;
        nodes=model.graph.nodes.map(n=>({...n,radius:scales.radius(n.weightedDegree),ghost:false}));
        for(const id of focusIds) if(!model.graph.nodeMap.has(id)&&point(id)) nodes.push({teamId:id,label:teamRegistry.get(id).label,weightedDegree:0,radius:7,ghost:true});
        edges=model.graph.edges;
        const edgeFocused=e=>R.type==='all'||(R.type==='team'&&(e.source===R.teamId||e.target===R.teamId))||(R.type==='pair'&&e.pairKey===focusKey);
        const nodeFocused=n=>R.type==='all'||focusIds.has(n.teamId)||neighborIds.has(n.teamId);
        status.text(`${model.graph.nodes.length} teams · ${edges.length} documented pairs`);
        const es=edgeLayer.selectAll('g.edge').data(edges,e=>e.pairKey).join(enter=>{
            const g=enter.append('g').attr('class','edge').attr('tabindex',0).attr('role','button');
            g.append('line').attr('class','edge-visible').attr('pointer-events','none');
            g.append('line').attr('class','edge-hit').attr('stroke','transparent').attr('pointer-events','stroke');
            return g;
        });
        es.attr('aria-label',e=>`${e.label}: ${e.weight} episodes`)
          .attr('aria-pressed',e=>String(e.pairKey===focusKey))
          .attr('opacity',e=>edgeFocused(e)?(R.type==='all'?.65:1):.12)
          .on('click keydown',(event,e)=>activate(event,()=>onSelect({type:'pair',teamA:e.source,teamB:e.target})))
          .on('pointermove',(event,e)=>showTip(event,`${e.label}: ${e.weight} recorded episodes`)).on('pointerleave',hideTip);
        es.select('.edge-visible').attr('stroke',e=>R.type!=='all'&&edgeFocused(e)?config.selected:config.neutral).attr('stroke-width',e=>scales.width(e.weight));
        es.select('.edge-hit').attr('stroke-width',e=>Math.max(10,scales.width(e.weight)));
        es.sort((a,b)=>Number(edgeFocused(a))-Number(edgeFocused(b)));
        const ns=nodeLayer.selectAll('g.team').data(nodes,n=>n.teamId).join(enter=>{
            const g=enter.append('g').attr('class','team').attr('tabindex',0).attr('role','button');
            g.append('circle').attr('class','node-hit').attr('fill','transparent').attr('pointer-events','all');
            g.append('circle').attr('class','node-visible').attr('pointer-events','none');
            g.append('circle').attr('class','node-ring').attr('fill','none').attr('pointer-events','none');
            return g;
        });
        ns.attr('opacity',n=>nodeFocused(n)?1:.22)
          .attr('aria-label',n=>n.ghost?`${n.label}: inactive in the selected period`:`${n.label}: weighted degree ${n.weightedDegree}`)
          .attr('aria-pressed',n=>String(R.type==='team'&&n.teamId===R.teamId))
          .on('click keydown',(event,n)=>activate(event,()=>onSelect({type:'team',teamId:n.teamId})))
          .on('pointermove',(event,n)=>showTip(event,`${n.label}: ${n.weightedDegree} inter-team episodes`)).on('pointerleave',hideTip).call(drag);
        ns.select('.node-hit').attr('r',n=>Math.max(10,n.radius));
        ns.select('.node-visible').attr('r',n=>n.radius).attr('fill',n=>n.ghost?'none':focusIds.has(n.teamId)?config.selected:neighborIds.has(n.teamId)?config.neighbor:config.neutral)
          .attr('stroke',n=>focusIds.has(n.teamId)?config.selected:'none').attr('stroke-width',1.8).attr('stroke-dasharray',n=>n.ghost?'3 2':null);
        ns.select('.node-ring').attr('r',n=>n.radius+3).attr('stroke',config.selected).attr('stroke-width',1.5).attr('display',n=>focusIds.has(n.teamId)&&!n.ghost?null:'none');
        ns.sort((a,b)=>Number(focusIds.has(a.teamId))-Number(focusIds.has(b.teamId)));
        labelLayer.selectAll('text').data(nodes,n=>n.teamId).join('text').attr('class','team-label').attr('text-anchor','middle')
            .attr('opacity',n=>nodeFocused(n)?1:.25).attr('font-weight',n=>focusIds.has(n.teamId)?700:400).text(n=>n.label)
            .sort((a,b)=>Number(focusIds.has(a.teamId))-Number(focusIds.has(b.teamId)));
        updateGeometry();
        if(!fitted&&nodes.length){fitView();fitted=true;}
    }
    return {render,fitView};
}
