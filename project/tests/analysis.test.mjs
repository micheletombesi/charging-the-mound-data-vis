import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateDataset} from '../src/data/validation.js';
import {buildIndexes, canonicalPair} from '../src/data/indexes.js';
import {createAnalysis, updateAnalysis} from '../src/analysis/analysisModel.js';
import {buildRanking} from '../src/analysis/rankings.js';
const dataset = JSON.parse(readFileSync(new URL('../public/data/events_1.json', import.meta.url)));
validateDataset(dataset);
const data = buildIndexes(dataset);
const {overview, domains} = createAnalysis(data);
const sum = xs => xs.reduce((a,b)=>a+b,0);
const expectedTeamReferences = data.events.map(event =>
    new Set([event.chargerTeamId, event.pitcherTeamId].filter(id => id !== null)).size);
assert.equal(sum(data.yearIndex.map(group => group.length)), data.events.length);
assert.deepEqual(data.globalDistribution, data.yearIndex.map(group => group.length));
assert.equal(sum(data.globalDistribution), data.events.length);
assert.equal(sum(Array.from(data.teamIndex.values(), group => group.length)), sum(expectedTeamReferences));
assert.equal(sum(Array.from(data.pairIndex.values(), group => group.length)),
    data.events.filter(event => event.isInterTeam).length);
assert.equal(canonicalPair('indians', 'tigers'), canonicalPair('tigers', 'indians'));
assert.deepEqual(domains,{maxDegree:29,maxEdgeWeight:6,maxAnnualCount:13});
assert.equal(overview.graph.nodes.length,31); assert.equal(overview.graph.edges.length,141);
let checks=0;
function verify(model) {
    const {graph, state, contextualEvents} = model;
    const {temporal:T,relational:R}=state;
    const expected = data.events.filter(e => e.year>=T.startYear && e.year<=T.endYear && (R.type==='all' || (R.type==='team' ? [e.chargerTeamId,e.pitcherTeamId].includes(R.teamId) : e.pairKey===canonicalPair(R.teamA,R.teamB))));
    assert.deepEqual(contextualEvents,expected);
    const inter = model.temporalEvents.filter(e=>e.isInterTeam).length;
    assert.equal(sum(graph.edges.map(e=>e.weight)),inter);
    assert.equal(sum(graph.nodes.map(n=>n.weightedDegree)),2*inter);
    for(const n of graph.nodes) {
        const incident=graph.edges.filter(e=>e.source===n.teamId||e.target===n.teamId);
        assert.deepEqual(graph.adjacencyIndex.get(n.teamId),incident);
        assert.equal(n.weightedDegree,sum(incident.map(e=>e.weight)));
    }
    for(const [ranking,items,score] of [[model.teamRanking,graph.nodes,x=>x.weightedDegree],[model.relationRanking,graph.edges,x=>x.weight]]) {
        assert.equal(ranking.ranked.length,items.length);
        ranking.ranked.forEach((x,i)=>{assert.equal(x.score,score(x)); if(i)assert.ok(ranking.ranked[i-1].score>=x.score);});
        if(items.length>5) assert.deepEqual(ranking.compact,ranking.ranked.filter(x=>x.score>=ranking.ranked[4].score));
        else assert.deepEqual(ranking.compact,ranking.ranked);
    }
    assert.equal(sum(model.relationalDistribution.slice(T.startYear-data.minYear,T.endYear-data.minYear+1)),expected.length);
    model.relationalDistribution.forEach((x,i)=>assert.equal(x+model.otherDistribution[i],data.globalDistribution[i]));
    if(R.type==='team') {
        assert.equal(model.summary.total,model.summary.interTeam+model.summary.otherEpisodes);
        assert.equal(model.summary.interTeam,expected.filter(e=>e.isInterTeam).length);
        assert.deepEqual(model.neighborhood.incidentEdges,graph.edges.filter(e=>e.source===R.teamId||e.target===R.teamId));
    }
    if(R.type==='pair') {assert.equal(model.roleDistribution.countAB+model.roleDistribution.countBA,expected.length);assert.equal(model.pairStatus.periodCount,expected.length);}
    checks++;
}
verify(overview);
const ranges=[[1950,2026],[1980,1989],[1987,1987],[1951,1951],[1966,1966],[1995,1995]];
const ids=[...data.teamRegistry.keys()];
for(const [startYear,endYear] of ranges) {
    const temporal={startYear,endYear};
    const base=updateAnalysis(data,{temporal,relational:{type:'all'}},overview); verify(base);
    for(const teamId of ids) {const m=updateAnalysis(data,{temporal,relational:{type:'team',teamId}},base);verify(m);assert.equal(m.graph,base.graph);}
    for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++) {
        const relational={type:'pair',teamA:ids[i],teamB:ids[j]};
        const m=updateAnalysis(data,{temporal,relational},base);verify(m);assert.equal(m.graph,base.graph);
        assert.equal(updateAnalysis(data,{temporal,relational:{...relational,teamA:ids[j],teamB:ids[i]}},m),m);
    }
}
const team=updateAnalysis(data,{...overview.state,relational:{type:'team',teamId:'mets'}},overview);
const changed=updateAnalysis(data,{...team.state,temporal:{startYear:1966,endYear:1966}},team);assert.equal(changed.relationalDistribution,team.relationalDistribution);assert.equal(changed.summary.otherEpisodes,1);
const rank=buildRanking([9,8,7,6,5,5,5,4].map((weight,i)=>({teamId:String(i),label:String(i),weight})),x=>x.weight);
assert.equal(rank.compact.length,7);assert.deepEqual(rank.ranked.map(x=>x.rank),[1,2,3,4,5,5,5,8]);
const pair=updateAnalysis(data,{...overview.state,relational:{type:'pair',teamA:'indians',teamB:'tigers'}},overview);
const season=updateAnalysis(data,{temporal:{startYear:1987,endYear:1987},relational:{type:'all'}},overview);
console.log('Verified snapshots:',checks);console.log('Overview',overview.summary,domains);console.log('1987',season.summary,season.teamRanking.compact);console.log('Pair',pair.roleDistribution);console.log('Mets',team.summary);
