// 构件说明库：每个构件的名称、所属图层、颜色、爆炸方向与教学说明
// explode: 爆炸视图中的移动方向 [x, y, z]，z 分量会乘以左右舷符号
window.HULL_LAYERS = [
  { id: 'shell', name: '外板', en: 'Shell plating' },
  { id: 'deck',  name: '甲板', en: 'Deck' },
  { id: 'db',    name: '双层底', en: 'Double bottom' },
  { id: 'tanks', name: '底边舱 / 顶边舱', en: 'Hopper & topside tanks' },
  { id: 'frame', name: '舷侧骨架', en: 'Side framing' },
  { id: 'bhd',   name: '横舱壁', en: 'Transverse bulkhead' },
  { id: 'hatch', name: '舱口', en: 'Hatch' },
];

window.HULL_PARTS = {
  // ───────── 外板 ─────────
  keelPlate: {
    zh: '平板龙骨', en: 'Flat keel plate', layer: 'shell', color: '#b5523b', explode: [0, -1.4, 0],
    desc: '位于船底中线处的一列船底外板，是船体梁“下翼板”中最靠下的部分。',
    points: [
      '厚度和宽度一般都大于相邻的船底板：进坞时它要直接压在龙骨墩上，还处在弯曲应力最大的位置。',
      '与内部的中桁材对齐，两者共同组成船底的“中心脊梁”。',
      '在纵骨架式船底里，平板龙骨本身也有纵向骨材支撑。',
    ],
    related: ['centerGirder', 'bottomShell'],
  },
  bottomShell: {
    zh: '船底板', en: 'Bottom shell plating', layer: 'shell', color: '#c8674e', explode: [0, -1.2, 0.5],
    desc: '构成船底的外板，承受舷外水压力，同时是总纵弯曲时船体梁的下翼板。',
    points: [
      '中拱（hogging）时受拉，中垂（sagging）时受压。受压时容易屈曲，所以要密排船底纵骨来提高稳定性。',
      '散货船船底采用纵骨架式：板由纵骨支撑，纵骨再由实肋板支撑。',
      '板的厚度由水压、总纵强度和屈曲三方面校核共同决定。',
    ],
    related: ['bottomLong', 'solidFloor', 'keelPlate'],
  },
  bilgeStrake: {
    zh: '舭列板', en: 'Bilge strake', layer: 'shell', color: '#d07a5c', explode: [0, -0.7, 1.1],
    desc: '连接船底和舷侧的圆弧形外板，所在区域叫“舭部”。',
    points: [
      '舭部半径是船型设计参数之一，本模型取 R = 2.0 m。',
      '圆弧板本身稳定性较好，所以舭部纵骨可以少设，甚至不设。',
      '舭龙骨就焊在舭列板上。',
    ],
    related: ['bilgeKeel', 'hopperWeb'],
  },
  sideShell: {
    zh: '舷侧外板', en: 'Side shell plating', layer: 'shell', color: '#d98b6a', explode: [0, 0, 1.6],
    desc: '船体两侧的外板，承受舷外水压力和波浪冲击。',
    points: [
      '总纵弯曲时，剪力主要由舷侧外板承担（散货船没有纵舱壁）。',
      '本模型是单舷侧散货船：货舱段的舷侧板直接由横向舷侧肋骨支撑；底边舱、顶边舱段的舷侧板则由纵骨支撑。',
      '新造的大型散货船很多采用双舷侧结构，以提高抗破损能力。',
    ],
    related: ['sideFrame', 'sheerStrake', 'hopperLong', 'topsideLong'],
  },
  sheerStrake: {
    zh: '舷顶列板', en: 'Sheer strake', layer: 'shell', color: '#e09f78', explode: [0, 0.3, 1.6],
    desc: '舷侧外板最上面的一列，与甲板边板相接。',
    points: [
      '处在离中和轴最远的位置，总纵弯曲应力最大，所以通常比一般舷侧板厚。',
      '上缘要尽量避免焊接附件或开孔，防止裂纹从这里起裂。',
      '它和甲板边板一起组成“船体梁上翼缘的角部”，是强度上的关键区域。',
    ],
    related: ['stringerPlate', 'sideShell'],
  },
  bilgeKeel: {
    zh: '舭龙骨', en: 'Bilge keel', layer: 'shell', color: '#8f3f2d', explode: [0, -1.0, 2.0],
    desc: '沿舭部外侧纵向布置的一条板，作用是减小横摇。',
    points: [
      '属于“被动减摇”装置，靠增大横摇阻尼来减小摇幅。',
      '一般只布置在船中附近一段长度内，两端要逐渐过渡。',
      '通常先在舭列板上焊一条扁钢垫板，再把舭龙骨焊到垫板上。这样舭龙骨受损时，裂纹不容易扩展到外板。',
      '舭龙骨不能超出船宽和基线范围，以免靠泊或进坞时被碰坏。',
    ],
    related: ['bilgeStrake'],
  },

  // ───────── 甲板 ─────────
  deckPlate: {
    zh: '强力甲板', en: 'Strength deck plating', layer: 'deck', color: '#4e7fb5', explode: [0, 1.3, 0.4],
    desc: '主甲板上舱口线以外的连续甲板板，是总纵弯曲时船体梁的上翼板。',
    points: [
      '中拱时受拉，中垂时受压。',
      '散货船舱口很大，只有舱口线以外这一圈连续的甲板才计入总纵强度。',
      '这一段甲板下面就是顶边舱，所以采用纵骨架式（见“甲板纵骨”）。',
    ],
    related: ['stringerPlate', 'deckLong', 'crossDeck'],
  },
  stringerPlate: {
    zh: '甲板边板', en: 'Deck stringer plate', layer: 'deck', color: '#3a6aa0', explode: [0, 1.3, 0.9],
    desc: '强力甲板最外侧的一列板，与舷顶列板相接。',
    points: [
      '和舷顶列板一样处在高应力区，通常也比较厚。',
      '它与舷顶列板的连接方式有直角焊接和圆弧形舷边（rounded gunwale）两种。',
    ],
    related: ['sheerStrake', 'deckPlate'],
  },
  deckLong: {
    zh: '甲板纵骨', en: 'Deck longitudinals', layer: 'deck', color: '#7aa5d6', explode: [0, 0.9, 0.4],
    desc: '焊在强力甲板下表面、沿船长方向布置的骨材，位于顶边舱内。',
    points: [
      '提高甲板板受压时的屈曲强度，并且直接参与总纵强度。',
      '支撑点是顶边舱横向强框，纵骨从强框上的切口（slot）中穿过。',
      '图中为角钢（L 型），实船也常用球扁钢或 T 型材。',
    ],
    related: ['deckPlate', 'topsideWeb'],
  },
  crossDeck: {
    zh: '舱口间甲板', en: 'Cross deck', layer: 'deck', color: '#5f8fc2', explode: [0.8, 1.3, 0],
    desc: '相邻两个舱口之间的横向甲板条，正好位于横舱壁上方。',
    points: [
      '它把两舷的甲板连在一起，承受横向载荷和扭转变形，防止货舱开口两侧向外张开。',
      '舱口角隅（舱口线与舱口间甲板交汇的拐角）是典型的应力集中区，通常做成圆角，并局部加厚（嵌入厚板）。',
      '一般采用横骨架式，下面由上墩支撑。',
    ],
    related: ['upperStool', 'hatchEndCoaming', 'deckPlate'],
  },

  // ───────── 双层底 ─────────
  centerGirder: {
    zh: '中桁材', en: 'Centre girder', layer: 'db', color: '#5a9a5a', explode: [0, -0.6, 0],
    desc: '双层底内位于船中线上的纵向竖板，从船底板一直连到内底板。',
    points: [
      '沿船长连续布置，是双层底中最重要的纵向构件。',
      '进坞时承受龙骨墩的集中反力，与平板龙骨一起把这个力分散出去。',
      '通常是水密的，把双层底舱分成左右两半，有利于控制自由液面。',
    ],
    related: ['keelPlate', 'solidFloor', 'sideGirder'],
  },
  sideGirder: {
    zh: '旁桁材', en: 'Side girder', layer: 'db', color: '#73b373', explode: [0, -0.6, 0.6],
    desc: '中桁材两侧的纵向竖板，和中桁材一起支撑实肋板。',
    points: [
      '本模型每舷两道：z = 5 m 一道；z = 10 m 一道，正好在底边舱斜板与内底板相交的“折角”下方，用来支撑这个折角。',
      '板上开有椭圆形的减轻孔，用来减轻重量，人员也可以从孔中通行检查。',
      '减轻孔边缘距离板边要足够远，一般开在板高的中部。',
    ],
    related: ['centerGirder', 'solidFloor', 'hopperSlope'],
  },
  solidFloor: {
    zh: '实肋板', en: 'Solid floor', layer: 'db', color: '#8fcc8f', explode: [0, -0.3, 0.3],
    desc: '双层底内的横向竖板，与桁材交叉构成格栅。',
    points: [
      '纵骨架式双层底中，每隔若干个肋距设置一道实肋板（本模型为每 3 个肋距 = 2.55 m）。',
      '它是船底纵骨和内底纵骨的支撑点；纵骨从板上的切口中穿过。',
      '在横舱壁下墩下方、货物重载区域，实肋板会加密布置。',
      '板上开有减轻孔，作用和旁桁材上的一样。',
    ],
    related: ['bottomLong', 'innerBottomLong', 'sideGirder', 'hopperWeb'],
  },
  innerBottom: {
    zh: '内底板', en: 'Inner bottom plating', layer: 'db', color: '#4a8a4a', explode: [0, 0.5, 0],
    desc: '双层底的顶板，也就是货舱的舱底板（tank top）。',
    points: [
      '直接承受散货重量，还要经受抓斗卸货时的撞击和磨损，所以通常加厚。',
      '与船底板构成“双层底”：船底板触礁破损时，内底板还能保持水密，起到第二道屏障的作用。',
      '双层底空间可用作压载水舱或燃油舱。',
    ],
    related: ['innerBottomLong', 'lowerStool', 'hopperSlope'],
  },
  bottomLong: {
    zh: '船底纵骨', en: 'Bottom longitudinals', layer: 'db', color: '#a6d9a6', explode: [0, -0.9, 0.3],
    desc: '焊在船底板上、沿船长方向布置的骨材，间距约 0.85 m。',
    points: [
      '板 → 纵骨 → 实肋板 → 桁材 → 外板 / 舱壁：这是纵骨架式结构里典型的“力流传递路径”。',
      '它们穿过实肋板的切口，在切口处一般用补板或肘板连接。',
      '纵骨的端部和穿越处是疲劳裂纹的高发部位。',
    ],
    related: ['bottomShell', 'solidFloor'],
  },
  innerBottomLong: {
    zh: '内底纵骨', en: 'Inner bottom longitudinals', layer: 'db', color: '#c2e6c2', explode: [0, 0.2, 0.3],
    desc: '焊在内底板下表面的纵向骨材，位于双层底内部，从货舱里看不到。',
    points: [
      '骨材装在内底板下方，货舱底面保持光滑，便于清舱和抓斗作业。',
      '跨距与船底纵骨相同，同样由实肋板支撑。',
    ],
    related: ['innerBottom', 'solidFloor'],
  },

  // ───────── 底边舱 / 顶边舱 ─────────
  hopperSlope: {
    zh: '底边舱斜板', en: 'Hopper sloping plate', layer: 'tanks', color: '#b58a3a', explode: [0, -0.2, 0.9],
    desc: '货舱底部两侧的斜板，与舷侧、船底围成三角形的底边舱。',
    points: [
      '倾角约 40°～50°（本模型为 45°）。货物会沿斜板自动向舱中部滑落，方便抓斗卸货和清舱，这叫“自动平舱”。',
      '底边舱一般用作压载水舱。',
      '斜板与内底板相交的折角是应力集中点，下方要有旁桁材支撑。',
    ],
    related: ['hopperWeb', 'hopperLong', 'sideGirder', 'innerBottom'],
  },
  hopperWeb: {
    zh: '底边舱横向强框', en: 'Hopper transverse web', layer: 'tanks', color: '#cfa155', explode: [0, -0.3, 1.0],
    desc: '底边舱内的横向强框架，与实肋板在同一个肋位上。',
    points: [
      '实肋板、底边舱强框、舷侧肋骨、顶边舱强框连起来，构成一个完整的“横向强框架环”，保证横截面不变形（横向强度）。',
      '它是底边舱斜板纵骨、舷侧纵骨和船底纵骨的支撑点。',
      '中间开有大孔，用于减轻重量和人员通行。',
    ],
    related: ['solidFloor', 'hopperLong', 'hopperSlope'],
  },
  hopperLong: {
    zh: '底边舱纵骨', en: 'Hopper tank longitudinals', layer: 'tanks', color: '#e3c27f', explode: [0, -0.2, 1.0],
    desc: '底边舱内焊在斜板和舷侧板上的纵骨。',
    points: [
      '可以看到底边舱四周的板全部采用纵骨架式。',
      '舷侧纵骨只布置在底边舱和顶边舱的高度范围内；中间货舱段的舷侧改用横向肋骨。',
    ],
    related: ['hopperSlope', 'hopperWeb', 'sideShell'],
  },
  topsideSlope: {
    zh: '顶边舱斜板', en: 'Topside tank sloping plate', layer: 'tanks', color: '#8a5ab5', explode: [0, 0.6, 0.9],
    desc: '货舱上部两侧的斜板，与甲板、舷侧围成顶边舱。',
    points: [
      '倾角约 30°，接近谷物的自然休止角。货舱装满后，舱顶两侧不会留下空档，可以减少货物在航行中移动（防止“移货”导致船舶倾覆）。',
      '顶边舱一般用作压载舱。它的位置高，压载后可以提高重心，改善空船时的横摇和稳性。',
    ],
    related: ['topsideWeb', 'topsideLong', 'topsideVert'],
  },
  topsideVert: {
    zh: '顶边舱竖板', en: 'Topside tank vertical strake', layer: 'tanks', color: '#7a4aa5', explode: [0, 0.8, 0.6],
    desc: '顶边舱靠船中一侧的短竖板，从斜板上缘连到甲板。',
    points: [
      '它与舱口纵向围板在同一纵剖面上，使围板的载荷可以直接传到顶边舱结构里。',
      '相当于舱口边的纵桁（hatch side girder）。',
    ],
    related: ['hatchSideCoaming', 'topsideSlope'],
  },
  topsideWeb: {
    zh: '顶边舱横向强框', en: 'Topside transverse web', layer: 'tanks', color: '#a77fd0', explode: [0, 0.8, 1.0],
    desc: '顶边舱内的横向强框架，是甲板纵骨、斜板纵骨和舷侧纵骨的支撑点。',
    points: [
      '与底边舱强框、实肋板设在同一个肋位上，共同组成横向强框架环。',
      '中间开有大的减轻孔。',
    ],
    related: ['deckLong', 'topsideLong', 'hopperWeb'],
  },
  topsideLong: {
    zh: '顶边舱纵骨', en: 'Topside tank longitudinals', layer: 'tanks', color: '#c9adec', explode: [0, 0.6, 1.0],
    desc: '顶边舱内焊在斜板和舷侧板上的纵骨。',
    points: [
      '顶边舱靠近甲板，总纵弯曲应力大，所以采用纵骨架式。',
    ],
    related: ['topsideSlope', 'topsideWeb'],
  },

  // ───────── 舷侧骨架 ─────────
  sideFrame: {
    zh: '舷侧肋骨', en: 'Side frame (hold frame)', layer: 'frame', color: '#3aa5a5', explode: [0, 0, 1.3],
    desc: '货舱舷侧的竖向骨材，每个肋位一根（肋距 0.85 m），属于横骨架式。',
    points: [
      '注意整体布局：双层底、底边舱、顶边舱和甲板都是纵骨架式，只有货舱舷侧是横骨架式，所以单舷侧散货船属于“混合骨架式”。',
      '舷侧肋骨承受舷外水压和货物压力，上下两端分别由肘板连接到顶边舱和底边舱。',
      '历史上单舷侧散货船曾多次因舷侧肋骨腐蚀、脱落而沉没，这促成了船级社的专门检验要求和双舷侧设计。',
    ],
    related: ['frameBracketLower', 'frameBracketUpper', 'sideShell'],
  },
  frameBracketLower: {
    zh: '肋骨下肘板', en: 'Lower frame bracket', layer: 'frame', color: '#2b8a8a', explode: [0, -0.2, 1.3],
    desc: '把舷侧肋骨下端连接到底边舱斜板的三角形肘板。',
    points: [
      '肘板可以减小肋骨的有效跨距，并使端部应力平缓过渡。',
      '肘板趾端（toe）是疲劳裂纹和腐蚀的高发部位，检验时要重点检查。',
    ],
    related: ['sideFrame', 'hopperSlope'],
  },
  frameBracketUpper: {
    zh: '肋骨上肘板', en: 'Upper frame bracket', layer: 'frame', color: '#5cc2c2', explode: [0, 0.2, 1.3],
    desc: '把舷侧肋骨上端连接到顶边舱斜板的三角形肘板。',
    points: [
      '作用与下肘板相同。',
      '肘板的自由边实船常做成圆弧，并加装面板。',
    ],
    related: ['sideFrame', 'topsideSlope'],
  },

  // ───────── 横舱壁 ─────────
  corrBhd: {
    zh: '槽型舱壁', en: 'Corrugated bulkhead', layer: 'bhd', color: '#c24a7a', explode: [1.4, 0, 0],
    desc: '把船体分隔成一个个货舱的横向水密舱壁，用压成波纹（槽形）的板代替“平板 + 扶强材”。',
    points: [
      '槽形本身就有很大的抗弯刚度，不需要另加扶强材，表面光滑，便于清舱，也不容易积存货物。',
      '本模型为竖向槽形，由下墩和上墩支撑，以缩短跨距。',
      '槽型舱壁需要校核相邻货舱进水后的强度（IACS UR S18）。',
      '横舱壁还提供抗沉性所需的分舱，同时增强船体的横向强度。',
    ],
    related: ['lowerStool', 'upperStool', 'bhdSidePlate'],
  },
  bhdSidePlate: {
    zh: '舱壁端部平板（简化）', en: 'Bulkhead end plate (simplified)', layer: 'bhd', color: '#a83a66', explode: [1.4, 0, 0.3],
    desc: '模型中用一块平板把槽型舱壁延伸到舷侧。',
    points: [
      '这是建模简化。实船中槽形一般延伸到舷侧附近，端部设置导流板（shedder plate）和角撑板（gusset plate）等过渡结构。',
    ],
    related: ['corrBhd'],
  },
  lowerStool: {
    zh: '下墩', en: 'Lower stool', layer: 'bhd', color: '#d97aa0', explode: [1.0, -0.3, 0],
    desc: '槽型舱壁底部的梯形箱体结构，坐落在内底板上。',
    points: [
      '抬高了槽型舱壁的底端，缩短槽形的跨距；同时把舱壁的力平缓地传给双层底。',
      '斜板便于货物滑落。',
      '下墩下方的双层底内必须对应布置实肋板和桁材（结构对齐原则）。',
      '内部设有横隔板（diaphragm），本模型未画出。',
    ],
    related: ['corrBhd', 'innerBottom', 'solidFloor'],
  },
  upperStool: {
    zh: '上墩', en: 'Upper stool', layer: 'bhd', color: '#e8a3c0', explode: [1.0, 0.6, 0],
    desc: '槽型舱壁顶部的箱体结构，固定在舱口间甲板下方。',
    points: [
      '与下墩一样缩短槽形跨距，并把舱壁顶端的力传给舱口间甲板。',
      '两端与顶边舱相连。',
    ],
    related: ['corrBhd', 'crossDeck'],
  },

  // ───────── 舱口 ─────────
  hatchSideCoaming: {
    zh: '舱口纵向围板', en: 'Hatch side coaming', layer: 'hatch', color: '#c2a23a', explode: [0, 1.8, 0.2],
    desc: '围在舱口两侧、高出甲板的竖板。',
    points: [
      '防止甲板上浪的海水进入货舱，同时是舱口盖的支承。',
      '根据《国际载重线公约》，露天甲板上“位置 1”的舱口围板高度不小于 600 mm（本模型约 1.8 m，大型散货船的常见值）。',
      '多数散货船的舱口围板沿船长不连续，通常不计入总纵强度。',
    ],
    related: ['coamingTopPlate', 'coamingStay', 'hatchCover', 'topsideVert'],
  },
  hatchEndCoaming: {
    zh: '舱口端围板', en: 'Hatch end coaming', layer: 'hatch', color: '#a88a2a', explode: [0.6, 1.8, 0],
    desc: '舱口前后两端的横向围板。',
    points: [
      '与纵向围板一起组成封闭的舱口围，位置在舱口间甲板的边缘。',
    ],
    related: ['hatchSideCoaming', 'crossDeck'],
  },
  coamingTopPlate: {
    zh: '围板顶板', en: 'Coaming top plate', layer: 'hatch', color: '#e3c55a', explode: [0, 2.0, 0.2],
    desc: '围板顶端的水平面板。',
    points: [
      '提高围板的刚度，同时作为舱口盖压紧密封条的支承面。',
    ],
    related: ['hatchSideCoaming', 'hatchCover'],
  },
  coamingStay: {
    zh: '围板肘板', en: 'Coaming stay', layer: 'hatch', color: '#8a7020', explode: [0, 1.6, 0.4],
    desc: '在甲板上从外侧支撑舱口围板的三角形肘板。',
    points: [
      '防止围板在上浪冲击或舱口盖载荷作用下向外倾倒。',
      '下端应落在甲板下方的结构（纵骨或强框）上，避免甲板局部变形。',
    ],
    related: ['hatchSideCoaming', 'deckPlate'],
  },
  hatchCover: {
    zh: '舱口盖', en: 'Hatch cover', layer: 'hatch', color: '#6f7f8f', explode: [0, 3.0, 0.4],
    desc: '封闭舱口的钢质盖板，本模型为两块侧移式（side-rolling）舱盖。',
    points: [
      '必须保证风雨密，靠橡胶密封条和压紧装置实现。',
      '常见形式有侧移式、折叠式、吊离式等。',
      '默认隐藏，勾选“舱口”图层下的“舱口盖”即可显示。',
    ],
    related: ['hatchSideCoaming', 'coamingTopPlate'],
  },
};

