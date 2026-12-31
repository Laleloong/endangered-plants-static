import { setupCommunity } from './community.js';
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const contact = {team:'陈伟乐课题组', institution:'浙江大学生命科学学院', address:'浙江省杭州市西湖区余杭塘路866号', maintainer:'郑锦龙', email:'22607044@zju.edu.cn'};
const page = document.body.dataset.page;
const main = $('#main');
const load = async path => { const response = await fetch(new URL(path, document.baseURI)); if (!response.ok) throw new Error(`无法读取 ${path}（HTTP ${response.status}）`); return response.json(); };
const error = message => `<div class="status error" role="alert">${esc(message)}</div>`;
const number = value => Number(value ?? 0).toLocaleString('zh-CN');
const pct = value => `${(Number(value) * 100).toFixed(2)}%`;
const idURL = id => `./detail.html?id=${encodeURIComponent(id)}`;

$('#sidebar').innerHTML = `<a class="brand" href="./index.html">濒危植物<br>微生物资源数据库<small>ENDANGERED PLANTS · MICROBIOME</small></a>
<nav class="nav" aria-label="主导航"><a class="${page==='home'?'active':''}" href="./index.html">首页</a><a class="${page!=='home'?'active':''}" href="./species.html">物种库</a></nav>
<section class="contact" id="project-contact"><h2>✉ &nbsp;项目联系<small>CONTACT &amp; TEAM</small></h2><dl><dt>建设团队</dt><dd><strong>${esc(contact.team)}</strong><br>${esc(contact.institution)}</dd><dt>通讯地址</dt><dd>${esc(contact.address)}</dd><dt>平台维护</dt><dd>${esc(contact.maintainer)}</dd><dt>电子邮箱</dt><dd><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></dd></dl></section>`;
$('#menu-toggle').addEventListener('click', event => { const open = document.body.classList.toggle('nav-open'); event.currentTarget.setAttribute('aria-expanded', String(open)); });

