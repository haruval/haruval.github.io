// Benchmarks: rank names, colours, thresholds and scenario definitions.
// GENERATED STRUCTURE, SAFE TO HAND-EDIT. To update a threshold, change the numbers in t.
//
//   n   scenario name        t   score needed for each rank, lowest first
//   sp  critter species      s   simulation parameters (see sim.js)
//
// Score records are stored by position (tier id + row number), so append new
// scenarios to a tier rather than reordering the rows that are already there.

export const BENCHMARKS = [
  { id: 'vt', name: 'Voltaic S5.5', calc: 'vt-energy', tiers: [
    { id: 'vt1', name: 'Novice', base: 100, ranks: [['Iron', '#999999'], ['Bronze', '#FF9900'], ['Silver', '#CBD9E6'], ['Gold', '#CAB148']], cats: [
      { name: 'Clicking', color: '#CC0000', theme: 'Clicking', subs: [
        { name: 'Dynamic', color: '#F1C232', rows: [
          { n: 'VT Pasu Novice S5', short: 'VT Pasu', t: [555,660,745,800], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.948, speed:6.412, accel:90, jump:7.373, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'VT Popcorn Novice S5', short: 'VT Popcorn', t: [390,500,600,720], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.842, speed:5.74, g:16.138, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'VT domiClick Novice S5', short: 'VT domiClick', t: [530,640,750,860], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.771, az:40, el:[-10,22], speed:[21.32,32.8], lean:40, gap:10, respawn:0.1, floor:-12, points:10} },
        ] },
        { name: 'Static', color: '#E06666', rows: [
          { n: 'VT 1w4ts Novice S5', short: 'VT 1w4ts', t: [820,915,1010,1110], sp: 'orb', s: {mode:'click', move:'static', count:4, dist:32, w:32.049, h:17.149, radius:0.253, gap:4, floor:-18, points:10} },
          { n: 'VT ww5t Novice S5', short: 'VT ww5t', t: [990,1090,1190,1290], sp: 'frog', s: {mode:'click', move:'static', count:5, dist:32, w:43.169, h:15.957, radius:0.499, gap:4, floor:-18, points:10} },
        ] },
        { name: 'Linear', color: '#FF8A45', rows: [
          { n: 'VT Frogtagon Novice S5', short: 'VT Frogtagon', t: [620,740,850,980], sp: 'frog', s: {mode:'click', move:'poly', sides:8, count:4, dist:30, w:34.641, h:20.66, radius:0.647, speed:[5.152,8.587], lean:55, gap:6, floor:-17, points:10} },
          { n: 'VT Floating Heads Novice S5', short: 'VT Floating Heads', t: [375,460,540,640], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.537, speed:[8.015,13.625], respawnAnywhere:true, gap:6, floor:-16, points:10} },
        ] },
      ] },
      { name: 'Tracking', color: '#1155CC', theme: 'Tracking', subs: [
        { name: 'Precise', color: '#45818E', rows: [
          { n: 'VT PGT Novice S5', short: 'VT PGT', t: [1900,2325,2775,3050], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.335, az:36, el:[-6,16], speed:[11.48,19.68], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'VT Snake Track Novice S5', short: 'VT Snake Track', t: [2400,2750,3125,3425], sp: 'dragon', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.423, az:40, el:[-9,15], speed:[10.66,17.22], turn:[1.5,3], wave:0.24599999999999997, floor:-12, points:100} },
        ] },
        { name: 'Reactive', color: '#3C78D8', theme: 'Reactive', rows: [
          { n: 'VT Aether Novice S5', short: 'VT Aether', t: [1525,1900,2250,2650], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.72, az:40, el:[-6,30], speed:[19.68,36.08], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'VT Air Angelic Novice S5', short: 'VT Air Angelic', t: [2550,3000,3450,3850], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.687, az:34, el:[2,32], speed:[14.76,27.88], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'VT Ground Novice S5', short: 'VT Ground', t: [2100,2500,2825,3100], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.832, az:40, el:[-4, -3], speed:[19.68,31.16], turn:[0.25,1.2], accel:420, floor:-3, points:100} },
        ] },
        { name: 'Control', color: '#42A5FF', rows: [
          { n: 'VT Raw Control Novice S5', short: 'VT Raw Control', t: [2125,2550,2975,3450], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.611, az:40, el:[-8,24], speed:[14.76,31.16], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:100} },
          { n: 'VT Controlsphere Novice S5', short: 'VT Controlsphere', t: [1575,1950,2400,2900], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.509, az:38, el:[-14,26], speed:[18.04,27.88], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Switching', color: '#351C75', theme: 'Switching', subs: [
        { name: 'Speed', color: '#A64D79', rows: [
          { n: 'VT DotTS Novice S5', short: 'VT DotTS', t: [845,940,1030,1090], sp: 'orb', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.829, az:48, el:[-14,20], floor:-12, hp:0.129, gap:12, respawn:0, points:10} },
          { n: 'VT voxTS Novice S5', short: 'VT voxTS', t: [750,860,950,1060], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:1.177, az:48, el:[-5,18], speed:[9.84,19.68], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.263, gap:12, respawn:0, points:10} },
          { n: 'VT EddieTS Novice S5', short: 'VT EddieTS', t: [640,730,810,890], sp: 'frog', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:1.09, az:50, el:[-10,22], speed:[9.84,19.68], lean:35, floor:-12, hp:0.342, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#674EA7', rows: [
          { n: 'VT AvasiveTS Novice S5', short: 'VT AvasiveTS', t: [420,490,550,600], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:1.06, az:40, el:[-4, -3], speed:[16.4,27.88], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.523, gap:12, respawn:0, points:10} },
          { n: 'VT FlyTS Novice S5', short: 'VT FlyTS', t: [420,460,500,535], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:1.134, az:44, el:[0,30], speed:[14.76,26.24], turn:[0.5,1.3], ease:0.14, flat:0.8, floor:-12, hp:0.726, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Stability', color: '#B4A3FF', rows: [
          { n: 'VT ControlTS Novice S5', short: 'VT ControlTS', t: [340,380,420,450], sp: 'proto', s: {mode:'switch', move:'glide', count:3, dist:20, radius:1.003, az:42, el:[-8,24], speed:[9.84,18.04], turn:[0.9,2], ease:0.35, flat:0.8, floor:-12, hp:1.024, gap:12, respawn:0, points:10} },
          { n: 'VT Penta Bounce Novice S5', short: 'VT Penta Bounce', t: [290,340,390,445], sp: 'dragon', s: {mode:'switch', move:'orbit', count:5, dist:20, radius:1.047, az:44, el:[-10,22], speed:[11.48,19.68], lean:35, floor:-12, hp:1.101, gap:12, respawn:0, points:10} },
        ] },
      ] },
    ] },
    { id: 'vt2', name: 'Intermediate', base: 500, ranks: [['Platinum', '#2FCFC2'], ['Diamond', '#B9F2FF'], ['Jade', '#85FA85'], ['Master', '#EC44CA']], cats: [
      { name: 'Clicking', color: '#CC0000', theme: 'Clicking', subs: [
        { name: 'Dynamic', color: '#F1C232', rows: [
          { n: 'VT Pasu Intermediate S5', short: 'VT Pasu', t: [770,850,930,980], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.783, speed:7.428, accel:90, jump:8.542, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'VT Popcorn Intermediate S5', short: 'VT Popcorn', t: [600,690,780,860], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.791, speed:6.65, g:21.66, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'VT domiClick Intermediate S5', short: 'VT domiClick', t: [700,800,920,1010], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.566, az:40, el:[-10,22], speed:[24.7,38], lean:40, gap:10, respawn:0.1, floor:-12, points:10} },
        ] },
        { name: 'Static', color: '#E06666', rows: [
          { n: 'VT 1w3ts Intermediate S5', short: 'VT 1w3ts', t: [1120,1220,1300,1380], sp: 'orb', s: {mode:'click', move:'static', count:3, dist:32, w:32.049, h:17.149, radius:0.261, gap:4, floor:-18, points:10} },
          { n: 'VT ww5t Intermediate S5', short: 'VT ww5t', t: [1310,1400,1490,1560], sp: 'frog', s: {mode:'click', move:'static', count:5, dist:32, w:43.169, h:15.957, radius:0.45, gap:4, floor:-18, points:10} },
        ] },
        { name: 'Linear', color: '#FF8A45', rows: [
          { n: 'VT Frogtagon Intermediate S5', short: 'VT Frogtagon', t: [940,1040,1140,1230], sp: 'frog', s: {mode:'click', move:'poly', sides:8, count:4, dist:30, w:34.641, h:20.66, radius:0.605, speed:[5.969,9.948], lean:55, gap:6, floor:-17, points:10} },
          { n: 'VT Floating Heads Intermediate S5', short: 'VT Floating Heads', t: [610,690,770,860], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.389, speed:[9.285,15.785], respawnAnywhere:true, gap:6, floor:-16, points:10} },
        ] },
      ] },
      { name: 'Tracking', color: '#1155CC', theme: 'Tracking', subs: [
        { name: 'Precise', color: '#45818E', rows: [
          { n: 'VT PGT Intermediate S5', short: 'VT PGT', t: [2275,2675,3050,3325], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.269, az:36, el:[-6,16], speed:[13.3,22.8], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'VT Snake Track Intermediate S5', short: 'VT Snake Track', t: [2800,3175,3500,3750], sp: 'dragon', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.36, az:40, el:[-9,15], speed:[12.35,19.95], turn:[1.5,3], wave:0.285, floor:-12, points:100} },
        ] },
        { name: 'Reactive', color: '#3C78D8', theme: 'Reactive', rows: [
          { n: 'VT Aether Intermediate S5', short: 'VT Aether', t: [2175,2550,2900,3175], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.665, az:40, el:[-6,30], speed:[22.8,41.8], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'VT Air Angelic Intermediate S5', short: 'VT Air Angelic', t: [3750,4200,4500,4725], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.829, az:34, el:[2,32], speed:[17.1,32.3], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'VT Ground Intermediate S5', short: 'VT Ground', t: [2550,2850,3100,3350], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.655, az:40, el:[-4, -3], speed:[22.8,36.1], turn:[0.25,1.2], accel:420, floor:-3, points:100} },
        ] },
        { name: 'Control', color: '#42A5FF', rows: [
          { n: 'VT Raw Control Intermediate S5', short: 'VT Raw Control', t: [2775,3200,3550,3875], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.543, az:40, el:[-8,24], speed:[17.1,36.1], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:100} },
          { n: 'VT Controlsphere Intermediate S5', short: 'VT Controlsphere', t: [2750,3175,3525,3825], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.502, az:38, el:[-14,26], speed:[20.9,32.3], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Switching', color: '#351C75', theme: 'Switching', subs: [
        { name: 'Speed', color: '#A64D79', rows: [
          { n: 'VT DotTS Intermediate S5', short: 'VT DotTS', t: [1110,1180,1230,1280], sp: 'orb', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.716, az:48, el:[-14,20], floor:-12, hp:0.116, gap:12, respawn:0, points:10} },
          { n: 'VT voxTS Intermediate S5', short: 'VT voxTS', t: [1000,1090,1170,1240], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:1.017, az:48, el:[-5,18], speed:[11.4,22.8], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.204, gap:12, respawn:0, points:10} },
          { n: 'VT EddieTS Intermediate S5', short: 'VT EddieTS', t: [880,950,1020,1080], sp: 'frog', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.942, az:50, el:[-10,22], speed:[11.4,22.8], lean:35, floor:-12, hp:0.255, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#674EA7', rows: [
          { n: 'VT AvasiveTS Intermediate S5', short: 'VT AvasiveTS', t: [380,440,500,560], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.916, az:40, el:[-4, -3], speed:[19,32.3], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.624, gap:12, respawn:0, points:10} },
          { n: 'VT FlyTS Intermediate S5', short: 'VT FlyTS', t: [520,570,610,650], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.98, az:44, el:[0,30], speed:[17.1,30.4], turn:[0.5,1.3], ease:0.14, flat:0.8, floor:-12, hp:0.576, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Stability', color: '#B4A3FF', rows: [
          { n: 'VT ControlTS Intermediate S5', short: 'VT ControlTS', t: [420,460,485,520], sp: 'proto', s: {mode:'switch', move:'glide', count:3, dist:20, radius:0.867, az:42, el:[-8,24], speed:[11.4,20.9], turn:[0.9,2], ease:0.35, flat:0.8, floor:-12, hp:0.901, gap:12, respawn:0, points:10} },
          { n: 'VT Penta Bounce Intermediate S5', short: 'VT Penta Bounce', t: [450,490,540,580], sp: 'dragon', s: {mode:'switch', move:'orbit', count:5, dist:20, radius:0.904, az:44, el:[-10,22], speed:[13.3,22.8], lean:35, floor:-12, hp:0.762, gap:12, respawn:0, points:10} },
        ] },
      ] },
    ] },
    { id: 'vt3', name: 'Advanced', base: 900, ranks: [['Grandmaster', '#FFD700'], ['Nova', '#7900FF'], ['Astra', '#FF2262'], ['Celestial', '#24DDD8']], cats: [
      { name: 'Clicking', color: '#CC0000', theme: 'Clicking', subs: [
        { name: 'Dynamic', color: '#F1C232', rows: [
          { n: 'VT Pasu Advanced S5', short: 'VT Pasu', t: [910,1020,1110,1230], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.557, speed:8.445, accel:90, jump:9.711, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'VT Popcorn Advanced S5', short: 'VT Popcorn', t: [660,770,870,980], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.772, speed:7.56, g:27.994, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'VT domiClick Advanced S5', short: 'VT domiClick', t: [870,980,1080,1175], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.401, az:40, el:[-10,22], speed:[28.08,43.2], lean:40, gap:10, respawn:0.1, floor:-12, points:10} },
        ] },
        { name: 'Static', color: '#E06666', rows: [
          { n: 'VT 1w2ts Advanced S5', short: 'VT 1w2ts', t: [1310,1420,1500,1600], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:32.049, h:17.149, radius:0.225, gap:4, floor:-18, points:10} },
          { n: 'VT ww5t Advanced S5', short: 'VT ww5t', t: [1480,1590,1690,1780], sp: 'frog', s: {mode:'click', move:'static', count:5, dist:32, w:43.169, h:15.957, radius:0.292, gap:4, floor:-18, points:10} },
        ] },
        { name: 'Linear', color: '#FF8A45', rows: [
          { n: 'VT Frogtagon Advanced S5', short: 'VT Frogtagon', t: [1080,1200,1310,1450], sp: 'frog', s: {mode:'click', move:'poly', sides:8, count:4, dist:30, w:34.641, h:20.66, radius:0.454, speed:[6.786,11.31], lean:55, gap:6, floor:-17, points:10} },
          { n: 'VT Floating Heads Advanced S5', short: 'VT Floating Heads', t: [740,840,930,1050], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.302, speed:[10.556,17.945], respawnAnywhere:true, gap:6, floor:-16, points:10} },
        ] },
      ] },
      { name: 'Tracking', color: '#1155CC', theme: 'Tracking', subs: [
        { name: 'Precise', color: '#45818E', rows: [
          { n: 'VT PGT Advanced S5', short: 'VT PGT', t: [2800,3225,3660,4075], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.245, az:36, el:[-6,16], speed:[15.12,25.92], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'VT Snake Track Advanced S5', short: 'VT Snake Track', t: [3100,3500,3800,4100], sp: 'dragon', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.335, az:40, el:[-9,15], speed:[14.04,22.68], turn:[1.5,3], wave:0.324, floor:-12, points:100} },
        ] },
        { name: 'Reactive', color: '#3C78D8', theme: 'Reactive', rows: [
          { n: 'VT Aether Advanced S5', short: 'VT Aether', t: [2750,3200,3550,3875], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.757, az:40, el:[-6,30], speed:[25.92,47.52], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'VT Air Angelic Advanced S5', short: 'VT Air Angelic', t: [4400,4625,4800,4950], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.874, az:34, el:[2,32], speed:[19.44,36.72], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'VT Ground Advanced S5', short: 'VT Ground', t: [2900,3200,3500,3725], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.764, az:40, el:[-4, -3], speed:[25.92,41.04], turn:[0.25,1.2], accel:420, floor:-3, points:100} },
        ] },
        { name: 'Control', color: '#42A5FF', rows: [
          { n: 'VT Raw Control Advanced S5', short: 'VT Raw Control', t: [3175,3575,3900,4225], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.516, az:40, el:[-8,24], speed:[19.44,41.04], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:100} },
          { n: 'VT Controlsphere Advanced S5', short: 'VT Controlsphere', t: [3100,3500,3800,4100], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.45, az:38, el:[-14,26], speed:[23.76,36.72], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Switching', color: '#351C75', theme: 'Switching', subs: [
        { name: 'Speed', color: '#A64D79', rows: [
          { n: 'VT DotTS Advanced S5', short: 'VT DotTS', t: [1270,1340,1400,1470], sp: 'orb', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.63, az:48, el:[-14,20], floor:-12, hp:0.116, gap:12, respawn:0, points:10} },
          { n: 'VT voxTS Advanced S5', short: 'VT voxTS', t: [1170,1250,1320,1400], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.895, az:48, el:[-5,18], speed:[12.96,25.92], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.191, gap:12, respawn:0, points:10} },
          { n: 'VT EddieTS Advanced S5', short: 'VT EddieTS', t: [980,1090,1190,1280], sp: 'frog', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.829, az:50, el:[-10,22], speed:[12.96,25.92], lean:35, floor:-12, hp:0.221, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#674EA7', rows: [
          { n: 'VT AvasiveTS Advanced S5', short: 'VT AvasiveTS', t: [510,560,610,670], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.806, az:40, el:[-4, -3], speed:[21.6,36.72], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.507, gap:12, respawn:0, points:10} },
          { n: 'VT FlyTS Advanced S5', short: 'VT FlyTS', t: [540,600,650,690], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.862, az:44, el:[0,30], speed:[19.44,34.56], turn:[0.5,1.3], ease:0.14, flat:0.8, floor:-12, hp:0.549, gap:12, respawn:0, points:10} },
        ] },
        { name: 'Stability', color: '#B4A3FF', rows: [
          { n: 'VT ControlTS Advanced S5', short: 'VT ControlTS', t: [450,490,520,550], sp: 'proto', s: {mode:'switch', move:'glide', count:3, dist:20, radius:0.763, az:42, el:[-8,24], speed:[12.96,23.76], turn:[0.9,2], ease:0.35, flat:0.8, floor:-12, hp:0.866, gap:12, respawn:0, points:10} },
          { n: 'VT Penta Bounce Advanced S5', short: 'VT Penta Bounce', t: [520,580,620,660], sp: 'dragon', s: {mode:'switch', move:'orbit', count:5, dist:20, radius:0.796, az:44, el:[-10,22], speed:[15.12,25.92], lean:35, floor:-12, hp:0.665, gap:12, respawn:0, points:10} },
        ] },
      ] },
    ] },
  ] },
  { id: 'vs', name: 'Viscose S1', calc: 'basic', tiers: [
    { id: 'vs1', name: 'Easier', ranks: [['Lemming', '#C5C3F2'], ['Hare', '#B2CBEA'], ['Ermine', '#BAF6FC'], ['Penguin', '#6B94DF'], ['Fox', '#5558AA'], ['Mammoth', '#6E3F98'], ['Orca', '#C080E4'], ['Seal', '#F5BDE8']], cats: [
      { name: 'Control Tracking', color: '#151547', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#404074', rows: [
          { n: 'WhisphereRawControl Larger + Slowed', t: [5500,6700,7800,8700,9600,10500,11400,12500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.681, az:48, el:[-8,24], speed:[17,39.1], turn:[0.6,1.5], ease:0.22, flat:0.8, floor:-12, points:306} },
          { n: 'Whisphere 80%', t: [6300,7700,9000,10000,11000,12000,13000,14500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.522, az:46, el:[-8,24], speed:[19.2,32], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:395} },
          { n: 'SmoothBot Invincible Goated 75%', t: [1800,2250,2650,2900,3150,3400,3650,4000], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.439, az:44, el:[-8,20], speed:[19.14,27.84], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#404074', rows: [
          { n: 'Leaptrack Goated 60% Larger', t: [850,1200,1500,1700,1900,2100,2250,2450], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.675, az:40, el:[-4, -3], speed:[23.76,39.6], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere rAim Easy 90%', t: [6100,6950,7700,8400,9100,9800,10500,11500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.536, az:38, el:[-14,26], speed:[18.216,28.152], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:285} },
          { n: 'VT Controlsphere Intermediate S5 80%', t: [1850,2300,2700,3000,3300,3600,3850,4100], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.505, az:38, el:[-14,26], speed:[16.72,25.84], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#404074', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic Easy 80% (Good Version)', t: [1050,1600,2000,2400,2700,3000,3300,3600], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.577, az:34, el:[2,32], speed:[17.487,33.032], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Easy 80% Speed', t: [3900,4550,5200,5700,6200,6700,7200,7700], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.463, az:26, el:[-6,18], speed:[8.832,19.136], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:160} },
          { n: 'Controlsphere Far, Far Larger 90%', t: [7600,8150,8700,9200,9800,10200,10900,11500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.408, az:24, el:[-8,18], speed:[9.9,16.2], turn:[0.9,1.7], ease:0.25, flat:1, floor:-12, points:234} },
        ] },
        { name: 'Blending', color: '#404074', rows: [
          { n: 'PGTI Voltaic Easy 80%', t: [400,650,950,1200,1450,1700,2000,2350], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.294, az:36, el:[-6,16], speed:[15.25,26.143], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL No UFO Easy Slowed', t: [820,835,850,861,870,878,884,890], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.599, az:32, el:[2,30], speed:[9.384,18.768], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.635} },
          { n: 'Whisphere Small & Slow 55%', t: [6000,7500,9000,10000,10750,11500,12250,13500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.363, az:34, el:[-8,24], speed:[7.7,14.3], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:229} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#151547', theme: 'Reactive', subs: [
        { name: 'Control', color: '#404074', rows: [
          { n: 'Air Voltaic Invincible 7 Easy 80%', t: [750,1200,1600,1900,2200,2500,2800,3200], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.699, az:40, el:[0,32], speed:[28.969,43.453], turn:[0.6,1.4], ease:0.14, flat:0.8, floor:-12, points:100} },
          { n: 'Controlsphere OW Long Strafes 90%', t: [5400,6100,6700,7200,7600,8000,8300,8700], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.67, az:40, el:[-8,24], speed:[21.6,32.4], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:243} },
        ] },
        { name: 'Speed', color: '#404074', rows: [
          { n: 'Flicker Plaza rAim Easy Less Blinks', t: [858,871,883,890,895,900,904,909], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.661, az:40, el:[-4, -3], speed:[23.92,38.64], turn:[0.3,1.1], accel:420, floor:-3, blink:[2.2,4], blinkBy:9, points:1000, curve:0.098} },
          { n: 'Polarized Hell Easy 40% Slower', t: [750,1100,1400,1600,1800,2000,2150,2500], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[13,18], drift:1.5, radius:0.726, az:40, el:[-4, -3], speed:[29.146,45.176], turn:[0.25,0.9], accel:700, floor:-3, points:100} },
        ] },
        { name: 'Reading', color: '#404074', rows: [
          { n: 'Air Pure Intermediate Slower No UFO', t: [860,874,886,893,901,907,911,916], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.998, az:40, el:[0,32], speed:[16.15,30.685], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.26} },
          { n: 'Air Voltaic Easy Invincible 4 80%', t: [1100,1600,2100,2450,2800,3150,3400,3800], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.643, az:40, el:[0,32], speed:[18.783,34.15], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#151547', theme: 'Switching', subs: [
        { name: 'Speed', color: '#404074', rows: [
          { n: 'Pokeball Frenzy Auto TE Wide', t: [650,950,1250,1500,1750,2000,2300,2700], sp: 'bunny', s: {mode:'switch', move:'orbit', count:6, dist:20, radius:0.907, az:60, el:[-10,22], speed:[16,32], lean:35, floor:-12, hp:0.1, gap:12, respawn:0, points:14.2} },
          { n: '1w3ts reload Larger', t: [38,45,52,60,72,84,94,104], sp: 'orb', s: {mode:'click', move:'static', count:3, dist:32, w:32.049, h:17.149, radius:0.204, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2 Large', t: [67,78,87,95,103,110,117,123], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.734, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.187, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#404074', rows: [
          { n: 'beanTS Larger', t: [65,78,90,100,110,120,130,142], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.48, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.087, gap:12, respawn:0, points:1} },
          { n: 'FloatTS Angelic Easy Larger', t: [65,74,81,88,95,101,106,111], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.897, az:40, el:[-6,28], speed:[5.52,11.04], turn:[1.5,3], ease:0.6, flat:1, floor:-12, hp:0.258, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#404074', rows: [
          { n: 'waldoTS Novice', t: [65,78,90,100,110,120,130,140], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.424, az:13, el:[-6,9], floor:-12, hp:0.16, gap:3.5, respawn:0, points:1} },
          { n: 'devTS Goated NR Static 5Bot', t: [350,400,450,500,550,600,640,680], sp: 'orb', s: {mode:'switch', move:'dot', count:5, dist:20, radius:0.461, az:16, el:[-7,10], floor:-12, hp:0.706, gap:4, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#404074', rows: [
          { n: 'domiSwitch Easy Slower', t: [3200,3700,4200,4600,5000,5400,5800,6300], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.864, az:40, el:[-4, -3], speed:[15.64,26.588], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.505, gap:12, respawn:0, points:100} },
          { n: 'tamTargetSwitch Smooth Easy', t: [7,11,15,18,21,24,26,28], sp: 'dragon', s: {mode:'switch', move:'glide', count:3, dist:20, radius:0.708, az:42, el:[-4,24], speed:[18.4,29.44], turn:[0.7,1.6], ease:0.22, flat:0.8, floor:-12, hp:1.648, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Dynamic Clicking', color: '#151547', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#404074', rows: [
          { n: '1wall5targets_pasu slow', t: [76,88,100,110,120,130,140,150], sp: 'fox', s: {mode:'click', move:'float', count:5, dist:32, w:39.992, h:19.567, radius:1.317, speed:3.909, accel:90, jump:4.496, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'B180 Voltaic Easy 92%', t: [26,38,50,58,65,72,78,87], sp: 'dragon', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.737, az:80, el:[-10,26], speed:[26.814,44.69], lean:40, gap:10, respawn:0.36, floor:-12, points:1} },
          { n: 'Controlsphere Click Easy', t: [15,21,27,33,39,45,50,55], sp: 'proto', s: {mode:'click', move:'glide', count:1, dist:20, radius:0.487, az:38, el:[-8,24], speed:[25.613,40.554], turn:[0.9,1.8], ease:0.25, flat:0.8, floor:-12, respawn:0.23, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#404074', rows: [
          { n: 'Popcorn MV Novice', t: [50,100,150,190,230,270,300,330], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.622, speed:6.902, g:23.333, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'Pasu Angelic 20% Larger 80% Speed', t: [51,58,65,72,78,84,90,97], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.81, speed:6.255, accel:90, jump:7.194, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: '1w2ts Pasu Perfected Easy', t: [58,69,80,87,93,99,105,110], sp: 'cat', s: {mode:'click', move:'float', count:2, dist:32, w:39.992, h:19.567, radius:1.412, speed:7.194, accel:90, jump:8.273, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
        ] },
        { name: 'Linear', color: '#404074', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated Larger 80%', t: [600,700,800,900,1000,1100,1200,1300], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.701, speed:3.574, accel:90, jump:3.217, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Floating Heads Timing 400% Larger', t: [400,700,1000,1350,1700,2050,2400,2750], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.438, speed:[11.729,19.548], respawnAnywhere:true, gap:6, floor:-16, points:67} },
          { n: 'voxTargetSwitch Click', t: [49,59,67,74,81,88,94,100], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.486, az:46, el:[-6,16], speed:[18,28], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.1, gap:10, points:1} },
        ] },
      ] },
    ] },
    { id: 'vs2', name: 'Medium', ranks: [['Cinnabar', '#A71112'], ['Vermillion', '#F85939'], ['Saffron', '#F1C338'], ['Celadon', '#9CFF91'], ['Cerulean', '#02A4D3'], ['Lavender', '#C2C2FF'], ['Indigo', '#5C3896'], ['Fuchsia', '#C74375']], cats: [
      { name: 'Control Tracking', color: '#434343', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#666666', rows: [
          { n: 'WhisphereRawControl', t: [5300,6700,7600,8800,10000,10900,11800,13000], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.567, az:48, el:[-8,24], speed:[20,46], turn:[0.6,1.5], ease:0.22, flat:0.8, floor:-12, points:325} },
          { n: 'Whisphere', t: [5750,8250,10750,13250,15250,17250,19250,20500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.522, az:46, el:[-8,24], speed:[24,40], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:466} },
          { n: 'SmoothBot Invincible Goated', t: [1700,2200,2750,3250,3800,4300,4650,5000], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.475, az:44, el:[-8,20], speed:[25.52,37.12], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#666666', rows: [
          { n: 'Leaptrack Goated 75% Slightly Larger', t: [1400,1750,2000,2250,2500,2750,3000,3275], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.475, az:40, el:[-4, -3], speed:[13.5,22.5], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere rAim Easy', t: [7400,8500,9600,10700,11900,13100,14300,15100], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.436, az:38, el:[-14,26], speed:[20.24,31.28], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:367} },
          { n: 'VT Controlsphere Novice S5 Hard', t: [2100,2500,2950,3250,3550,3800,4100,4400], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.435, az:38, el:[-14,26], speed:[18.7,28.9], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#666666', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic Easy', t: [1900,2300,2650,3000,3400,3750,4100,4450], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.572, az:34, el:[2,32], speed:[19.21,36.285], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Easy', t: [5000,6100,7000,8100,9200,10100,10900,11700], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.463, az:26, el:[-6,18], speed:[11.04,23.92], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:220} },
          { n: 'Controlsphere Far Larger', t: [7800,8600,9300,10000,10800,11700,12700,13600], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.408, az:24, el:[-8,18], speed:[11,18], turn:[0.9,1.7], ease:0.25, flat:1, floor:-12, points:226} },
        ] },
        { name: 'Blending', color: '#666666', rows: [
          { n: 'PGTI Voltaic Easy', t: [800,1100,1400,1700,2000,2300,2750,3200], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.297, az:36, el:[-6,16], speed:[19.062,32.678], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL No UFO Easy', t: [825,840,855,865,881,890,902,908], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.599, az:32, el:[2,30], speed:[11.04,22.08], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.682} },
          { n: 'Whisphere Small & Slow 75%', t: [5500,7500,9500,11500,13500,15500,17500,19000], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.363, az:34, el:[-8,24], speed:[10.5,19.5], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:283} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#434343', theme: 'Reactive', subs: [
        { name: 'Control', color: '#666666', rows: [
          { n: 'Ground Plaza Sparky V3', t: [862,872,882,888,894,900,905,909], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.603, az:40, el:[-4, -3], speed:[26,40], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.151} },
          { n: 'Controlsphere OW', t: [4800,5700,6400,7300,8100,8900,9800,10500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.545, az:40, el:[-8,24], speed:[24,36], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:249} },
        ] },
        { name: 'Speed', color: '#666666', rows: [
          { n: 'Flicker Plaza rAim Easy', t: [860,870,881,891,900,908,913,917], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:1.017, az:40, el:[-4, -3], speed:[23.92,38.64], turn:[0.3,1.1], accel:420, floor:-3, blink:[1.1,2.4], blinkBy:9, points:1000, curve:0.15} },
          { n: 'Polarized Hell Easy 20% Slower', t: [1600,1850,2100,2350,2600,2850,3150,3350], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[13,18], drift:1.5, radius:0.757, az:40, el:[-4, -3], speed:[29.44,45.632], turn:[0.25,0.9], accel:700, floor:-3, points:100} },
        ] },
        { name: 'Reading', color: '#666666', rows: [
          { n: 'Air Pure Intermediate', t: [847,862,876,886,895,902,906,910], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:1.198, az:40, el:[0,32], speed:[19,36.1], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.404} },
          { n: 'Air Voltaic Easy Invincible 4', t: [1800,2150,2500,2950,3350,3750,4150,4450], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.717, az:40, el:[0,32], speed:[23.478,42.688], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#434343', theme: 'Switching', subs: [
        { name: 'Speed', color: '#666666', rows: [
          { n: 'Pokeball Frenzy Auto TE Wide', t: [1950,2250,2550,2850,3150,3400,3600,3800], sp: 'bunny', s: {mode:'switch', move:'orbit', count:6, dist:20, radius:0.907, az:60, el:[-10,22], speed:[16,32], lean:35, floor:-12, hp:0.1, gap:12, respawn:0, points:21.4} },
          { n: '1w3ts reload', t: [66,76,86,96,106,116,126,135], sp: 'orb', s: {mode:'click', move:'static', count:3, dist:32, w:32.049, h:17.149, radius:0.17, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2', t: [78,88,98,107,116,123,130,136], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.801, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.209, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#666666', rows: [
          { n: 'beanTS', t: [88,103,115,127,136,143,149,156], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.518, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.079, gap:12, respawn:0, points:1} },
          { n: 'FloatTS Angelic Easy', t: [70,79,86,93,100,107,115,123], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.747, az:40, el:[-6,28], speed:[5.52,11.04], turn:[1.5,3], ease:0.6, flat:1, floor:-12, hp:0.279, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#666666', rows: [
          { n: 'waldoTS Intermediate', t: [108,117,126,135,144,153,162,170], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.359, az:13, el:[-6,9], floor:-12, hp:0.091, gap:3.5, respawn:0, points:1} },
          { n: 'devTS Goated NR Static 5Bot', t: [600,650,705,760,810,840,870,900], sp: 'orb', s: {mode:'switch', move:'dot', count:5, dist:20, radius:0.461, az:16, el:[-7,10], floor:-12, hp:0.423, gap:4, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#666666', rows: [
          { n: 'domiSwitch Easy', t: [4200,4700,5200,5700,6150,6600,7100,7600], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.864, az:40, el:[-4, -3], speed:[18.4,31.28], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.489, gap:12, respawn:0, points:100} },
          { n: 'tamTargetSwitch Smooth Easy', t: [22,26,29,32,34,36,38,41], sp: 'dragon', s: {mode:'switch', move:'glide', count:3, dist:20, radius:0.926, az:42, el:[-4,24], speed:[18.4,29.44], turn:[0.7,1.6], ease:0.22, flat:0.8, floor:-12, hp:1.297, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Dynamic Clicking', color: '#434343', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#666666', rows: [
          { n: '1wall5targets_pasu Reload', t: [70,85,100,115,130,142,155,165], sp: 'fox', s: {mode:'click', move:'float', count:5, dist:32, w:39.992, h:19.567, radius:1.1, speed:6.859, accel:90, jump:7.888, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Intermediate', t: [550,640,720,780,850,900,980,1060], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.499, az:42, el:[-10,24], speed:[24.244,41.876], lean:40, gap:10, respawn:0.23, floor:-12, points:10} },
          { n: 'Controlsphere Click', t: [27,33,39,45,50,56,61,67], sp: 'proto', s: {mode:'click', move:'glide', count:1, dist:20, radius:0.38, az:38, el:[-8,24], speed:[27.84,44.08], turn:[0.9,1.8], ease:0.25, flat:0.8, floor:-12, respawn:0.23, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#666666', rows: [
          { n: 'Popcorn MV Intermediate', t: [150,190,240,280,330,380,430,480], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.522, speed:6.65, g:21.66, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'Pasu Angelic 20% Larger', t: [72,79,85,90,96,103,110,115], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.745, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: '1w2ts Pasu Perfected', t: [60,70,80,88,96,101,107,112], sp: 'cat', s: {mode:'click', move:'float', count:2, dist:32, w:39.992, h:19.567, radius:0.784, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
        ] },
        { name: 'Linear', color: '#666666', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated Larger', t: [900,1000,1100,1200,1300,1400,1500,1600], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.666, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Floating Heads Timing 400% Larger', t: [1950,2300,2650,3000,3350,3650,3900,4200], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.674, speed:[11.729,19.548], respawnAnywhere:true, gap:6, floor:-16, points:32.5} },
          { n: 'voxTargetClick 20% Small', t: [62,72,80,87,95,102,108,116], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.36, az:46, el:[-6,16], speed:[18,28], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.1, gap:10, points:1} },
        ] },
      ] },
    ] },
    { id: 'vs3', name: 'Hard', ranks: [['Wool', '#F1ECEB'], ['Linen', '#EED3CE'], ['Velvet', '#ECA1B0'], ['Chiffon', '#8FC7E7'], ['Satin', '#5CA9C6'], ['Silk', '#2E6F8A']], cats: [
      { name: 'Control Tracking', color: '#9ED3FF', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#9EB3BD', rows: [
          { n: 'WhisphereRawControl 30% small', t: [7100,7700,8300,8900,9900,11000], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.397, az:48, el:[-8,24], speed:[20,46], turn:[0.6,1.5], ease:0.22, flat:0.8, floor:-12, points:288} },
          { n: 'Whisphere Small & Slow', t: [14000,15250,16500,18000,19500,20500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.363, az:34, el:[-8,24], speed:[14,26], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:380} },
          { n: 'SmoothBot Invincible Goated Smaller', t: [2700,3200,3450,3850,4200,4450], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.389, az:44, el:[-8,20], speed:[29.04,42.24], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#9EB3BD', rows: [
          { n: 'Leaptrack Goated 80%', t: [2500,2625,2750,2850,3000,3200], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.457, az:40, el:[-4, -3], speed:[14.4,24], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere rAim', t: [9100,9850,10700,11300,11900,12350], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.446, az:38, el:[-14,26], speed:[22,34], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:276} },
          { n: 'VT Controlsphere Intermediate S5 Hard', t: [2850,3200,3500,3800,4000,4200], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.382, az:38, el:[-14,26], speed:[20.9,32.3], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#9EB3BD', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic', t: [3300,3650,3850,4100,4225,4350], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.532, az:34, el:[2,32], speed:[18,34], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl', t: [7000,7650,8200,8650,9200,10100], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.385, az:26, el:[-6,18], speed:[12,26], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:204} },
          { n: 'Controlsphere Far', t: [8600,9200,9800,10600,11200,12000], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.341, az:24, el:[-8,18], speed:[11,18], turn:[0.9,1.7], ease:0.25, flat:1, floor:-12, points:215} },
        ] },
        { name: 'Blending', color: '#9EB3BD', rows: [
          { n: 'PGTI Voltaic', t: [1350,1650,1900,2150,2400,2700], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.258, az:36, el:[-6,16], speed:[22.96,39.36], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL', t: [867,875,885,890,894,897], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.499, az:32, el:[2,30], speed:[12,24], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.581} },
          { n: 'Whisphere Extra Small & Slow', t: [8500,10300,11000,12500,13500,14500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.363, az:34, el:[-8,24], speed:[14,26], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:264} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#9ED3FF', theme: 'Reactive', subs: [
        { name: 'Control', color: '#9EB3BD', rows: [
          { n: 'Ground Plaza Sparky V3 Thin', t: [881,886,891,895,898,901], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.754, az:40, el:[-4, -3], speed:[26,40], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.216} },
          { n: 'Controlsphere OW 150%', t: [6900,7600,8100,8525,8950,9500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.67, az:40, el:[-8,24], speed:[36,54], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:253} },
        ] },
        { name: 'Speed', color: '#9EB3BD', rows: [
          { n: 'Flicker Plaza', t: [890,896,901,905,910,914], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.551, az:40, el:[-4, -3], speed:[26,42], turn:[0.3,1.1], accel:420, floor:-3, blink:[1.1,2.4], blinkBy:9, points:1000, curve:0.113} },
          { n: 'Polarized Hell 20% Slower', t: [2550,2700,2850,3000,3150,3300], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[13,18], drift:1.5, radius:0.743, az:40, el:[-4, -3], speed:[32,49.6], turn:[0.25,0.9], accel:700, floor:-3, points:100} },
        ] },
        { name: 'Reading', color: '#9EB3BD', rows: [
          { n: 'Air Pure', t: [884,890,895,900,905,909], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.907, az:40, el:[0,32], speed:[20,38], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.327} },
          { n: 'Air Voltaic Invincible 4', t: [2800,3150,3450,3700,3900,4100], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.576, az:40, el:[0,32], speed:[22,40], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#9ED3FF', theme: 'Switching', subs: [
        { name: 'Speed', color: '#9EB3BD', rows: [
          { n: 'Pokeball Frenzy Auto TE Wide', t: [3550,3725,3850,4000,4100,4200], sp: 'bunny', s: {mode:'switch', move:'orbit', count:6, dist:20, radius:0.907, az:60, el:[-10,22], speed:[16,32], lean:35, floor:-12, hp:0.1, gap:12, respawn:0, points:24.5} },
          { n: '1w2ts reload', t: [106,114,121,127,133,138], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:32.049, h:17.149, radius:0.17, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2 20% Smaller', t: [103,111,116,121,127,133], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.641, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.213, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#9EB3BD', rows: [
          { n: 'beanTS 30% Smaller', t: [119,127,134,139,143,147], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.363, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.104, gap:12, respawn:0, points:1} },
          { n: 'FloatTS Angelic', t: [94,100,105,110,114,118], sp: 'bat', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.623, az:40, el:[-6,28], speed:[6,12], turn:[1.5,3], ease:0.6, flat:1, floor:-12, hp:0.262, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#9EB3BD', rows: [
          { n: 'waldoTS', t: [145,153,160,166,173,178], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.326, az:13, el:[-6,9], floor:-12, hp:0.079, gap:3.5, respawn:0, points:1} },
          { n: 'devTS Goated NR Static Small 5Bot', t: [750,775,800,825,850,870], sp: 'orb', s: {mode:'switch', move:'dot', count:5, dist:20, radius:0.392, az:16, el:[-7,10], floor:-12, hp:0.451, gap:4, respawn:0, points:10} },
        ] },
        { name: 'Evasive', color: '#9EB3BD', rows: [
          { n: 'domiSwitch', t: [5550,5950,6250,6550,6850,7200], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.551, az:40, el:[-4, -3], speed:[20,34], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.333, gap:12, respawn:0, points:100} },
          { n: 'tamTargetSwitch Smooth', t: [32,35,37,39,42,45], sp: 'dragon', s: {mode:'switch', move:'glide', count:3, dist:20, radius:0.59, az:42, el:[-4,24], speed:[20,32], turn:[0.7,1.6], ease:0.22, flat:0.8, floor:-12, hp:1.02, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Dynamic Clicking', color: '#9ED3FF', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#9EB3BD', rows: [
          { n: 'Pasu Reload Goated', t: [110,120,130,140,150,160], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.784, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Advanced', t: [730,790,850,910,950,1000], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.491, az:42, el:[-10,24], speed:[36.08,62.32], lean:40, gap:10, respawn:0.62, floor:-12, points:10} },
          { n: 'Controlsphere Click Smaller', t: [39,45,51,56,60,64], sp: 'proto', s: {mode:'click', move:'glide', count:1, dist:20, radius:0.335, az:38, el:[-8,24], speed:[31.68,50.16], turn:[0.9,1.8], ease:0.25, flat:0.8, floor:-12, respawn:0.36, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#9EB3BD', rows: [
          { n: 'Popcorn MV Advanced', t: [290,330,370,420,460,500], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.547, speed:7, g:24, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'Pasu Angelic', t: [87,94,102,110,118,125], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.512, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: '1w2ts Pasu Perfected 30% Smaller', t: [75,82,87,93,98,103], sp: 'cat', s: {mode:'click', move:'float', count:2, dist:32, w:39.992, h:19.567, radius:0.406, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
        ] },
        { name: 'Linear', color: '#9EB3BD', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated', t: [1100,1200,1300,1400,1500,1560], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.456, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Floating Heads Timing 400% FIXED', t: [3200,3484,3648,3848,4048,4248], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.674, speed:[11.729,19.548], respawnAnywhere:true, gap:6, floor:-16, points:24.5} },
          { n: 'VoxTargetSwitch Click Small', t: [90,96,101,106,111,115], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.408, az:46, el:[-6,16], speed:[29.52,45.92], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.62, gap:10, points:1} },
        ] },
      ] },
    ] },
  ] },
  { id: 'v2', name: 'Viscose S2', calc: 'basic', tiers: [
    { id: 'v21', name: 'Easier', ranks: [['Lemming', '#C5C3F2'], ['Hare', '#B2CBEA'], ['Ermine', '#BAF6FC'], ['Puffin', '#7bcaf0'], ['Penguin', '#6B94DF'], ['Fox', '#5558AA'], ['Mammoth', '#6E3F98'], ['Orca', '#C080E4'], ['Seal', '#F5BDE8']], cats: [
      { name: 'Control Tracking', color: '#151547', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#404074', rows: [
          { n: 'Smoothsphere Viscose Easier', t: [5500,6500,8050,9200,10200,11400,12300,13050,13600], sp: 'proto', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.708, az:46, el:[-12,24], speed:[22.1,34], turn:[1.5,3], wave:0.187, floor:-12, points:276} },
          { n: 'Whisphere Viscose Easier', t: [6800,9400,10300,11100,12800,14500,16200,17500,18500], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.678, az:46, el:[-8,24], speed:[20.4,34], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:380} },
          { n: 'SmoothBot Perfected Easier', t: [2000,2500,3000,3350,3650,4100,4500,4775,5025], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.578, az:44, el:[-8,20], speed:[21.692,31.552], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#404074', rows: [
          { n: 'Leapstrafes Control wobin Easier', t: [1200,1600,2025,2250,2450,2750,3000,3250,3450], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.685, az:40, el:[-4, -3], speed:[15.3,25.5], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere SuperbAim Viscose Easier', t: [4200,5100,6200,7050,7975,9050,10000,10800,11750], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.472, az:38, el:[-14,26], speed:[18.7,28.9], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:361} },
          { n: 'VT Controlsphere Viscose Easier', t: [1100,1600,2100,2450,2750,3175,3500,3800,4100], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.549, az:38, el:[-14,26], speed:[18.7,28.9], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#404074', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic Easy 70%', t: [2600,3050,3575,3950,4175,4475,4700,4850,5100], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.662, az:34, el:[2,32], speed:[11.592,21.896], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Viscose Easier 50cm', t: [5000,5850,6400,7100,7800,9200,10000,10700,11500], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.501, az:26, el:[-6,18], speed:[10.2,22.1], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:247} },
          { n: 'Flower Easier 50cm', t: [1050,1350,1650,2000,2350,2575,2875,3200,3475], sp: 'bunny', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.434, az:24, el:[-6,16], speed:[9.35,14.45], turn:[1.5,3], wave:0.34, floor:-12, points:100} },
        ] },
        { name: 'Blending', color: '#404074', rows: [
          { n: 'PGTI Voltaic Easy Smoother', t: [550,700,1050,1200,1375,1675,1950,2250,2500], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.288, az:36, el:[-6,16], speed:[14.451,24.774], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL No UFO Easier', t: [800,817,842,852,862,873,882,889,896], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.649, az:32, el:[2,30], speed:[10.2,20.4], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.607} },
          { n: 'RawControlSphere Easier', t: [4700,5900,7400,8200,8900,10400,11000,12300,13200], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.59, az:40, el:[-8,24], speed:[15.3,32.3], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:328} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#151547', theme: 'Reactive', subs: [
        { name: 'Control', color: '#404074', rows: [
          { n: 'Ground Plaza Sparky v3 Easy', t: [780,805,833,845,854,866,876,884,889], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.588, az:40, el:[-4, -3], speed:[23.92,36.8], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.147} },
          { n: 'Air Spectral Easy 85%', t: [870,895,907,913,917,922,926,929,932], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:1.13, az:38, el:[0,30], speed:[18.768,28.152], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:1000, curve:0.342} },
        ] },
        { name: 'Speed', color: '#404074', rows: [
          { n: 'VT Aether Bot 1 Easier', t: [1200,1600,1850,2100,2400,2700,3000,3250,3475], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.764, az:40, el:[-6,30], speed:[20.4,37.4], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'Plink Palace Easy Less Blinks', t: [1300,1600,2000,2175,2300,2525,2775,2925,3100], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.922, az:40, el:[-4, -3], speed:[23.92,38.64], turn:[0.3,1.1], accel:420, floor:-3, blink:[2.2,4], blinkBy:9, points:100} },
        ] },
        { name: 'Reading', color: '#404074', rows: [
          { n: 'Air Pure Easier No UFO', t: [875,895,912,919,923,928,933,937,940], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.943, az:40, el:[0,32], speed:[17,32.3], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.16} },
          { n: 'Air Voltaic Invincible 4 Easier', t: [1750,2350,2800,3050,3200,3500,3900,4100,4250], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.817, az:40, el:[0,32], speed:[18.7,34], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#151547', theme: 'Switching', subs: [
        { name: 'Speed', color: '#404074', rows: [
          { n: 'ww5t Voltaic Slightly Larger', t: [70,80,92,97,101,108,113,119,125], sp: 'frog', s: {mode:'click', move:'static', count:5, dist:32, w:43.169, h:15.957, radius:0.301, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2 Large', t: [59,68,78,84,92,99,106,113,120], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.96, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.242, gap:12, respawn:0, points:1} },
          { n: 'aimerz+ Static Switching 6 Bot Slightly Larger', t: [78,89,98,103,109,115,121,126,131], sp: 'orb', s: {mode:'switch', move:'dot', count:6, dist:20, radius:0.802, az:48, el:[-14,20], floor:-12, hp:0.109, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#404074', rows: [
          { n: '1w6ts reload v2 20% bigger', t: [64,71,78,85,91,97,103,109,115], sp: 'orb', s: {mode:'click', move:'static', count:6, dist:32, w:32.049, h:17.149, radius:0.204, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'beanTS Larger', t: [53,64,75,86,96,106,116,126,137], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.621, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.13, gap:12, respawn:0, points:1} },
          { n: 'StaticSwitchingVox', t: [67,76,86,91,96,101,108,114,119], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.729, az:52, el:[-14,20], floor:-12, hp:0.155, gap:16, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#404074', rows: [
          { n: '1w2ts reload smallflicks larger', t: [76,85,93,100,106,112,118,124,130], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:10.137, h:7.858, radius:0.23, gap:1.6, floor:-18, points:1, respawn:0.45} },
          { n: 'eth Pasu Micro Easier', t: [600,700,775,850,925,1000,1075,1150,1225], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.724, speed:3.798, accel:90, jump:3.418, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'waldoTS Novice', t: [51,63,74,85,96,107,118,129,140], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.549, az:13, el:[-6,9], floor:-12, hp:0.2, gap:3.5, respawn:0, points:1} },
        ] },
        { name: 'Post-Flick', color: '#404074', rows: [
          { n: 'kinTS Voltaic Easy 85%', t: [35,38,44,49,54,59,63,67,72], sp: 'fox', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.801, az:40, el:[-4, -3], speed:[10.948,18.768], turn:[0.6,1.6], accel:300, floor:-3, hp:0.631, gap:12, respawn:0, points:1} },
          { n: 'domiSwitch Easier', t: [3000,3600,4200,4800,5400,6000,6500,7000,7500], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.716, az:40, el:[-4, -3], speed:[17,28.9], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.323, gap:12, respawn:0, points:100} },
          { n: 'B180T Voltaic Easy Slower', t: [32,37,42,47,52,57,62,67,72], sp: 'dragon', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.708, az:80, el:[-8,26], speed:[15.64,26.588], lean:35, floor:-12, hp:0.565, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Click Timing', color: '#151547', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#404074', rows: [
          { n: 'Pasu Voltaic Reload Easier', t: [38,46,52,59,65,72,78,84,91], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.866, speed:6.646, accel:90, jump:7.643, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Viscose Easier', t: [300,380,460,540,610,690,750,810,870], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.563, az:42, el:[-10,24], speed:[18.7,32.3], lean:40, gap:10, respawn:0.1, floor:-12, points:10} },
          { n: 'CatClick Easier', t: [27,35,42,49,56,63,69,75,80], sp: 'cat', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.588, az:40, el:[-8,24], speed:[19.72,33.524], turn:[0.4,1.1], ease:0.12, flat:0.8, floor:-12, respawn:0.1, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#404074', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated Larger 80%', t: [420,530,640,750,860,970,1080,1190,1300], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.666, speed:3.574, accel:90, jump:3.217, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Popcorn MV Easier', t: [90,150,200,240,280,320,360,390,420], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.533, speed:5.95, g:17.34, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'skyClick Goated Easier', t: [60,71,80,89,95,102,107,112,117], sp: 'bat', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.483, az:38, el:[0,32], speed:[10.2,17], turn:[1,2.2], ease:0.4, flat:0.8, floor:-12, respawn:0.1, gap:10, points:1} },
        ] },
        { name: 'Stability', color: '#404074', rows: [
          { n: 'VoxTS Click Easier', t: [48,57,64,72,79,86,93,99,105], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.675, az:46, el:[-6,16], speed:[22.644,35.224], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.49, gap:10, points:1} },
          { n: 'VT Floating Heads Viscose Easier', t: [400,500,580,645,700,790,870,930,1015], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.628, speed:[8.308,14.123], respawnAnywhere:true, gap:6, floor:-16, points:10} },
          { n: 'psalmTS Viscose Click Easier', t: [31,39,45,51,57,63,69,74,80], sp: 'dragon', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.588, az:44, el:[-8,24], speed:[25.16,37.74], turn:[1.2,2.4], ease:0.45, flat:0.8, floor:-12, respawn:0.49, gap:10, points:1} },
        ] },
      ] },
    ] },
    { id: 'v22', name: 'Medium', ranks: [['Cinnabar', '#A71112'], ['Vermillion', '#F85939'], ['Saffron', '#F1C338'], ['Celadon', '#9CFF91'], ['Viridian', '#368b5c'], ['Cerulean', '#02A4D3'], ['Lavender', '#C2C2FF'], ['Indigo', '#5C3896'], ['Fuchsia', '#C74375']], cats: [
      { name: 'Control Tracking', color: '#434343', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#666666', rows: [
          { n: 'Smoothsphere Viscose', t: [6000,7700,8900,10100,11200,12050,12800,13700,14400], sp: 'proto', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.545, az:46, el:[-12,24], speed:[26,40], turn:[1.5,3], wave:0.22, floor:-12, points:331} },
          { n: 'Whisphere Viscose', t: [8600,11000,13000,14750,16750,18250,19750,21350,22750], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.522, az:46, el:[-8,24], speed:[24,40], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:558} },
          { n: 'SmoothBot Perfected', t: [2450,3225,3725,4200,4600,4950,5300,5650,5950], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.502, az:44, el:[-8,20], speed:[22,32], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#666666', rows: [
          { n: 'Leapstrafes Control wobin', t: [1750,2200,2500,2850,3200,3425,3700,4000,4300], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.728, az:40, el:[-4, -3], speed:[18,30], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere SuperbAim Viscose', t: [6500,8050,9150,10000,11000,11900,12750,13600,14500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.558, az:38, el:[-14,26], speed:[22,34], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:312} },
          { n: 'VT Controlsphere Viscose', t: [1450,1975,2350,2725,3075,3400,3700,4050,4390], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.497, az:38, el:[-14,26], speed:[22,34], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#666666', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic Easy 90%', t: [2375,2825,3150,3450,3700,3925,4125,4360,4550], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.625, az:34, el:[2,32], speed:[17.289,32.656], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Viscose 50cm', t: [4950,6250,7350,8500,9500,10400,11300,12100,13050], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.385, az:26, el:[-6,18], speed:[12,26], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:305} },
          { n: 'Flower 50cm', t: [1400,1875,2200,2500,2825,3175,3500,3900,4275], sp: 'bunny', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.477, az:24, el:[-6,16], speed:[11,17], turn:[1.5,3], wave:0.4, floor:-12, points:100} },
        ] },
        { name: 'Blending', color: '#666666', rows: [
          { n: 'VT PreciseOrb Intermediate 15% Slower', t: [1000,1400,1700,1975,2225,2500,2725,3000,3250], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.323, az:34, el:[-8,24], speed:[17.442,29.07], turn:[1,2], ease:0.4, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL No UFO Medium', t: [817,847,863,877,886,893,900,906,911], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.549, az:32, el:[2,30], speed:[11.4,22.8], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.474} },
          { n: 'RawControlSphere', t: [6600,8150,9300,10500,11300,12100,13100,14075,14900], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.558, az:40, el:[-8,24], speed:[18,38], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:343} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#434343', theme: 'Reactive', subs: [
        { name: 'Control', color: '#666666', rows: [
          { n: 'Ground Plaza Sparky V3', t: [850,860,870,879,886,893,899,905,909], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.754, az:40, el:[-4, -3], speed:[26,40], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.177} },
          { n: 'Air Spectral Easy', t: [890,903,910,916,921,925,929,933,935], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:1.13, az:38, el:[0,30], speed:[22.08,33.12], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:1000, curve:0.356} },
        ] },
        { name: 'Speed', color: '#666666', rows: [
          { n: 'VT Aether Novice S5 Hard Bot 1 90%', t: [1575,2150,2500,2800,3075,3350,3575,3825,4025], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.739, az:40, el:[-6,30], speed:[21.298,39.046], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'Plink Palace Easy', t: [1825,2250,2500,2675,2875,3025,3250,3450,3625], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:1.058, az:40, el:[-4, -3], speed:[23.92,38.64], turn:[0.3,1.1], accel:420, floor:-3, blink:[1.1,2.4], blinkBy:9, points:100} },
        ] },
        { name: 'Reading', color: '#666666', rows: [
          { n: 'Air Pure Medium', t: [870,888,898,904,911,916,921,926,930], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.998, az:40, el:[0,32], speed:[19,36.1], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.246} },
          { n: 'Air Voltaic Invincible 4 Medium', t: [2275,2700,3025,3300,3575,3850,4075,4375,4600], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.803, az:40, el:[0,32], speed:[20.9,38], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#434343', theme: 'Switching', subs: [
        { name: 'Speed', color: '#666666', rows: [
          { n: 'ww4t Voltaic', t: [90,102,112,118,126,133,141,152,160], sp: 'frog', s: {mode:'click', move:'static', count:4, dist:32, w:43.169, h:15.957, radius:0.274, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2', t: [69,78,87,96,105,115,122,129,135], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:1.036, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.231, gap:12, respawn:0, points:1} },
          { n: 'aimerz+ Static Switching 5 Bot Slightly Larger', t: [101,111,120,126,133,139,145,153,161], sp: 'orb', s: {mode:'switch', move:'dot', count:5, dist:20, radius:0.802, az:48, el:[-14,20], floor:-12, hp:0.091, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#666666', rows: [
          { n: '1w6ts reload v2', t: [70,82,94,105,116,123,130,138,146], sp: 'orb', s: {mode:'click', move:'static', count:6, dist:32, w:32.049, h:17.149, radius:0.17, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'beanTS', t: [80,91,102,113,125,134,142,148,155], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.518, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.083, gap:12, respawn:0, points:1} },
          { n: 'StaticSwitchingVox Small', t: [91,101,111,119,126,133,138,142,147], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.479, az:52, el:[-14,20], floor:-12, hp:0.066, gap:16, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#666666', rows: [
          { n: '1w2ts reload smallflicks slightly larger', t: [99,109,119,127,135,142,150,161,169], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:10.137, h:7.858, radius:0.246, gap:1.6, floor:-18, points:1, respawn:0.41} },
          { n: 'eth Pasu Micro Medium', t: [850,975,1050,1150,1250,1300,1400,1525,1650], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.65, speed:4.245, accel:90, jump:3.82, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'waldoTS Intermediate', t: [92,104,115,126,136,144,154,163,171], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.359, az:13, el:[-6,9], floor:-12, hp:0.091, gap:3.5, respawn:0, points:1} },
        ] },
        { name: 'Post-Flick', color: '#666666', rows: [
          { n: 'kinTS Voltaic Easy', t: [42,49,55,61,67,72,76,81,86], sp: 'fox', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.801, az:40, el:[-4, -3], speed:[12.88,22.08], turn:[0.6,1.6], accel:300, floor:-3, hp:0.53, gap:12, respawn:0, points:1} },
          { n: 'domiSwitch Easy', t: [3600,4200,4700,5200,5700,6200,6700,7200,7700], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.864, az:40, el:[-4, -3], speed:[18.4,31.28], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.473, gap:12, respawn:0, points:100} },
          { n: 'B180T Voltaic Easy', t: [40,49,56,63,69,75,81,86,91], sp: 'dragon', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.926, az:80, el:[-8,26], speed:[18.4,31.28], lean:35, floor:-12, hp:0.451, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Click Timing', color: '#434343', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#666666', rows: [
          { n: 'Pasu Voltaic Reload Easy', t: [51,64,72,80,88,96,103,112,121], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.696, speed:7.194, accel:90, jump:8.273, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Viscose Medium', t: [420,540,600,690,770,850,920,1010,1100], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.495, az:42, el:[-10,24], speed:[24.244,41.876], lean:40, gap:10, respawn:0.23, floor:-12, points:10} },
          { n: 'CatClick Medium', t: [39,49,56,63,70,77,84,95,103], sp: 'cat', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.495, az:40, el:[-8,24], speed:[22.04,37.468], turn:[0.4,1.1], ease:0.12, flat:0.8, floor:-12, respawn:0.23, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#666666', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated Larger', t: [790,850,975,1075,1175,1275,1400,1550,1650], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.655, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Popcorn MV Medium', t: [160,220,260,310,350,390,440,490,540], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.556, speed:6.65, g:21.66, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'skyClick Goated Medium', t: [83,91,100,109,117,125,132,143,152], sp: 'bat', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.427, az:38, el:[0,32], speed:[13.224,22.04], turn:[1,2.2], ease:0.4, flat:0.8, floor:-12, respawn:0.23, gap:10, points:1} },
        ] },
        { name: 'Stability', color: '#666666', rows: [
          { n: 'VoxTS Click Medium', t: [62,74,81,89,96,103,110,119,127], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.494, az:46, el:[-6,16], speed:[22.572,35.112], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.36, gap:10, points:1} },
          { n: 'VT Floating Heads Viscose Medium', t: [475,575,650,750,825,900,975,1085,1200], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.448, speed:[9.285,15.785], respawnAnywhere:true, gap:6, floor:-16, points:10} },
          { n: 'psalmTS Viscose Click', t: [46,56,62,69,75,81,88,96,104], sp: 'dragon', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.384, az:44, el:[-8,24], speed:[23.2,34.8], turn:[1.2,2.4], ease:0.45, flat:0.8, floor:-12, respawn:0.23, gap:10, points:1} },
        ] },
      ] },
    ] },
    { id: 'v23', name: 'Hard', ranks: [['Wool', '#F1ECEB'], ['Rayon', '#F1E1EB'], ['Linen', '#EED3CE'], ['Velvet', '#ECA1B0'], ['Chiffon', '#8FC7E7'], ['Tricot', '#76B0E0'], ['Satin', '#5CA9C6'], ['Silk', '#2E6F8A']], cats: [
      { name: 'Control Tracking', color: '#9ED3FF', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#9EB3BD', rows: [
          { n: 'Smoothsphere Viscose Hard', t: [9000,9700,10350,11050,11625,12050,12850,13400], sp: 'proto', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.501, az:46, el:[-12,24], speed:[26,40], turn:[1.5,3], wave:0.22, floor:-12, points:260} },
          { n: 'Whisphere Viscose Hard', t: [14750,15850,16750,18000,18750,19750,21250,22250], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.48, az:46, el:[-8,24], speed:[24,40], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:459} },
          { n: 'SmoothBot Perfected Hard', t: [4050,4325,4550,4800,5000,5350,5550,5725], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.399, az:44, el:[-8,20], speed:[22,32], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#9EB3BD', rows: [
          { n: 'Leapstrafes Control wobin Hard', t: [2875,3100,3275,3525,3675,3875,4075,4225], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.644, az:40, el:[-4, -3], speed:[18,30], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere SuperbAim Viscose Hard', t: [9650,10450,11000,11600,12200,13000,13500,14000], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.411, az:38, el:[-14,26], speed:[22,34], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:319} },
          { n: 'VT Controlsphere Viscose Hard', t: [2700,2975,3225,3450,3625,3875,4200,4475], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.381, az:38, el:[-14,26], speed:[22,34], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#9EB3BD', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic 90%', t: [3375,3635,3825,4025,4180,4375,4540,4660], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.491, az:34, el:[2,32], speed:[16.2,30.6], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Viscose Hard 50cm', t: [7800,8375,8950,9600,10400,11100,11650,12200], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.355, az:26, el:[-6,18], speed:[12,26], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:258} },
          { n: 'Flower Hard 50cm', t: [2650,2950,3100,3400,3600,3925,4125,4325], sp: 'bunny', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.403, az:24, el:[-6,16], speed:[11,17], turn:[1.5,3], wave:0.4, floor:-12, points:100} },
        ] },
        { name: 'Blending', color: '#9EB3BD', rows: [
          { n: 'PGTI Voltaic Slower - 80%', t: [1800,2100,2375,2650,2900,3150,3400,3625], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.233, az:36, el:[-6,16], speed:[17.136,29.376], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL Harder', t: [853,865,871,879,884,889,894,898], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.439, az:32, el:[2,30], speed:[12,24], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.483} },
          { n: 'RawControlSphere Hard', t: [10775,11400,12000,12650,13300,13950,14650,15200], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.417, az:40, el:[-8,24], speed:[18,38], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:365} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#9ED3FF', theme: 'Reactive', subs: [
        { name: 'Control', color: '#9EB3BD', rows: [
          { n: 'Ground Plaza Sparky V3 Viscose Hard', t: [889,893,897,900,903,907,909,912], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.693, az:40, el:[-4, -3], speed:[26,40], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.187} },
          { n: 'Air Spectral', t: [898,909,913,917,921,924,927,930], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.754, az:38, el:[0,30], speed:[24,36], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:1000, curve:0.265} },
        ] },
        { name: 'Speed', color: '#9EB3BD', rows: [
          { n: 'VT Aether Intermediate S5 Hard Bot 1', t: [2300,2550,2800,3050,3235,3375,3565,3725], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.66, az:40, el:[-6,30], speed:[26.448,48.488], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'Plink Palace', t: [2775,2925,3025,3175,3325,3435,3510,3600], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:1.182, az:40, el:[-4, -3], speed:[26,42], turn:[0.3,1.1], accel:420, floor:-3, blink:[1.1,2.4], blinkBy:9, points:100} },
        ] },
        { name: 'Reading', color: '#9EB3BD', rows: [
          { n: 'Air Pure Hard', t: [892,897,901,905,908,912,915,917], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.835, az:40, el:[0,32], speed:[20,38], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.269} },
          { n: 'Air Voltaic Invincible 4 Slightly Slower', t: [3125,3325,3475,3675,3850,4025,4175,4300], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.593, az:40, el:[0,32], speed:[20.46,37.2], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#9ED3FF', theme: 'Switching', subs: [
        { name: 'Speed', color: '#9EB3BD', rows: [
          { n: 'ww3t Voltaic', t: [131,138,144,150,157,163,170,175], sp: 'frog', s: {mode:'click', move:'static', count:3, dist:32, w:43.169, h:15.957, radius:0.316, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2 10% Smaller', t: [109,115,119,123,126,130,135,140], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.721, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.19, gap:12, respawn:0, points:1} },
          { n: 'aimerz+ Static Switching 5 Bot', t: [131,136,142,146,150,154,158,162], sp: 'orb', s: {mode:'switch', move:'dot', count:5, dist:20, radius:0.564, az:48, el:[-14,20], floor:-12, hp:0.091, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#9EB3BD', rows: [
          { n: '1w5ts reload', t: [117,123,130,137,144,149,156,162], sp: 'orb', s: {mode:'click', move:'static', count:5, dist:32, w:32.049, h:17.149, radius:0.17, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'beanTS 200%', t: [123,128,134,139,144,149,155,159], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.32, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.079, gap:12, respawn:0, points:1} },
          { n: 'StaticSwitchingVox xSmall', t: [110,118,124,130,136,142,146,151], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.417, az:52, el:[-14,20], floor:-12, hp:0.104, gap:16, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#9EB3BD', rows: [
          { n: '1w2ts reload smallflicks', t: [145,151,157,163,168,173,179,184], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:10.137, h:7.858, radius:0.223, gap:1.6, floor:-18, points:1, respawn:0.33} },
          { n: 'eth Pasu Micro Hard', t: [1260,1350,1420,1500,1575,1650,1750,1800], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.558, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'waldoTS', t: [135,142,149,155,161,167,174,178], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.422, az:13, el:[-6,9], floor:-12, hp:0.1, gap:3.5, respawn:0, points:1} },
        ] },
        { name: 'Post-Flick', color: '#9EB3BD', rows: [
          { n: 'kinTS Voltaic', t: [65,69,74,79,83,87,90,93], sp: 'fox', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.667, az:40, el:[-4, -3], speed:[14,24], turn:[0.6,1.6], accel:300, floor:-3, hp:0.451, gap:12, respawn:0, points:1} },
          { n: 'domiSwitch', t: [5100,5500,5900,6400,6700,7000,7200,7400], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.721, az:40, el:[-4, -3], speed:[20,34], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.444, gap:12, respawn:0, points:100} },
          { n: 'B180T Voltaic', t: [65,70,75,80,85,90,94,98], sp: 'dragon', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.998, az:80, el:[-8,26], speed:[20,34], lean:35, floor:-12, hp:0.41, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Click Timing', color: '#9ED3FF', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#9EB3BD', rows: [
          { n: 'Pasu Voltaic Reload', t: [81,88,94,100,104,109,116,122], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.512, speed:7.819, accel:90, jump:8.992, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Viscose Hard', t: [720,800,850,910,960,1020,1100,1190], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.487, az:42, el:[-10,24], speed:[32.56,56.24], lean:40, gap:10, respawn:0.49, floor:-12, points:10} },
          { n: 'CatClick', t: [70,76,81,86,91,99,107,112], sp: 'cat', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.43, az:40, el:[-8,24], speed:[26.4,44.88], turn:[0.4,1.1], ease:0.12, flat:0.8, floor:-12, respawn:0.36, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#9EB3BD', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated', t: [980,1060,1140,1230,1320,1420,1510,1580], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.407, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Popcorn MV Hard', t: [340,380,410,440,480,510,560,610], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.568, speed:7, g:24, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'skyClick Goated Hard', t: [119,127,132,140,144,148,156,164], sp: 'bat', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.377, az:38, el:[0,32], speed:[15.84,26.4], turn:[1,2.2], ease:0.4, flat:0.8, floor:-12, respawn:0.36, gap:10, points:1} },
        ] },
        { name: 'Stability', color: '#9EB3BD', rows: [
          { n: 'VoxTS Click Medium 10% Smaller', t: [101,107,113,118,122,127,135,142], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.481, az:46, el:[-6,16], speed:[28.044,43.624], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.62, gap:10, points:1} },
          { n: 'VT Floating Heads Viscose Hard', t: [780,875,930,1000,1080,1150,1200,1260], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.296, speed:[9.774,16.616], respawnAnywhere:true, gap:6, floor:-16, points:10} },
          { n: 'psalmTS Viscose Click Hard', t: [72,79,85,88,93,99,108,114], sp: 'dragon', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.357, az:44, el:[-8,24], speed:[29.6,44.4], turn:[1.2,2.4], ease:0.45, flat:0.8, floor:-12, respawn:0.49, gap:10, points:1} },
        ] },
      ] },
    ] },
    { id: 'v24', name: 'Expert', ranks: [['Interloper', '#f8c9f8'], ['Attuned', '#ef92ef'], ['Heroic', '#e967e9'], ['Mythic', '#cc91f0'], ['Ascension', '#b966ea'], ['Eclipse', '#62148f']], cats: [
      { name: 'Control Tracking', color: '#dc5fba', theme: 'Tracking', subs: [
        { name: 'Arm', color: '#edaddc', rows: [
          { n: 'Smoothsphere Viscose Expert', t: [7500,8500,9500,10500,11500,12500], sp: 'proto', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.712, az:46, el:[-12,24], speed:[27.04,41.6], turn:[1.5,3], wave:0.2288, floor:-12, points:186} },
          { n: 'Whisphere Viscose Expert', t: [14500,16000,17500,19000,20500,22000], sp: 'proto', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.443, az:46, el:[-8,24], speed:[24.96,41.6], turn:[0.9,1.9], ease:0.35, flat:0.8, floor:-12, points:452} },
          { n: 'SmoothBot Perfected Expert', t: [4150,4400,4650,4900,5150,5400], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.352, az:44, el:[-8,20], speed:[22.88,33.28], turn:[1.4,2.8], ease:0.6, flat:0.8, floor:-12, points:100} },
        ] },
        { name: 'Wrist', color: '#edaddc', rows: [
          { n: 'Leapstrafes Control wobin Expert', t: [2900,3200,3450,3700,3950,4200], sp: 'frog', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.596, az:40, el:[-4, -3], speed:[18.72,31.2], turn:[0.7,1.7], accel:160, jump:7, g:20, hop:[0.5,1.4], floor:-3, points:100} },
          { n: 'Controlsphere SuperbAim Viscose Expert', t: [9800,10500,11300,12100,12800,13500], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.38, az:38, el:[-14,26], speed:[22.88,35.36], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:305} },
          { n: 'VT Controlsphere Viscose Expert', t: [3150,3400,3650,3900,4150,4400], sp: 'orb', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.37, az:38, el:[-14,26], speed:[22.88,35.36], turn:[0.9,1.7], ease:0.28, flat:1, floor:-12, points:100} },
        ] },
        { name: 'Fingertip', color: '#edaddc', note: '50 cm/360 or faster', rows: [
          { n: 'Air Angelic 4 Voltaic Slightly Smaller', t: [3200,3450,3650,3850,4050,4250], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.477, az:34, el:[2,32], speed:[20.88,39.44], turn:[0.4,1.3], ease:0.16, flat:0.8, floor:-12, points:100} },
          { n: 'cloverRawControl Viscose Expert 50cm', t: [7200,8000,8800,9500,10200,10900], sp: 'bunny', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.328, az:26, el:[-6,18], speed:[12.48,27.04], turn:[0.6,1.4], ease:0.2, flat:0.8, floor:-12, points:230} },
          { n: 'Flower Expert 50cm', t: [3300,3550,3750,3950,4150,4350], sp: 'bunny', s: {mode:'track', move:'snake', count:1, dist:20, radius:0.405, az:24, el:[-6,16], speed:[11.44,17.68], turn:[1.5,3], wave:0.41600000000000004, floor:-12, points:100} },
        ] },
        { name: 'Blending', color: '#edaddc', rows: [
          { n: 'PGTI Voltaic', t: [2000,2200,2400,2600,2800,3000], sp: 'cat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.234, az:36, el:[-6,16], speed:[22.96,39.36], turn:[1,2.2], ease:0.45, flat:0.8, floor:-12, points:100} },
          { n: 'Air CELESTIAL Expert', t: [881,885,889,893,896,899], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.522, az:32, el:[2,30], speed:[12.48,24.96], turn:[0.5,1.4], ease:0.2, flat:0.8, floor:-12, points:1000, curve:0.679} },
          { n: 'RawControlSphere Expert', t: [9300,10300,11300,12300,13200,14100], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.385, az:40, el:[-8,24], speed:[18.72,39.52], turn:[0.6,1.5], ease:0.2, flat:0.8, floor:-12, points:332} },
        ] },
      ] },
      { name: 'Reactive Tracking', color: '#dc5fba', theme: 'Reactive', subs: [
        { name: 'Control', color: '#edaddc', rows: [
          { n: 'Ground Plaza Sparky V3 Thin', t: [890,894,897,900,903,906], sp: 'wolf', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:0.754, az:40, el:[-4, -3], speed:[26,40], turn:[0.15,1.3], accel:420, floor:-3, points:1000, curve:0.224} },
          { n: 'Air Spectral Harder', t: [914,918,922,925,927,929], sp: 'dragon', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.663, az:38, el:[0,30], speed:[24,36], turn:[0.5,1.4], ease:0.12, flat:0.8, floor:-12, points:1000, curve:0.254} },
        ] },
        { name: 'Speed', color: '#edaddc', rows: [
          { n: 'VT Aether Advanced S5 bot 1', t: [2700,2900,3100,3250,3400,3550], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.591, az:40, el:[-6,30], speed:[27.84,51.04], turn:[0.3,1], ease:0.1, flat:0.8, floor:-12, points:100} },
          { n: 'Plink Palace Hard', t: [2750,2950,3125,3300,3475,3650], sp: 'fox', s: {mode:'track', move:'strafe', count:1, dist:[15,21], drift:1.5, radius:1.016, az:40, el:[-4, -3], speed:[26,42], turn:[0.3,1.1], accel:420, floor:-3, blink:[1.1,2.4], blinkBy:9, points:100} },
        ] },
        { name: 'Reading', color: '#edaddc', rows: [
          { n: 'Air Pure', t: [899,902,905,908,911,914], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.726, az:40, el:[0,32], speed:[20,38], turn:[0.3,1], ease:0.09, flat:0.8, floor:-12, points:1000, curve:0.268} },
          { n: 'Air Voltaic Invincible 4', t: [3650,3800,3950,4100,4200,4300], sp: 'bat', s: {mode:'track', move:'glide', count:1, dist:20, radius:0.653, az:40, el:[0,32], speed:[22,40], turn:[0.35,1.1], ease:0.1, flat:0.8, floor:-12, points:100} },
        ] },
      ] },
      { name: 'Flick Tech', color: '#dc5fba', theme: 'Switching', subs: [
        { name: 'Speed', color: '#edaddc', rows: [
          { n: 'ww3t Voltaic 10% Smaller', t: [152,158,163,168,173,178], sp: 'frog', s: {mode:'click', move:'static', count:3, dist:32, w:43.169, h:15.957, radius:0.266, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'voxTargetSwitch 2 20% Smaller', t: [122,126,130,133,136,139], sp: 'wolf', s: {mode:'switch', move:'glide', count:4, dist:20, radius:0.829, az:48, el:[-5,18], speed:[12,24], turn:[2,4], ease:0.3, flat:0.5, floor:-12, hp:0.209, gap:12, respawn:0, points:1} },
          { n: 'aimerz+ Static Switching', t: [139,144,148,153,158,163], sp: 'orb', s: {mode:'switch', move:'dot', count:6, dist:20, radius:0.729, az:48, el:[-14,20], floor:-12, hp:0.126, gap:12, respawn:0, points:1} },
        ] },
        { name: 'Stability', color: '#edaddc', rows: [
          { n: '1w4ts Voltaic', t: [138,144,150,156,161,167], sp: 'orb', s: {mode:'click', move:'static', count:4, dist:32, w:32.049, h:17.149, radius:0.17, gap:4, floor:-18, points:1, respawn:0.45} },
          { n: 'beanTS 200% Slightly Smaller', t: [132,137,142,146,150,155], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.295, az:40, el:[-10,16], bob:0.4, floor:-12, hp:0.1, gap:12, respawn:0, points:1} },
          { n: 'StaticSwitchingVox xxSmall', t: [128,132,136,140,144,148], sp: 'proto', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.349, az:52, el:[-14,20], floor:-12, hp:0.112, gap:16, respawn:0, points:1} },
        ] },
        { name: 'Micro', color: '#edaddc', rows: [
          { n: '1w2ts reload smallflicks 25% smaller', t: [146,152,158,163,168,173], sp: 'orb', s: {mode:'click', move:'static', count:2, dist:32, w:10.137, h:7.858, radius:0.168, gap:1.6, floor:-18, points:1, respawn:0.37} },
          { n: 'eth Pasu Micro Expert', t: [1325,1400,1475,1550,1625,1700], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.391, speed:4.647, accel:90, jump:4.182, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'waldoTS Elite', t: [146,152,157,162,167,172], sp: 'cat', s: {mode:'switch', move:'dot', count:4, dist:20, radius:0.359, az:13, el:[-6,9], floor:-12, hp:0.116, gap:3.5, respawn:0, points:1} },
        ] },
        { name: 'Post-Flick', color: '#edaddc', rows: [
          { n: 'kinTS Voltaic Elite', t: [72,77,81,85,89,93], sp: 'fox', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.567, az:40, el:[-4, -3], speed:[14.56,24.96], turn:[0.6,1.6], accel:300, floor:-3, hp:0.444, gap:12, respawn:0, points:1} },
          { n: 'domiSwitch Harder', t: [5300,5700,6100,6500,6900,7300], sp: 'cat', s: {mode:'switch', move:'strafe', count:4, dist:[14,20], drift:1.5, radius:0.485, az:40, el:[-4, -3], speed:[20,34], turn:[0.3,1.1], accel:420, jump:7, g:20, hop:[0.4,1.6], floor:-3, hp:0.323, gap:12, respawn:0, points:100} },
          { n: 'B180T Voltaic 15% Smaller', t: [72,77,81,85,89,93], sp: 'dragon', s: {mode:'switch', move:'orbit', count:4, dist:20, radius:0.848, az:80, el:[-8,26], speed:[20,34], lean:35, floor:-12, hp:0.423, gap:12, respawn:0, points:1} },
        ] },
      ] },
      { name: 'Click Timing', color: '#dc5fba', theme: 'Clicking', subs: [
        { name: 'Reading', color: '#edaddc', rows: [
          { n: 'Pasu Voltaic Reload 15% Smaller', t: [95,103,108,113,118,123], sp: 'fox', s: {mode:'click', move:'float', count:4, dist:32, w:39.992, h:19.567, radius:0.421, speed:9.07, accel:90, jump:10.431, g:4.9, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.23, gap:7, floor:-18, points:1} },
          { n: 'VT Bounceshot Viscose Expert', t: [820,900,970,1040,1100,1150], sp: 'bunny', s: {mode:'click', move:'orbit', count:4, dist:22, radius:0.39, az:42, el:[-10,24], speed:[33.862,58.49], lean:40, gap:10, respawn:0.49, floor:-12, points:10} },
          { n: 'CatClick Harder', t: [70,78,85,92,98,104], sp: 'cat', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.368, az:40, el:[-8,24], speed:[36,61.2], turn:[0.4,1.1], ease:0.12, flat:0.8, floor:-12, respawn:0.75, gap:10, points:1} },
        ] },
        { name: 'Precision', color: '#edaddc', rows: [
          { n: '1w3ts Pasu Perfected Micro Goated 10% small', t: [1225,1300,1375,1450,1500,1550], sp: 'fox', s: {mode:'click', move:'float', count:3, dist:32, w:15.957, h:10.137, radius:0.343, speed:4.468, accel:90, jump:4.021, g:3, turn:[1,1.8], pause:0.5, hop:[0.5,1], hopChance:0.4, respawn:0.1, gap:7, floor:-18, points:10} },
          { n: 'Popcorn MV Advanced', t: [400,430,460,490,520,550], sp: 'frog', s: {mode:'click', move:'pop', count:4, dist:24, w:29.994, h:17.471, radius:0.512, speed:7, g:24, apex:[0.5,0.95], gap:6, floor:-16, points:10} },
          { n: 'skyClick Goated Expert', t: [114,121,128,135,142,149], sp: 'bat', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.324, az:38, el:[0,32], speed:[22.464,37.44], turn:[1,2.2], ease:0.4, flat:0.8, floor:-12, respawn:0.75, gap:10, points:1} },
        ] },
        { name: 'Stability', color: '#edaddc', rows: [
          { n: 'VoxTS Click Hard', t: [110,118,125,132,139,146], sp: 'wolf', s: {mode:'click', move:'glide', count:4, dist:20, radius:0.441, az:46, el:[-6,16], speed:[29.52,45.92], turn:[1.4,2.6], ease:0.2, flat:0.4, floor:-12, respawn:0.62, gap:10, points:1} },
          { n: 'VT Floating Heads Viscose Expert', t: [880,940,1000,1060,1110,1180], sp: 'wolf', s: {mode:'click', move:'line', count:6, dist:28, w:40.686, h:8.87, radius:0.284, speed:[11.791,20.045], respawnAnywhere:true, gap:6, floor:-16, points:10, respawn:0.13} },
          { n: 'psalmTS Viscose Click Expert', t: [76,85,93,101,109,115], sp: 'dragon', s: {mode:'click', move:'glide', count:3, dist:20, radius:0.346, az:44, el:[-8,24], speed:[37.44,56.16], turn:[1.2,2.4], ease:0.45, flat:0.8, floor:-12, respawn:0.75, gap:10, points:1} },
        ] },
      ] },
    ] },
  ] },
];

/** Every scenario by id, with links back to where it belongs. */
export const ROWS = {};
for (const bench of BENCHMARKS) for (const tier of bench.tiers) {
  let i = 0;
  for (const cat of tier.cats) for (const sub of cat.subs) for (const row of sub.rows) {
    row.id = `${tier.id}:${i++}`;
    row.spec = row.s; row.theme = sub.theme || cat.theme; row.tier = tier; row.bench = bench;
    ROWS[row.id] = row;
  }
}