window.HULL_INTRO = {
  title: '散货船货舱分段模型',
  dims: [
    ['船型', '单舷侧散货船（Panamax 级假设尺度）'],
    ['型宽 B', '32.0 m'],
    ['型深 D', '18.0 m'],
    ['双层底高', '1.8 m'],
    ['肋距', '0.85 m'],
    ['强框 / 实肋板间距', '2.55 m（每 3 个肋距）'],
    ['分段长度', '22.0 m（含一道横舱壁）'],
  ],
  paragraphs: [
    '本模型截取的是货舱区的一段，前端剖开，可以直接看到完整的中横剖面。',
    '<b>先看骨架形式：</b>双层底、底边舱、顶边舱和甲板全是纵骨（沿船长方向的细长骨材）；货舱舷侧却是一根根竖着的肋骨。所以单舷侧散货船是典型的<b>混合骨架式</b>：远离中和轴、弯曲应力大的上下区域用纵骨架式，舷侧用横骨架式。',
    '<b>再看横向强框架环：</b>在同一个肋位上，实肋板 → 底边舱强框 → 舷侧肋骨 → 顶边舱强框首尾相连，这就是横向强度的来源。可以拖动“剖切位置”滑块，拖到 x = 1.2 m 左右（第一道实肋板就在 x ≈ 1.28 m 处），再点“横剖面”视角观察。',
  ],
};