function card(s) {
  return `<article class="card" data-species="${esc(s.species_id)}"><img src="./${esc(s.cover_image)}" alt="${esc(s.chinese_name)}" loading="lazy"><div class="card-body"><h3>${esc(s.chinese_name)}</h3><div class="latin">${esc(s.scientific_name)}</div><div class="card-meta">${esc(s.family)} · ${esc(s.distribution)}</div><p class="summary">${esc(s.description)}</p><div class="badges"><span class="badge">${esc(s.protection_level || '保护信息待补充')}</span><span class="badge subtle">${s.status === 'Available' ? '数据可用' : esc(s.status || '暂无数据')}</span></div><div class="stats"><span>植物个体 <strong>${number(s.individual_count)}</strong></span><span>样本 <strong>${number(s.sample_count)}</strong></span></div><a class="card-link" href="${idURL(s.species_id)}">查看物种详情 →</a></div></article>`;
}
function metrics(t, count) { return `<div class="metrics"><div class="metric"><strong>${number(count)}</strong><span>物种数量</span></div><div class="metric"><strong>${number(t.individual_count)}</strong><span>个体数量</span></div><div class="metric"><strong>${number(t.sample_count)}</strong><span>样本数量</span></div><div class="metric"><strong>${number(t.otu_count)}</strong><span>OTU / ASV 数量</span></div></div>`; }
async function listing() {
  try {
    const data = await load('./data/species.json');
    if (!Array.isArray(data.species)) throw new Error('物种数据格式无效');
    const speciesOrder = ['SP007','SP006','SP005','SP004','SP001','SP002','SP003'];
    const orderedSpecies = speciesOrder.map(id => data.species.find(s => s.species_id === id));
    if (orderedSpecies.some(s => !s)) throw new Error('物种库排序数据不完整');
    const cards = orderedSpecies.map(card);
    if (page === 'home') {
      const homeIds = ['SP007','SP006','SP005','SP004'];
      const homeSpecies = homeIds.map(id => data.species.find(s => s.species_id === id));
      if (homeSpecies.some(s => !s)) throw new Error('首页代表物种数据不完整');
      main.innerHTML = `<header class="home-header"><div class="home-kicker">濒危植物 · 微生物资源</div><h1>濒危植物微生物资源数据库</h1><p>Endangered Plant Microbiome Database</p></header>
      <section class="home-section home-intro"><h2>项目简介</h2><article class="home-intro-card"><h3>重点保护濒危植物微生物资源数据库</h3><p>我国拥有丰富的重点保护和珍稀濒危植物资源。受生境变化和人类活动等因素影响，部分植物面临种群衰退、更新受限等问题。植物相关微生物在营养获取、环境适应、抗逆响应和种群维持过程中发挥重要作用，但目前相关数据较为分散，缺乏统一的整理、关联与展示平台。</p><p>本数据库以国家级重点保护濒危植物为主要对象，整合物种、个体、样本及微生物群落信息，建立“物种—个体—样本—OTU/分类单元”的多层级关联结构，实现植物信息浏览、样本追溯、OTU检索、群落组成展示及关联查询。通过标准化的数据管理和可视化展示，为重点保护植物微生物多样性研究、关键微生物类群筛选以及植物保护与种群恢复研究提供数据支撑。</p></article></section>
      <section class="home-section home-species"><div class="section-head"><div><h2>收录物种</h2><p>查看植物档案及其微生物群落。</p></div><a href="./species.html">查看全部物种 →</a></div><div class="cards">${homeSpecies.map(card).join('')}</div><a class="all-link" href="./species.html">查看全部物种 →</a></section>
      <section class="home-section home-overview"><div class="section-head"><div><h2>数据概览</h2><p>统计来自当前数据库。</p></div></div>${metrics(data.totals, data.species.length)}</section>`;
    } else main.innerHTML = `<div class="page-heading"><span class="eyebrow">SPECIES COLLECTION</span><h1>物种库</h1><p>浏览已收录的 ${number(data.species.length)} 个物种及其微生物资源。</p></div><div class="cards">${cards.join('')}</div>`;
  } catch (e) { main.innerHTML = error(`加载失败：${e.message}。请确认通过本地静态服务器打开，并检查数据文件。`); }
}

