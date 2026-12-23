import { evaluate } from "./engine.mjs";

const clone = (value) => structuredClone(value);
const node = (id, type, name = "", x = 0, y = 0, width) => ({ id, type, name, x, y, ...(width ? { width } : {}) });
const wire = (from, to, port) => ({ from: { node: from, port: "out" }, to: { node: to, port } });

function fullAdder() {
  const nodes = [node("a", "input", "a"), node("b", "input", "b"), node("cin", "input", "cin"), node("p", "xor"), node("sum", "xor"), node("g", "and"), node("h", "and"), node("carry", "or"), node("os", "output", "sum"), node("oc", "output", "carry")];
  return { version: 1, name: "full_adder", nodes, wires: [wire("a","p","a"),wire("b","p","b"),wire("p","sum","a"),wire("cin","sum","b"),wire("a","g","a"),wire("b","g","b"),wire("p","h","a"),wire("cin","h","b"),wire("g","carry","a"),wire("h","carry","b"),wire("sum","os","in"),wire("carry","oc","in")] };
}

function rippleAdder(bits) {
  const nodes = [], wires = [];
  for (let i=0;i<bits;i++) nodes.push(node(`a${i}`,"input",`a${i}`),node(`b${i}`,"input",`b${i}`));
  nodes.push(node("cin","input","cin"));
  for (let i=0;i<bits;i++) {
    nodes.push(node(`p${i}`,"xor"),node(`s${i}`,"xor"),node(`g${i}`,"and"),node(`h${i}`,"and"));
    const carryIn = i ? `c${i-1}` : "cin";
    if (i<bits-1) nodes.push(node(`c${i}`,"or"));
    wires.push(wire(`a${i}`,`p${i}`,"a"),wire(`b${i}`,`p${i}`,"b"),wire(`p${i}`,`s${i}`,"a"),wire(carryIn,`s${i}`,"b"),wire(`a${i}`,`g${i}`,"a"),wire(`b${i}`,`g${i}`,"b"),wire(`p${i}`,`h${i}`,"a"),wire(carryIn,`h${i}`,"b"));
    if(i<bits-1) wires.push(wire(`g${i}`,`c${i}`,"a"),wire(`h${i}`,`c${i}`,"b"));
    nodes.push(node(`os${i}`,"output",`sum${i}`)); wires.push(wire(`s${i}`,`os${i}`,"in"));
  }
  const last = bits-1; nodes.push(node("gFinal","and"),node("hFinal","and"),node("cout","or"),node("oc","output","carry"));
  wires.push(wire(`a${last}`,"gFinal","a"),wire(`b${last}`,"gFinal","b"),wire(`p${last}`,"hFinal","a"),wire(last?`c${last-1}`:"cin","hFinal","b"),wire("gFinal","cout","a"),wire("hFinal","cout","b"),wire("cout","oc","in"));
  return {version:1,name:`ripple_${bits}`,nodes,wires};
}

function comparator(bits=2) {
  const bp = {version:1,name:"comparator",nodes:[],wires:[]};
  for(let i=0;i<bits;i++) bp.nodes.push(node(`a${i}`,"input",`a${i}`),node(`b${i}`,"input",`b${i}`));
  bp.nodes.push(node("eq","and"),node("eqout","output","equal"));
  let previousEq;
  for(let i=0;i<bits;i++) {
    bp.nodes.push(node(`x${i}`,"xor"),node(`same${i}`,"not"));
    bp.wires.push(wire(`a${i}`,`x${i}`,"a"),wire(`b${i}`,`x${i}`,"b"),wire(`x${i}`,`same${i}`,"in"));
    if(i===0) bp.wires.push(wire(`same${i}`,"eq","a")); else { bp.nodes.push(node(`eq${i}`,"and")); bp.wires.push(wire(previousEq,`eq${i}`,"a"),wire(`same${i}`,`eq${i}`,"b")); previousEq=`eq${i}`; }
    if(i===0) previousEq=`same${i}`;
    // greater-than term is a_i AND NOT b_i, gated by equality of all more-significant bits in the complete comparator below.
  }
  if(bits===1) bp.wires.push(wire("same0","eq","b")); else bp.wires.push(wire(previousEq,"eq","b"));
  bp.wires.push(wire("eq","eqout","in"));
  // Equality comparator example deliberately isolates the diagnostic from unsupported arithmetic.
  return bp;
}

export const DIAGNOSIS_EXAMPLES = [
  {id:"full-adder",title:"Tam toplayıcı",blueprint:fullAdder()},
  {id:"ripple-2",title:"2 bitlik ripple toplayıcı",blueprint:rippleAdder(2)},
  {id:"ripple-3",title:"3 bitlik ripple toplayıcı",blueprint:rippleAdder(3)},
  {id:"comparator-2",title:"2 bitlik eşitlik karşılaştırıcısı",blueprint:comparator(2)}
];

