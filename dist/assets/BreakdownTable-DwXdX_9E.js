import{j as e}from"./vendor-shaders-XEyrpDut.js";import{a as p}from"./vendor-recharts-D3XaIK2B.js";import{e as h}from"./ToolLayout-DY9YqCuq.js";import{l as s}from"./index-oCFBK3x3.js";/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]],b=s("chevron-down",u);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=[["path",{d:"m18 15-6-6-6 6",key:"153udz"}]],y=s("chevron-up",f);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]],g=s("download",j);function C({title:c="Year-by-Year Breakdown",filename:i,headers:n,rows:o,defaultOpen:l=!1}){const[a,x]=p.useState(l);return o.length===0?null:e.jsxs("div",{className:"border border-border bg-card",children:[e.jsxs("div",{className:"flex items-center justify-between px-4 py-3 border-b border-border/60 gap-3 flex-wrap",children:[e.jsxs("button",{type:"button",onClick:()=>x(t=>!t),className:"flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors",children:[a?e.jsx(y,{className:"w-4 h-4"}):e.jsx(b,{className:"w-4 h-4"}),e.jsx("span",{children:c}),e.jsxs("span",{className:"text-xs font-mono text-muted-foreground",children:["(",o.length," rows)"]})]}),e.jsxs("button",{type:"button",onClick:()=>h(i,n,o),className:"inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border hover:bg-secondary transition-colors",children:[e.jsx(g,{className:"w-3.5 h-3.5"}),"Export CSV"]})]}),a&&e.jsx("div",{className:"overflow-x-auto max-h-96 overflow-y-auto",children:e.jsxs("table",{className:"w-full text-sm",children:[e.jsx("thead",{className:"bg-secondary sticky top-0 z-10",children:e.jsx("tr",{children:n.map((t,r)=>e.jsx("th",{className:`px-4 py-2.5 text-[11px] font-mono uppercase tracking-wider text-muted-foreground border-b border-border whitespace-nowrap ${r===0?"text-left":"text-right"}`,children:t},t))})}),e.jsx("tbody",{className:"divide-y divide-border/50",children:o.map((t,r)=>e.jsx("tr",{className:"hover:bg-secondary/40 transition-colors",children:t.map((m,d)=>e.jsx("td",{className:`px-4 py-2.5 font-mono text-xs tabular-nums whitespace-nowrap ${d===0?"text-left font-medium text-foreground":"text-right text-muted-foreground"}`,children:m},d))},r))})]})})]})}export{C as B};