const rankNames = {phylum:'门',class:'纲',order:'目',family:'科',genus:'属',species:'种'};
const compartmentNames = {all:'全部采样部位',root_endosphere:'根内',rhizosphere:'根际'};
function renderMap(profile) {
  const sites = profile?.survey_sites || [];
  const list = $('#site-list');
  list.innerHTML = sites.map(s => `<li>${esc(s.location || '地点未提供')} · ${esc(s.date || '日期未提供')}</li>`).join('');
  if (!window.echarts || !window.echarts.getMap('china')) { $('#map-status').innerHTML = error('地图资源加载失败，请检查本地地图脚本。'); return; }
  const places = new Map();
  for (const s of sites) {
    if (!Number.isFinite(s.longitude) || !Number.isFinite(s.latitude) || Math.abs(s.longitude)>180 || Math.abs(s.latitude)>90) continue;
    const key = `${s.longitude},${s.latitude}`; if (!places.has(key)) places.set(key,{name:s.location,value:[s.longitude,s.latitude],sites:[]}); places.get(key).sites.push(s);
  }
  if (!places.size) $('#map-status').innerHTML = '<div class="status">暂无可展示的采样地点坐标。</div>';
  const container = $('#map'), map = window.echarts.init(container);
  map.setOption({tooltip:{trigger:'item',confine:true,formatter:p => (p.data?.sites || []).map(s => `${esc(s.location)}<br>采样日期：${esc(s.date || '未提供')}`).join('<br><br>')},geo:{map:'china',roam:true,label:{show:false},itemStyle:{areaColor:'#edf3ea',borderColor:'#a8bfaa'},emphasis:{itemStyle:{areaColor:'#d9e9d7'}}},series:[{type:'scatter',coordinateSystem:'geo',data:[...places.values()],symbolSize:12,itemStyle:{color:'#3e7951'},emphasis:{itemStyle:{color:'#205634'}}}]});
  function fitSites() {
    map.resize();
    const points = [...places.values()];
    if (!points.length) return;
    const xs=points.map(p=>p.value[0]), ys=points.map(p=>p.value[1]);
    const center=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
    // Measure the map projection at zoom 1, then fit all points within the container.
    map.setOption({geo:{center,zoom:1}});
    let zoom;
    if (points.length === 1) {
      const name=points[0].name || '';
      zoom = /省$/.test(name) ? 2.5 : /县/.test(name) ? 4 : 5;
    } else {
      const pixels=points.map(p=>map.convertToPixel({geoIndex:0},p.value));
      const px=pixels.map(p=>p[0]), py=pixels.map(p=>p[1]);
      const width=Math.max(...px)-Math.min(...px), height=Math.max(...py)-Math.min(...py);
      zoom=Math.min(5, width ? container.clientWidth*0.7/width : 5, height ? container.clientHeight*0.7/height : 5);
      zoom=Math.max(0.5,zoom);
    }
    map.setOption({geo:{center,zoom}});
  }
  fitSites();
  if (window.ResizeObserver) new ResizeObserver(fitSites).observe(container);
  else window.addEventListener('resize',fitSites);
}
async function detail() {
  const id = new URLSearchParams(location.search).get('id');
  if (!id || !/^SP\d+$/.test(id)) { main.innerHTML=error('物种标识无效，请返回物种库选择物种。'); return; }
  try {
    const [speciesData, index, maps] = await Promise.all([load('./data/species.json'),load('./data/datasets.json'),load('./data/maps.json')]);
    const s = speciesData.species.find(item => item.species_id === id);
    if (!s) throw new Error('找不到指定物种');
    const profile = maps.profiles[id] || {};
    const datasets = index.datasets.filter(item => item.species_id === id);
    document.title = `${s.chinese_name} · 物种详情`;
    main.innerHTML = `<div class="breadcrumb"><a href="./species.html">物种库</a> / ${esc(s.chinese_name)}</div><section class="profile"><div><img src="./${esc(s.cover_image)}" alt="${esc(s.chinese_name)}"><p class="caption">${esc(profile.image_caption || '')} ${esc(profile.image_attribution || '')} ${esc(profile.image_license || '')}${profile.image_source ? ` · <a href="${esc(profile.image_source)}" target="_blank" rel="noopener noreferrer">图片来源</a>` : ''}</p></div><div><span class="eyebrow">SPECIES PROFILE · ${esc(s.species_id)}</span><h1>${esc(s.chinese_name)}</h1><p class="scientific">${esc(s.scientific_name)}</p><div class="facts"><div><span>科名</span>${esc(s.family)}</div><div><span>分布</span>${esc(s.distribution)}</div><div><span>保护等级</span>${esc(s.protection_level)}</div><div><span>IUCN 全球评估</span>${esc(s.iucn?.code && s.iucn?.chinese ? `${s.iucn.code}（${s.iucn.chinese}）` : (s.iucn_status || '暂无可核实的 IUCN 全球评估'))}</div></div><p class="full-description">${esc(s.description)}</p></div></section><section class="panel"><span class="eyebrow">SAMPLING LOCATIONS</span><h2>采样地点与时间</h2><div id="map-status"></div><div id="map" class="map" aria-label="采样地点示意地图"></div><ul id="site-list" class="site-list" aria-label="采样记录"></ul></section><section class="panel"><span class="eyebrow">MICROBIAL COMMUNITY</span><h2>微生物群落</h2><p class="panel-intro">切换数据集、采样部位与分类层级，查看 Top 10 相对丰度及其他类别。</p><div id="community"><div class="loading">正在加载数据集…</div></div></section>`;
    renderMap(profile);
    setupCommunity(datasets, { $, esc, load, error, number, pct, rankNames, compartmentNames });
  } catch(e) { main.innerHTML=error(`加载失败：${e.message}。请检查物种数据与资源文件。`); }
}
if (page==='detail') detail(); else listing();
