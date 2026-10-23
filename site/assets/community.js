// Values, ranking and “other” come directly from the reviewed static export.
export function setupCommunity(datasets, { $, esc, load, error, number, pct, rankNames, compartmentNames }) {
  const target = $('#community');
  if (!datasets.length) { target.innerHTML='<div class="status">该物种暂无可展示的数据集。</div>'; return; }
  target.innerHTML = `<div class="community-controls"><label>测序数据集<select id="dataset">${datasets.map(d=>`<option value="${esc(d.dataset_id)}">${esc(d.dataset_name)}</option>`).join('')}</select></label><label>采样部位<select id="compartment"></select></label></div><fieldset class="rank-controls"><legend>分类层级</legend>${Object.entries(rankNames).map(([key,label],i)=>`<label><input type="radio" name="rank" value="${key}" ${i===0?'checked':''}><span>${label}</span></label>`).join('')}</fieldset><p id="dataset-meta" class="note"></p><div id="community-status" aria-live="polite"></div><div id="community-results" hidden><div class="community-charts"><section class="community-chart-panel"><h3>整体群落相对丰度</h3><div id="donut-chart" class="community-chart" aria-label="整体群落相对丰度环形图"></div><ul id="community-legend" class="community-legend" aria-label="分类单元图例"></ul></section><section class="community-chart-panel"><h3>Top 10 分类单元</h3><div id="bar-chart" class="community-chart" aria-label="Top 10 分类单元条形图"></div></section></div><p class="note">扇区表示所展示类别的相对比例；百分比直接使用导出值，不重新归一化。</p></div>`;
  const dataset=$('#dataset'), part=$('#compartment'), status=$('#community-status'), results=$('#community-results'), legend=$('#community-legend');
  let donut=null, bar=null, serial=0; const cache=new Map();
  // A stable hash-derived HSL colour associates a taxon with the same colour across redraws.
  function colour(name) { let h=2166136261; for(const ch of name) { h=Math.imul(h ^ ch.codePointAt(0),16777619); } h >>>= 0; return `hsl(${h%360},${50+(h>>>9)%22}%,${36+(h>>>18)%18}%)`; }
  function clear() { legend.innerHTML=''; results.hidden=true; if(donut)donut.clear(); if(bar)bar.clear(); }
  function showData(data) {
    const rank=$('input[name="rank"]:checked').value, group=data.groups?.[part.value]?.[rank];
    clear();
    if (!group || !Array.isArray(group.top10) || !group.top10.length) { status.innerHTML='<div class="status">该组合暂无群落数据。</div>'; return; }
    if (!Number.isFinite(group.sample_count) || !Number.isFinite(group.others) || group.top10.some(r => typeof r.taxon !== 'string' || !Number.isFinite(r.abundance))) { status.innerHTML=error('群落数据缺少必要数值，无法展示。'); return; }
    const top=group.top10.map(row=>({...row,color:colour(row.taxon)}));
    const rows=[...top,{taxon:'其他',abundance:group.others,color:'#aab3ac'}];
    status.innerHTML=`<p class="note">有效样本数：<strong id="sample-count">${number(group.sample_count)}</strong></p>`;
    results.hidden=false;
    legend.innerHTML=rows.map(row=>`<li><span class="legend-dot" style="background:${row.color}"></span><span class="legend-name">${esc(row.taxon)}</span><strong>${pct(row.abundance)}</strong></li>`).join('');
    if (!window.echarts) { status.insertAdjacentHTML('beforeend',error('图表脚本加载失败，图例中的数值仍可查看。')); return; }
    if (!donut) { donut=echarts.init($('#donut-chart')); bar=echarts.init($('#bar-chart')); window.addEventListener('resize',()=>{donut.resize();bar.resize();}); }
    donut.setOption({tooltip:{trigger:'item',confine:true,formatter:p=>`${esc(p.name)}：${pct(p.value)}`},title:{text:'群落组成',subtext:'Top 10 + 其他',left:'center',top:'42%',textStyle:{fontSize:15,color:'#285943'},subtextStyle:{fontSize:12,color:'#627267'}},series:[{type:'pie',radius:['48%','72%'],center:['50%','50%'],avoidLabelOverlap:true,label:{show:false},data:rows.map(r=>({name:r.taxon,value:r.abundance,itemStyle:{color:r.color}}))}]},true);
    bar.setOption({grid:{left:5,right:58,top:12,bottom:28,containLabel:true},tooltip:{trigger:'axis',confine:true,axisPointer:{type:'shadow'},formatter:p=>`${esc(p[0].name)}：${pct(p[0].value)}`},xAxis:{type:'value',splitNumber:3,axisLabel:{fontSize:10,formatter:v=>`${(v*100).toFixed(0)}%`}},yAxis:{type:'category',inverse:true,data:top.map(r=>r.taxon),axisLabel:{fontSize:10,formatter:v=>v.length>10?v.slice(0,9)+'…':v}},series:[{type:'bar',barMaxWidth:22,label:{show:true,position:'right',formatter:p=>pct(p.value),fontSize:11,color:'#405649'},data:top.map(r=>({value:r.abundance,itemStyle:{color:r.color}}))}]},true);
    donut.resize(); bar.resize();
  }
  async function update() {
    const id=dataset.value, request=++serial; clear(); status.innerHTML='<div class="loading">正在加载群落数据…</div>';
    try { let data=cache.get(id); if(!data){ data=await load(`./data/datasets/${encodeURIComponent(id)}.json`); if(data.dataset_id!==id)throw new Error('数据集标识不匹配'); cache.set(id,data); } if(request===serial)showData(data); }
    catch(e){if(request===serial)status.innerHTML=error(`群落数据加载失败：${e.message}`);}
  }
  function selectDataset() { const selected=datasets.find(d=>d.dataset_id===dataset.value), previous=part.value, parts=['all',...(selected.compartments||[])]; part.innerHTML=parts.map(k=>`<option value="${esc(k)}">${esc(compartmentNames[k]||k)}</option>`).join(''); if(parts.includes(previous))part.value=previous; $('#dataset-meta').textContent=`${selected.marker_region||'标记未提供'} · ${selected.target_group||'目标类群未提供'}`; update(); }
  dataset.addEventListener('change',selectDataset); part.addEventListener('change',update); target.querySelectorAll('input[name="rank"]').forEach(input=>input.addEventListener('change',update)); selectDataset();
}