export function enumerateInputs(bp) {
  const inputs=bp.nodes.filter(n=>n.type==="input");
  if(inputs.length>20) throw new RangeError("Eksiksif tanı için en çok 20 giriş biti desteklenir.");
  const rows=[]; const count=2**inputs.length;
  for(let mask=0;mask<count;mask++) { const row={}; inputs.forEach((n,i)=>row[n.name]=(mask>>(inputs.length-i-1))&1); rows.push(row); }
  return rows;
}

export function createFaultCases(bp) {
  return [{id:"healthy",nodeId:null,originalType:null,replacementType:null},...bp.nodes.filter(n=>["and","or","xor"].includes(n.type)).flatMap(n=>["and","or","xor"].filter(t=>t!==n.type).map(t=>({id:`${n.id}:${n.type}->${t}`,nodeId:n.id,originalType:n.type,replacementType:t})))];
}

const applyFault=(bp,c)=>{const changed=clone(bp); if(c.nodeId) changed.nodes.find(n=>n.id===c.nodeId).type=c.replacementType; return changed;};
const signature=(bp,inputs)=>JSON.stringify(evaluate(bp,inputs).outputs);
function checkLimits(bp) {
  const inputBits=bp.nodes.filter(n=>n.type==="input").reduce((sum,n)=>sum+(n.width??1),0);
  const candidates=bp.nodes.filter(n=>["and","or","xor"].includes(n.type)).length;
  if(inputBits>7 || candidates>20 || bp.nodes.length>40 || bp.nodes.some(n=>["register","signal"].includes(n.type)||(n.width??1)!==1))
    throw new RangeError("Tanı sınırı aşıldı. En çok 7 tek bit giriş, 20 AND/OR/XOR adayı ve 40 tek bitli, kayıtsız blok desteklenir.");
}

export function diagnose(bp, faultCases=createFaultCases(bp), observations=[]) {
  checkLimits(bp);
  const inputs=enumerateInputs(bp), cases=faultCases.map(c=>({...c,bp:applyFault(bp,c)}));
  const table=new Map(cases.map(c=>[c.id,new Map(inputs.map(i=>[JSON.stringify(i),signature(c.bp,i)]))]));
  let remaining=cases.filter(c=>observations.every(o=>table.get(c.id).get(JSON.stringify(o.inputs))===JSON.stringify(o.expected)));
  const groups=[]; const grouped=new Map();
  for(const c of remaining) { const sig=inputs.map(i=>signature(c.bp,i)).join("|"); if(!grouped.has(sig))grouped.set(sig,[]); grouped.get(sig).push(c); }
  for(const members of grouped.values()) groups.push({caseIds:members.map(c=>c.id),candidates:members.filter(c=>c.nodeId).map(({nodeId,originalType,replacementType})=>({nodeId,originalType,replacementType})),indistinguishable:members.length>1,includesHealthy:members.some(c=>!c.nodeId)});
  let nextInput=null,best=Infinity;
  const remainingClasses=new Set(remaining.map(c=>inputs.map(i=>table.get(c.id).get(JSON.stringify(i))).join("|")));
  if(remainingClasses.size>1) for(const candidate of inputs) { if(observations.some(o=>JSON.stringify(o.inputs)===JSON.stringify(candidate))) continue; const partitions=new Map(); for(const c of remaining){const s=table.get(c.id).get(JSON.stringify(candidate));partitions.set(s,(partitions.get(s)||0)+1);} const worst=Math.max(0,...partitions.values()); if(worst<best){best=worst;nextInput=candidate;} }
  const resultObs=observations.map(o=>({inputs:o.inputs,expected:o.expected,observed:evaluate(bp,o.inputs).outputs,eliminatedCaseIds:cases.filter(c=>table.get(c.id).get(JSON.stringify(o.inputs))!==JSON.stringify(o.expected)).map(c=>c.id)}));
  return {groups,observations:resultObs,remainingCaseIds:remaining.map(c=>c.id),solved:groups.length===1&&groups[0].caseIds.length===1,nextInput,strategy:"greedy-minimax"};
}

export function measureDiagnosis(bp) {
  checkLimits(bp);
  const cases=createFaultCases(bp), inputs=enumerateInputs(bp), hypotheses=cases.map(c=>({c,bp:applyFault(bp,c)}));
  const groups=new Map(); for(const h of hypotheses){const s=inputs.map(i=>signature(h.bp,i)).join("|");if(!groups.has(s))groups.set(s,[]);groups.get(s).push(h.c.id);}
  const indistinguishableGroups=[...groups.values()].filter(g=>g.length>1);
  return {exampleId:DIAGNOSIS_EXAMPLES.find(e=>e.blueprint.name===bp.name)?.id??bp.name,inputCount:inputs.length,faultCount:cases.length-1,hypothesisCount:cases.length,indistinguishableGroups,distinguishableFaultCount:cases.length-indistinguishableGroups.reduce((n,g)=>n+g.length-1,0),worstCaseAdaptiveQueries:null,fixedAllInputQueries:inputs.length,groups:[...groups.values()]};
}
