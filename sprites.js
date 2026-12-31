// Authored on a one-pixel grid. A dot means the layer below is visible.
;(()=>{
  const ink={
    '#':'0c1020', o:'17182c',a:'24293f',b:'384568',c:'5a7192',e:'9bbbc9',
    W:'fffdec',w:'dcebf4',m:'a5bfd7',k:'667f9e',F:'ffdeb0',f:'dc8d6b',
    R:'ff9959',r:'fc4634',s:'c82438',t:'781d39',
    Y:'fff5a5',y:'f7bc54',z:'bc6638',Z:'693338',
    J:'77c6b1',j:'388b86',d:'225861',l:'1b384a',
    P:'ffe7ff',p:'ed94ff',V:'bc4bff',v:'6c37be',u:'39236c'
  }
  // Precompute horizontal runs and hit-flash colors, including outline.
  function palette(ink){return Array.from({length:6},(_,i)=>{
    const mix={}
    for(const [key,hex] of Object.entries(ink)){
      const a=key==='#'?i*.08:i*.2
      mix[key]='rgb('+hex.match(/../g).map(c=>Math.round(parseInt(c,16)*(1-a)+a*255)).join(',')+')'
    }
    return mix
  })}
  const palettes=[palette(ink),
    palette({...ink,p:'afffff',V:'40dfff',v:'147fb7',u:'1e477e',r:'77eaff',s:'2179ae',t:'224371',y:'8beffa',J:'d9f6ff',j:'6ab3d7',d:'356696',l:'1c335e',z:'3a8cc4'}),
    palette({...ink,p:'fff480',V:'ff9926',v:'ed401c',u:'861e25',a:'382034',b:'79333a',c:'c8613b',J:'ec9261',j:'904348',d:'573042',l:'341c2a',z:'c15029'}),
    palette({...ink,J:'d6ffae',j:'69b950',d:'288262',l:'0f3934',p:'eeff97',V:'a4ed58',v:'4fb74e',u:'185333',r:'c9f75d',s:'578737',t:'26483b'}),
    palette({...ink,J:'fff393',j:'e9ae42',d:'b45c28',l:'61273e',p:'fbfdff',V:'52e5ed',v:'288db7',u:'262960',r:'ffbc32',s:'be5033',t:'751d32'}),
    palette({...ink,J:'eaa2ff',j:'874ddd',d:'4f3287',l:'251446',p:'ff8be5',V:'f43a98',v:'c2208a',u:'521456',y:'dc90ff',z:'704298',r:'ff8eee',s:'c43185',t:'642654'}),
    palette({...ink,J:'ffe8ed',j:'fa9fc6',d:'c74276',l:'651544',p:'ffcbee',V:'ff568e',v:'c22b5a',u:'8c1648',r:'ffacc0',s:'e6377d',t:'7e1b41'}),
    palette({...ink,J:'d7f7bc',j:'6fb995',d:'427465',l:'234548',p:'fff798',V:'fdc557',v:'b35926',u:'633432',r:'ffae4f',s:'ab6031',t:'643129'}),
    palette({...ink,'#':'090910',o:'111116',J:'ffffff',j:'bebdbf',d:'38363d',l:'17171d',P:'fff7e2',p:'ff8479',V:'fc1a28',v:'b20819',u:'620813',r:'ed1832',s:'97071a',t:'560819',Y:'fffdfb',y:'faf4ed',z:'68656a',Z:'241c26'})]
  function cel(...lines){
    const spans=[]
    lines.forEach((row,y)=>{
      for(let x=0;x<row.length;){
        const c=row[x],start=x++
        while(row[x]===c)x++
        if(c!=='.')spans.push([start,y,x-start,c])
      }
    })
    return spans
  }
  const crown=[
    '.......##..##......',
    '.....##WW##W#......',
    '...##wWWWWWWw###...',
    '..#wWwWWWWWWWWw#...',
    '.#wWwwWWwwWWWWww#..',
    '.#wmwWwwwWWwwwwwm#.',
    '#wmwWwwwmwwwwwmww#.',
    '#mmwwmmwwmwwmwwmmw#'
  ]
  const faces=[
    cel(...crown,
    '#mwmwmwwmmwwmmwwmm#',
    '.#mwwmwkmwmkfmwwk#.',
    '.#mmwmf#mm#Fffmwk#.',
    '#mkmk#FFk#FFF#mkmm#',
    '.#kmfF##FFF##Ffk#..',
    '..#kfFs#FFF#sFfk#..',
    '...#mfFFFfFFFfm#...',
    '....##ffFFFFf##....',
    '......#######......'),
    cel(...crown,
    '#mwwmmwwmmwwwmwwwm#',
    '.#mwmmwmmwmwwmmwm#.',
    '#mmmkmmwmwffmffmk#.',
    '.#kkmkmwmff#FFf#f#.',
    '.#kmkfkmwfFF##FFF#.',
    '..#kmffkmfFFs#FFF#.',
    '...#kkkmkfFFFFFf#..',
    '....##kkkfFFFFf#...',
    '......#########....'),
    cel(...crown,
    '#mwwmmwwmmwwwmwwmm#',
    '.#mmwmmwwmmwmmwwk#.',
    '#mkmwwmmwwmmwmwmmk#',
    '.#mkmwwmmwmmwwmmk#.',
    '.#kmkmwwmmmmmkmkk#.',
    '..#kmkmmwmmkmkkm#..',
    '...##kmmkkmkkmk#...',
    '.....##kkkkk##.....',
    '.......#####.......')
  ]
  const knot=cel(
    '...###.....',
    '.##Www##...',
    '#Wwwmmmw##.',
    '.#wmwwmkk#.',
    '.#mmmkmm#..',
    '#mmk##kk#..',
    '.#k#######.',
    '..#.#ryys#.',
    '.....####..')
  const coat=cel(
    '..#########..',
    '.#bcaabbaca#.',
    '.#baayaabba#.',
    '.#aoozbaaoa#.',
    '.#ottyzttto#.',
    '.#srrYyrrss#.',
    '.#aaozyaoao#.',
    '#baa#oy#aaa#.',
    '#cyz#or#zycb#',
    '.###.##.####.')
  const neck=cel(
    '..###########..',
    '.#RrrssssrrRr#.',
    '#srrrRRRrrrsst#',
    '.#tsrrrrssstt#.',
    '..##ttsss###...',
    '....#####......')
  const glove=cel('.###.','#cyb#','#azz#','#FFf#','.###.')
  const sleeve=cel('.####.','#Yyyz#','#JjdZ#','#jllz#','.###..')
  const shoe=cel('.####..','#baao#.','#czzb#.','#aaaob#','#bcyyz#','.#####.')
  // Patinated bronze, gilded brow, bone tusks and dark inset eyes.
  const helm=[
    '..........#####..........',
    '........##zzYzz##........',
    '......##jjdyYydjj##......',
    '....##JjjjdyYydjjdj##....',
    '...#JjjdddzyYyzdddddj#...',
    '..#JjdllzzyyYyyzzllddj#..',
    '..#jdjzyYyjdydjyYyzjdj#..',
    '.#jdzyyzjjdyYydjjzyyzdj#.',
    '.#jyYzjdlyYzPzYyldjzYyj#.'
  ]
  const masks=[
    cel(...helm,
    '.#zyzddjdyzVpVzydjddzyz#.',
    '#zzjYyzddjyYyYyjddzyYjzz#',
    '#zdjzyYyzjdzyzdjzyYyzjdz#',
    '#ljl##zyYyjdydjyYyz##ldl#',
    '#dj#uvvvzyyyYyyzzvvvu#jd#',
    '#jz#vPPppvlzYzlvppPPv#zj#',
    '#dzj#uvVPplzYzlpPVvu#jzd#',
    '.#lzjj##u#jzyzj#u##jjzl#.',
    '.#dzjlJJjddjJjddjJJljzd#.',
    '..#zyjddl#dzyzd#lddjyz#..',
    '..#lzjYl##zzzzz##lYjzl#..',
    '...#zyWlz#W#W#W#zlWyz#...',
    '....#zyW#uvuvuvu#Wyz#....',
    '.....#dzjyYyyyYyjzd#.....',
    '......###dzyyyzd###......',
    '.........#######.........'),
    cel(...helm,
    '.#zyzddjddddyzzVpVzydzz#.',
    '#zjjdjJjlyYyzjjyYyyzjdyz#',
    '#jdjldjjldzyYYyzyzyyyYyz#',
    '#dydllddjdl##zyYyyzdyzdl#',
    '#zyzjldjdl#uvvvzyYyzyzv#.',
    '#ldzjlldjl#vPPppvvlyzyP#.',
    '.#jyzjlddyj#uvVPpplzyzp#.',
    '.#dzyjJjzzyjj##uu#jdyzd#.',
    '..#lzyjjldzldjJJjddjJjdz#',
    '..#ddzyjddzyzjlddl#dzyzz#',
    '...#lldzyjljzyjYdl##zzz#.',
    '....#ddjzyjdjzjWlz#W#W#..',
    '.....#lldjzyjdzyW#uvu#...',
    '......#dddjzyjdzyyyy#....',
    '.......###ldjzzyyyz#.....',
    '..........#########......'),
    cel(...helm,
    '.#zyzddjjdzyyyzdjjddzyz#.',
    '#zzjdyYyyyyyYyyyyyYydjzz#',
    '#jdddzzyyzzzyzzzyyzzdddj#',
    '#djddllzyddjJjddyzllddjd#',
    '#ldjjdjzydjJjJjdyzjdjjdl#',
    '#jjdJjzzydjJJJjdyzzjJjdj#',
    '#ddjjdzzyyjjJjjyyzzdjjdd#',
    '.#jjdllzzyyjjjyyzzlldjj#.',
    '.#djjdd#zzzyyyzzz#ddjjd#.',
    '..#dddjjdd##z##ddjjddd#..',
    '..#zydjJjjdd#ddjjJjdyz#..',
    '...#zyddjjjdddjjjddyz#...',
    '....#zzzyyjjdjjyyzzz#....',
    '.....#ddzzzyyyzzzdd#.....',
    '......###djzyzjd###......',
    '.........#######.........')
  ]
  const horn=cel(
    '.##........',
    '.#Y#.......',
    '#WY#.......',
    '#WYy#......',
    '#WYY#......',
    '#yWYY#.....',
    '.#yWYY##...',
    '.#yyWYYy##.',
    '..#zyWWYYy#',
    '...#zyyyyZ#',
    '....#zzZZ#.',
    '.....####..')
  const plate=cel(
    '...#####...',
    '..#zYYYy##.',
    '.#yYyjJjyd#',
    '#yYjJJjjjz#',
    '#zyjjdddjl#',
    '#ddzzzyyz#.',
    '#jjjdddzz#.',
    '.#zzzyyz#..',
    '..######...')
  const cuirass=cel(
    '..###############..',
    '.#zjJJjyjjjyjJJjz#.',
    '#zjdjjdzyyyzdjjdjz#',
    '#zddllldzyzdlllddz#',
    '.#zzjjdyYJYydjjzz#.',
    '.#ddzzyYjJjYyzzdd#.',
    '.#jjdzzzyyyzzzdjj#.',
    '..#ooouuypyuuooo#..',
    '.#zzzzzzYpYzzzzzz#.',
    '.#jJddjyzYzyjddJj#.',
    '#zjjdlj#zyz#jldjjz#',
    '#zlldjz#zyz#zjdllz#',
    '#zyyyz#.#v#.#zyyyz#',
    '.#####..###..#####.')
  const gauntlet=cel('.######.','#zyyjjz#','#djJjdz#','#zyyyzz#','#vPPpvu#','#Vpvuuu#','.######.')
  const greave=cel('.######..','#zjjJjd#.', '#ddjjdl#.','#zyyyzz#.','#jdldld#.', '#djjjjjd#','#zyyyyzz#','.#######.')
  const fire=cel(
    '.....V.....',
    '....vV.....',
    '...vVp..v..',
    '..vVVp.vV..',
    '.vVppVvVVv.',
    '.vVpPpVppVv',
    'vVppPPpppVv',
    'vVppPPPpVvu',
    '.uVppppVvu.',
    '..uvVVvuu..',
    '...uuuuu...')
  // The front and rear plates are bilaterally symmetric, with one central spine.
  const twin=(...rows)=>cel(...rows.map(row=>row+[...row].reverse().slice(1).join('')))
  const frost=twin(
    '..........###','........##WwP','......##WWwpW','.....#WwwmVWW',
    '....#WWwmpWrW','...#WWwkpWVvV','..#WwwkVWWV#p','..#WwkVWwmp#W',
    '.#WwpWWwmVwWp','.#wwmWwmVVWpw','.#kmmkkpWWrmW','.##kkWwwmVwWW',
    '..#u##kmwmVwW','..#mvvu##mkWW','..#w#pPPV##mW','.#Wwk#uvV#mWW',
    '.#wkWwm##mWWw','#mk#mmmmmWWwP','##.#wmpVWWmpW','....#mVWWmmWW',
    '.....#kWwwk##','......#mww#ao','.......##mmkk','.........##VV','...........##')
  const foxProfile=cel(
    '........#######........','......##WwwwpWW##......','.....#WWwwmpWWpWW#.....',
    '....#WWwwmpWWpWWwm#....','...#WWwwmVWWpWWwmmk#...','..#WwwwmpWWpWWwmmVWm#..',
    '..#WwwmpWWpWWwmVpWWw#..','.#WwwmVWwpWwmVVWWwpWm#.','.#wwmVWWmwwmVWWwmVrWm#.',
    '#WwmVmwwmwmVWWmmVWwmW#.','#wmmkkkmmVmWwmmVWWwmW#.',
    '#mmkWwmkmmkkWWwwmmVWw#.','#mkWwwmkk###kmWWWmVWw#.','#kWwwmkV#uvv##kmwwmWw#.',
    '#WwwmmVmW#pPPVv##mwWw#.','#wwmVVwmmk#uVVVv#kmmWw#','#wmVWWwmwmmk####mWWwmW#',
    '#k#WwmmkmmmmmmpWWWWwwm##.','##kWmmkVVVmpWWWWwwmk##oo#',
    '..#kmkWwwVpWWwwmmmkW#o###','...##kWwmWWwmkk#mmmkkk#..',
    '.....#wmwmmkk##.##kk##...','......##mmk##....###.....','........###..............')
  const ears=cel(
    '##........','#W#.......','#WW#......','#Wpw#.....','#WVPw#....',
    '.#wVPW#...','.#wuvpW#..','.#wuVvpW#.','..#muVVW#.',
    '..#wmuvpW#','...#wmupw#','...#Wmmwk#','....#Wwk#.','.....#k#..')
  const iron=twin(
    '......##..###','.....#yZ##zyY','.....#yzZzyYY','..##.#szYyzrs',
    '.#YY##aoZyrpY','.#yz#cab#ZyYY','.#s#cbabaoZyY','#zZ#bbcaaoZyr',
    '#Z#zbbaozzyYy','#zzyYYyyYyzZZ','#yYZzyYyyZ#ao','#Z#o##Zyz#cab',
    '#z#vvv##Zy#ba','#Z#pPPpv#y#aZ','#s#vrvYY#z#yz','#Zb###vvo#zyY',
    '#zcabZ###zyZo','.#ZbozyyZZ###','.#yzZ#ovYpYpY','..#yo#v#P#P#P',
    '..#Zb#s#Y#Y#Y','...#a#t#v#v#v','...#zy######Z','....##zzzyyyY','......#######')
  const foundryProfile=cel(
    '.....##....####..........','....#yZ####yyzy##........','....#yzZzYYyzzyYy##......',
    '...##y#ozzZYYyzzysr#.....','..#zyz#bba#ZzYyzyrYy#....','..#yz#bccba#ZzYYzyYyz#...',
    '.#zy#bccbbaa#ZzYyzyYz#...','.#y#bbbbaaazzzyYYyzZz#...','#zy#bbaozzyYYyzZZzyYYy#..',
    '#ZzzyYYYyyzzZZoaa#zyYYz#.','#yYyzzZZoo##ZZzyyyYyyyyy#','#Zooaa#bbba#o##ZzzzyyyzZ#',
    '#z#ba#cyyyab#vv##ZyYyzZ#.','#Z#ba#byZyab#pppvv##Zz#..','#z#ba#byyyab#vYPPPPv#Z#..',
    '#Z#baa#bbaa#oo#vvv##zyZ#.','#z#baao####bbb####zyzyZ#.','.#Z#baaaooabazzyyyz####Z#',
    '.#zy#####baazZ#vYpYpYpvZ#','..#zzzzzy#baZ#v#Y#Y#Y#vZ#','...#####Z#baZ#s#v#v#v#Z#.',
    '........#Z#bz########Z#..','.........#Zzyzzzyyyyz#...','..........###zzzyyy##....','.............######......')
  const stack=cel('..####...','.#Yyyz#..','..#rbz#..','..#oab#..','..#bca#..',
    '.#yYyyz#.','.#ozszZ#.','.#bcaao#.','#yYyyyzZ#','#ZzaaazZ#','.######..')
  const foxGuard=cel('........#','.......#W','......#Ww','.....#Wwm','..###WWmV',
    '.#PpWWmV#','#pVVmpV#.','#uVpv#...','.###.....')
  const forgeGuard=cel('..##..##..','.#YY##YY#.','.#zyZZyz#.','#yYYyyYYy#',
    '#zabccbaz#','#Z#rYYr#Z#','#zyzzzzzy#','.########.')
  const eye=cel('..#..','.#y#.','#yPy#','#zVz#','.#p#.','..#..')
  // Bamboo hermit, scarab king and the veiled seer.
  const bambooHat=twin(
    '............##','..........##Yy','........##JjyY','......##yjddzy',
    '....##yjJddjzy','..##yjjdjjddzy','.#yJJjddjjddzy','#YyyyyyyyyyyyY',
    '#zdddddddllddl','.#############')
  const reed=twin(
    '....#########','...#dlloldjJj','..#Jdl##lljJj','..#dl#VpV#dJj',
    '..#jl#uVpplJj','..#ljd###llJj','..#dlJjjdjJJj','..#ldddjlljJj',
    '...#Jjld#ljJj','...#kJjdl#dJj','....#kJjd#ljj','....#mkJjdl#j',
    '.....#mkJjl#j','......##kJjdj','........##kJJ','..........###')
  const plumage=cel('........#','......#J#','....##Jj#','..##Jjj#.','.#Jjjd#..','#Jjd##...','#d##.....','##.......')
  const pharaoh=twin(
    '.........####','.......##YypV','.....##yYyvPV','....#Yyyzyyyp',
    '...#YyZZzzYYY','..#YyvVVVVvzy','..#yzyyyyYyyY','.#YyvVVVVVvyz',
    '.#zyYyyyyyyyY','#Yy##ooooozzy','#yyv#YyZZzYyz','#uVV#zzyYYyyY',
    '#Yyy#o###zyyY','#vVV#uVPp##yY','#yyy#zo#uVvyY','#vVV#yyo##zzY',
    '#yyy#YyzzzyyY','#vVV#zyYzZZzy','#yyy##zzzyYYY','#vVV#.#zyyzyy',
    '#yyy#..##zzYY','####....##zyY','.........#vVV','.........#yYY','..........###')
  const diadem=cel('..##..','.#Yy#.','#YypV#','#yyyv#','.#Yy#.','.#zy#.','.#Yy#.','..##..')
  const veil=twin(
    '..........###','........##Jjd','......##Jjddl','....##Jjdlllo',
    '...#Jjdloloou','..#JjjdlooouV','..#jdllooouVP','.#JdlloooouVv',
    '.#jdllooouVpo','.#jdoooouVpPo','#JdooooouvVpo','#jdooooouuvVv',
    '#dooouvooouvP','#doouVpVvoouV','#lo#uvPPpVoou','#oo#ouvvVpooo',
    '#lo##oouuvvuo','#do#.#loooouu','#jo#.#jlooooV','#dj#.#jdloooV',
    '#dj#..#jloouv','.#j#..#djloov','.#d#...#jdoou','..##....#jloV','.........##oV')
  const crescent=cel('..##.....','.#J#.....','#Jj#.....','#Jj#.....','#Jjd#....','#Jjjd##..','.#Jjjjd##','..#Jjjjj#','...##Jjd#','.....###.')
  const valkyrie=twin(
    '.........####','.......##jJJJ','.....##jJPjjp','....#jJjjjjpV',
    '...#jJjpdVjVP','..#JjjjddpyYy','..#jjjdyYyVyY','.#yjjyYyjdyVy',
    '.#JyjYjjdjpVj','.#jjyjjdjJdjd','#jJJjdjjdJjdd','#jjdjdjmdjFfd',
    '#jdjddkkdFFfk','#ddjkf##kFFFf','#djmfF#V#FFFF','#jdjFF#V#FFfF',
    '#jjdkfFFFrrFF','#djd#kFFFFFFF','#djdl#fFFFFFr','#jddll#ffFFFF',
    '#jdlldd##ffFF','#ddlddl#s##ff','#dldd#.#rss##','.#dl#..##rrss')
  const petal=cel('..PP...','PPjJP..','pjJjjPp','.PjYjJP','pJjJPj.','pjpjPP.','...p...')
  const monk=twin(
    '........#####','......##JjjjJ','.....#JjjjJJJ','....#JjjYjjjj',
    '...#JjyjjjjYj','..#Jjjjjjjjjj','..#YyyyyyyyyY','.##zzlllyYyyy',
    '.#JJjjjjddjyY','.##yyyyyyyzzY','#jdoooooozzyY','#jdJJjjdoojyy',
    '#ydodddJJjodz','#yzoooooodjdo','#zdoyYYyzojJj','#yjdoooodJJJJ',
    '#zldddjJjjjdj','.#Yljjjddldyj','.#zdjdlllyYyY','..##dlJJJdlll',
    '....#dldddJJJ','.....#jddlddl','......##Jjjjj','........#####')
  const bead=cel('.###.','#YyZ#','#yzZ#','#zZZ#','.###.')
  const eclipse=twin(
    '.........####','.......##JJjj','......#JJJJJJ','.....#JJJJJjj',
    '....#JJJJJJJj','...#JJJjJJjJo','...#JJjjJjoov','..#JJjoJjooVP',
    '..#JjooJjoovV','.#Jjooojoouov','.#Jjoovoouuoo','.#jooovVooouo',
    '#JjooovPVVooo','#JjoouuvpPVvo','#JooJjooouvVo','#joJJjojoouoo',
    '#jJjJjoojoooo','#jJojJojooooo','#j#ojoJjooovo','#j#ojJjooovVv',
    '##.#jJjJooovo','...#jJj#Jjooo','...#jJ#.#JjoJ','...#j#...####')
  const paper=twin('..##..#','.#Ww##y','#WwwmYy','#mwsWmy','#mwwsWY',
    '#m#kmwm','#k#r##y','.#kvP#y','.#m#vkm','..#mrwW','...#kk#','....##.')
  const cap=twin('.......##','......#yY','.....#oZZ','....#vVVp','...#vVppP',
    '..#uvVVpy','.#yyzzzyY','#yYyyyyyy','#########')
  const lamp=twin('..#####','.#ZyYyz','#rvypVY','#vpypVp','#pPyPVp',
    '#vpyPVp','#rvyVpv','.#ZyYyz','..#####','.....#y','.....#s')
  const sickle=cel('...##.','..#Wm#','.#Wm#.','#Wm#..','#wm#..','#yYy#.','.#Z#..','.#z#..')
  const spearHelm=twin(
    '.....##','....#yY','...#kcW','..#bcky','.#abbcy','#kyyyyy','#######',
    '.#k#oo#','.#k#YYz','.#b#aby','#abybcy','#bc#abb','###.###')
  function lancer(g,a,t,dot,stamp,wind){
    const lunging=a.lunge>0
    const dx=Math.abs(Math.cos(a.angle)),dy=Math.sin(a.angle)
    const shift=lunging?7:-Math.round(4*wind)
    function spear(){
      function mark(r,q,size,key){
        const offset=q+Math.max(0,-dy)*8
        dot((r+shift)*dx-offset*dy,-9+(r+shift)*dy+offset*dx,size,size,key)
      }
      // Brass ferrule, ash shaft and split steel point.
      for(let j=-9;j<=21;j++)mark(j,-1,3,'#')
      for(let j=-9;j<=17;j++)mark(j,0,1,j%8?'z':'y')
      for(let j=15;j<=23;j++){
        const w=j<19?2:j<21?1:0
        for(let v=-w-1;v<=w+1;v++)mark(j,v,2,'#')
      }
      for(let j=15;j<=23;j++){
        const w=j<19?2:j<21?1:0
        for(let v=-w;v<=w;v++)mark(j,v,1,v===0?'W':v>0?'k':'m')
      }
      for(let j=0;j<7;j++)mark(14-j,1+j*.5+Math.sin(t*10-j*.75),2,j<3?'r':'s')
      mark(14,-1,2,'Y')
      for(const i of [-4,5]){mark(i,-1,4,'#');mark(i,-1,3,'b');mark(i,-1,2,'y')}
      if(wind>.58||lunging){
        for(let j=-3;j<=3;j++)mark(23,j,1,'Y')
        mark(23,0,2,'W')
      }
    }
    if(dy<-.4)spear()
    g.save()
    g.translate(lunging?3:0,lunging?1:0)
    for(let j=0;j<8;j++){
      dot(-6-j,-10+j*.8+Math.sin(t*7-j*.5),2,3,'j')
      dot(-j,-23-Math.sin(j*.45)*2+Math.sin(t*7-j*.5),2,3,j<4?'r':'s')
    }
    for(let j=0;j<5;j++){
      dot(-6,-5-j*2,13,2,'#');dot(-5,-5-j*2,11,1,j===1?'y':'j')
      dot(-2,-5-j*2,5,1,'k')
    }
    for(const d of [-1,1]){
      dot(6*d-3,-13,6,6,'#');dot(6*d-2,-12,4,4,'d');dot(6*d-2,-12,4,1,'Y')
    }
    stamp(spearHelm,-6,-23)
    g.restore()
    if(dy>=-.4)spear()
  }
  function painter(g,a){
    const flash=a.reaction?Math.max(0,2*a.hit-1):a.hit||0
    const pal=palettes[a.stage||0][Math.max(0,Math.min(5,Math.round(5*flash)))]
    const silk=palettes[0][Math.max(0,Math.min(5,Math.round(5*flash)))]
    function dot(x,y,w,h,k){
      g.fillStyle=k==='veil'?silk.s:k==='fold'?silk.t:pal[k]
      g.fillRect(Math.round(x),Math.round(y),w,h)
    }
    function stamp(shape,x,y,mirror=1){
      const left=Math.round(x),top=Math.round(y)
      for(const [i,j,n,k] of shape)dot(left+(mirror===1?i:-i-n),top+j,n,1,k)
    }
    return {dot,stamp}
  }
  window.drawMinion=function drawMinion(g,a,t){
    const {dot,stamp}=painter(g,a),elite=a.elite,wind=a.wind||0
    const stride=a.moving?Math.sin((a.walk||0)*.31):0
    const bob=elite?Math.round(Math.sin(t*4)):Math.round(-Math.abs(stride))
    g.save()
    g.translate(Math.round(a.x),Math.round(a.y));g.scale(Math.cos(a.angle)<0?-1:1,1)
    for(const d of [-1,1]){
      const x=d*(3+Math.round(stride)),y=-3-Math.round(Math.max(0,stride*d*2))
      dot(x-2,y,5,3,'#');dot(x-1,y+1,3,1,'z')
    }
    g.translate(-Math.round(2*wind),bob+Math.round(wind))
    for(let i=0;i<9;i++){
      const w=(elite?8:6)-Math.floor(i*.35)
      dot(-w,-4-i,w*2,1,'#')
      dot(1-w,-4-i,w*2-2,1,i===2?'y':elite?'u':'t')
      dot(0,-4-i,2,1,i===2?'Y':elite?'V':'r')
      if(i!==2)for(const d of [-1,1])dot(d*(w-2),-4-i,1,1,i<2?'z':elite?'v':'s')
    }
    if(a.lancer&&!elite)lancer(g,a,t,dot,stamp,wind)
    else if(elite){
      for(const d of [-1,1]){
        const x=d*7-2
        dot(x,-12,5,7,'#');dot(x+1,-11,3,5,'v');dot(x+1,-7,3,1,'y')
      }
      stamp(lamp,-6,-20)
      if(a.captain){
        // Keep the lantern core and charge motes in the court's own colors.
        const gold=painter(g,{stage:0,hit:a.hit})
        const kit=drawMinion.kit??= [
          twin('#........#','#Y#.....#Y','#Yy#...#Yy','#yYy###yYr',
               '.#yYYyyyrY','..#zZrsryY','..#yYyyYzy','.#zys#zyYr',
               '.#zZ#YY#zy','..#yz#Wr#y','...#sZ##zY','...#zW#rs#',
               '....#WsyYY','.....##zz#'),
          twin('...#......','..#Y####..','.#yYyrrz##','#Yyysst#zY',
               '#zrssty#sy','.#YYYys#rY','.#sZzz#szy','..#yyYyyYy',
               '..#Zsry#Yr','..#yysZ#sy','..####.###')
        ]
        gold.stamp(kit[0],-9,-34)
        gold.stamp(kit[1],-9,-14)
      }else stamp(cap,-8,-27)
      for(const d of [-1,1]){
        const x=d*(a.captain?12:10),y=-14-Math.round(5*wind+1.5*Math.sin(t*6+d))
        dot(x-2,y-1,5,5,'#');dot(x-1,y,3,3,'V');dot(x,y,1,2,'P')
        if(wind>.3){dot(x-3,y+1,7,1,'y');dot(x,y-3,1,8,'Y')}
      }
    }else{
      dot(-8,-11,5,5,'#');dot(-7,-9,3,2,'s')
      dot(4,-11,4,5,'#');dot(4,-9,3,2,'s')
      stamp(paper,-6,-21)
      stamp(sickle,5,-13-Math.round(wind*5+stride))
      dot(-7,-10,3,3,'z');dot(-7,-10,2,1,'Y')
    }
    g.restore()
  }
  // Phase-two regalia shares the sprite palette, including hit flashes.
  const rageHorn=cel('.......Y','......YR','.....YRs','....YRr#','..YYRrs#','.YRrrs#.', 'YRrrs#..','rrss#...','ts##....')
  const iceShard=twin('..W','.WJ','.WJ','WJp','WJV','.JV','..V')
  const sunCrown=twin('.......Y','..Y...YY','..yY..Yy','..zyYYyz','Y..yyzvV','yY.zyvVW','zyYYyzvV','.zzzyYyz','...zzzyy')
  const mothWing=cel('....#PPP#','..#PpppV#','.#ppVvv#.', '#pVvvV#..','VvPPv#...','vvPV#....','vvv#.....','uvVP#....','uvvVP#...','.#uvV#...','...#vP#..')
  const bellRim=twin('....YYY','..YYyyy','.Yyzzzz','Yyz....','yz.....')
  function regalia(stage,t,top,dot,stamp){
    const beat=Math.sin(t*6),shine=beat>.4
    if(stage===4)stamp(sunCrown,-7,top-9)
    if(stage===7){
      stamp(bellRim,-6,top-5)
      for(let j=-2;j<=2;j++){
        const a=j*.59+beat*.06
        stamp(bead,Math.sin(a)*16-2,top+6-Math.cos(a)*15)
      }
    }
    for(const d of [-1,1]){
      const flutter=Math.sin(t*5+d)
      if(stage===0){
        stamp(rageHorn,d*7,top-10,d)
        dot(13*d,top-10+flutter,1,2,shine?'Y':'r')
      }else if(stage===1){
        for(let i=0;i<3;i++)stamp(iceShard,d*(13+i*2)-2,top+6+i*5+flutter)
      }else if(stage===2){
        for(let j=0;j<8;j++){
          const x=d*(12+j*.8),y=top+16-j*.55
          dot(x-1,y,3,7-j*.45,'z')
          dot(x,y,1,6-j*.4,shine?'Y':'V')
          dot(x,y-1,1,2,'P')
        }
        dot(16*d,top+7+flutter*2,2,2,'V')
      }else if(stage===3){
        for(let j=0;j<19;j++){
          const x=d*(10+j*.55+flutter*j*.12),y=top+4+j
          dot(x-1,y,3,1,'d');dot(x,y,1,1,j%6?'V':'Y')
          if(j%6===3)stamp(plumage,x,y-4,d)
        }
      }else if(stage===4){
        dot(d*11,top-3+flutter,1,5,'Y')
        dot(d*11-2,top-1+flutter,5,1,'Y')
      }else if(stage===5){
        stamp(mothWing,11*d,top+4+beat*2,d)
        stamp(eye,15*d-2,top+7+beat*2)
      }else if(stage===6){
        for(let j=0;j<22;j++){
          const x=d*(14+Math.sin(j*.24-t*5+d)*(1+j*.2)),y=top+5+j
          dot(x-1,y,3,1,'v');dot(x,y,1,1,j%8?'p':'W')
          if(j===20)stamp(petal,x-3,y-2)
        }
        stamp(petal,d*5-3,top-5+flutter)
      }else if(stage===7){
        dot(d*15-1,top+7,3,10,'z')
        dot(d*15,top+7,1,9,'Y')
        stamp(bead,d*15-2,top+15+flutter)
      }else if(stage===8){
        for(let j=0;j<10;j++){
          const x=d*(4+j*.55),y=top-j+1
          dot(x-1,y,3,1,'v');dot(x,y,1,1,j>6?'W':'V')
        }
      }
    }
  }
  // Phase, forward weight, crouch, stance width, blade turn, trailing cloth.
  // The two light cuts meet on opposite sides. Contact starts at 14%.
  const cuts=[
    [[0,0,0,0,.38,0],[.12,-2,2,1,-1.43,3],[.29,4,1,3,-.34,8],[.48,5,2,4,.98,12],[.69,3,3,3,1.39,9],[1,0,0,0,.38,0]],
    [[0,0,0,0,.38,0],[.12,-2,3,2,1.44,4],[.28,4,1,4,.46,9],[.49,5,-2,3,-.99,14],[.68,3,-1,2,-1.4,10],[1,0,0,0,.38,0]],
    [[0,0,0,0,.38,0],[.14,-3,3,3,-1.96,6],[.32,5,0,4,-.42,13],[.54,4,-2,3,1.97,17],[.72,2,3,5,4.32,14],[1,0,0,0,6.66,0]]
  ]
  window.cutPose=function(a,style){
    if(a.kind!=='hero'||!a.swing||a.great)return null
    const keys=cuts[a.combo-1]||cuts[0],p=Math.min(1,a.swing)
    let j=1
    while(j<keys.length-1&&p>keys[j][0])j++
    const left=keys[j-1],right=keys[j],u=(p-left[0])/(right[0]-left[0])
    const at=i=>left[i]+(right[i]-left[i])*u
    const facing=Math.cos(a.angle)<-.01?-1:1
    const lean=Math.round(at(1)*Math.abs(Math.cos(a.angle))),bob=Math.round(at(2))
    // Keep the same contact window and return pose for every grip.
    const phase=Math.min(1,Math.max(0,(p-.12)/.60))
    const drive=Math.sin(Math.PI*phase),sign=a.combo===2?-1:1
    let turn=at(4)
    if(style==='pole'&&a.combo!==3)turn*=1-.72*drive
    if(style==='blunt')turn-=sign*.36*Math.sin(phase*2*Math.PI)
    if(style==='gun'&&a.combo!==3)turn+=sign*.24*drive
    const d=a.angle+turn*facing
    const x=a.x+lean*facing,y=a.y-10+bob
    const travel=a.combo===2?1.44-turn:turn+(a.combo===3?1.96:1.43)
    return {lean,bob,x,y,d,stance:Math.round(at(3)),cloth:Math.round(at(5)),
      handX:Math.round(8*Math.cos(d)*facing),handY:Math.round(8*Math.sin(d))-10,
      sign:(a.combo===2?-1:1)*facing,span:p<.14?0:Math.max(0,Math.min(travel,a.combo===3?3.9:2.35))}
  }
  // Case-specific silhouettes. Use the same indexed ink as the body for hit flashes.
  function hauntFace(id,top,t,dot,stamp,view){
    const drift=Math.round(Math.sin(t*3)*2)
    const p=(x,y,w,h,c)=>dot(x,top+y,w,h,c)
    function eyes(y){
      for(const d of [-1,1]){
        const x=d*5+(view===1?2:0)
        p(x-2,y-1,5,4,'#');p(x-1,y,3,1,'r');p(x,y,1,2,'Y')
      }
    }
    function teeth(y,w){
      p(-w+2,y-1,w*2-4,9,'Z');p(-w,y,w*2,7,'#')
      for(let x=-w+1;x<w;x+=3){
        const h=2+(x+w)%4
        p(x,y,2,h-1,'m');p(x,y+h-1,1,1,'W');p(x+1,y+6,2,1,'F')
      }
    }
    function hood(c){
      p(-10,2,21,15,'#');p(-7,0,15,19,'#')
      p(-9,3,19,12,c);p(-7,1,15,15,c);p(-5,16,11,2,c)
    }
    switch(id){
    case 0: // shaved crown, sutra scars, knocker
      stamp(monk,-12,top)
      for(const x of [-4,0,4])for(const y of [3,6])p(x,y,2,2,'Z')
      for(let j=0;j<=10;j++)stamp(bead,Math.cos(j*.314)*13-2,top+16+Math.sin(j*.314)*8)
      for(let i=0;i<24;i++)p(Math.cos(i*.262)*4,16+Math.sin(i*.262)*4,2,2,i<12?'z':'Y')
      break
    case 1: // river reed hat, drowned hair
      hood('l')
      for(const d of [-1,1])for(let j=0;j<20;j++){
        const x=d*(9+Math.round(Math.sin(t*3+j*.25)*2))
        p(x-2,7+j,5,1,'#');p(x,7+j,2,1,j%6?'d':'J')
      }
      eyes(10)
      for(let i=0;i<10;i++){
        const w=2+i*2
        p(-w,-3+i,w*2,2,'#');p(1-w,-3+i,w*2-2,1,i%3?'d':'j')
      }
      p(-19,7,39,1,'J');p(-16,8,33,1,'l')
      break
    case 2: // folded funeral paper with rouged cheeks
      hood('F');p(-8,2,15,9,'W');eyes(8)
      for(const d of [-1,1]){
        p(d*8-1,11,3,3,'s')
        for(let i=0;i<7;i++)p(d*(7+i),2-i,2,8,'m')
      }
      p(-4,14,9,1,'Z');p(-2,15,5,1,'s');p(0,1,1,6,'z')
      break
    case 4: // coin strings on a merchant cap
      hood('l');eyes(10)
      p(-11,0,23,7,'#');p(-8,-4,17,7,'a');p(-13,4,27,1,'Y')
      for(const x of [-12,0,12])for(let y=0;y<(x?4:1);y++){
        const X=x+(y>1?drift:0),Y=y*6
        p(X-3,Y,7,5,'z');p(X-2,Y-1,5,6,'y');p(X-1,Y+1,3,2,'#')
      }
      break
    case 7:
      for(let j=0;j<19;j++){
        const w=5+Math.round(Math.sqrt(j)*1.6)+(j>15?3:0)
        p(-w-1,j,2*w+3,2,'#');p(-w,j,2*w+1,1,[3,8,16,18].includes(j)?'y':'d')
        p(3-w,j,2,1,'j')
      }
      p(-3,-4,7,5,'y');p(-1,-3,3,3,'#');eyes(12)
      p(-2,19,5,4,'z');p(-1,20,3,1,'Y')
      break
    case 9:
      hood('b')
      for(let i=-3;i<=3;i++){
        const h=10-Math.abs(i)*2+(i%2)*3
        p(i*4-2,5-h,5,h,'a');p(i*4-2,5-h,4,2,'m')
      }
      for(let i=-5;i<=5;i++){
        const w=10-Math.round(i*i*.34)
        p(-w-1,11+i,w*2+3,1,'#')
        if(w>2)p(1-w,11+i,2*w-1,1,Math.abs(i)>2?'k':'F')
      }
      p(-3+drift,8,7,7,'t');p(drift-2,7,5,9,'s');p(drift,8,2,7,'#');p(drift-2,9,2,2,'W')
      break
    case 12:case 18:{
      const wolf=id===18
      hood(wolf?'a':'Z')
      for(const d of [-1,1])for(let i=0;i<10;i++){
        const x=d*(8+i*.5)
        p(x-4+i*.4,4-i,9-Math.floor(i*.8),2,'#')
        p(x,4-i,2,2,wolf?'m':'r')
      }
      eyes(7)
      const x=view===1?6:0
      p(x-5,10,12,wolf?6:11,wolf?'k':'z');p(x-2,12,6,3,'#')
      if(wolf)teeth(15,9)
      else for(let j=0;j<18;j++)p(-10+Math.sin(j*.4+t*5)*2,6+j,3,1,'r')
      break
    }
    case 13:case 17:
      hood(id===13?'d':'u')
      if(id===13)for(let i=-2;i<=2;i++){p(i*5-2,-4,4,9,'l');p(i*5-2,-4,4,2,'Y')}
      eyes(5);teeth(10,13)
      p(-10,17,20,2,'z')
      break
    case 15: // impersonates the protagonist
      pilgrimHead(dot,stamp,view,top+2,t,0)
      for(let i=0;i<6;i++)p(-10+Math.sin(t*4+i)*3,12+i*2,18-i*2,1,'m')
      break
    default:return false
    }
    return true
  }
  function pilgrimHead(dot,stamp,view,top,t,step){
      stamp(knot,view===1?-11:-5,top-3+Math.round(step))
      stamp(faces[view],-9,top)
      // A bronze hairpin with a jade cabochon, red cord and paper ward.
      const pin=view===1?-5:0
      if(view===2)dot(-1,top+2,3,4,'z')
      const side=view===1?-1:1
      dot(pin-5,top,11,2,'#')
      dot(pin-4,top,10,1,'y')
      dot(pin-4,top,4,1,'Y')
      dot(pin-2,top-2,5,4,'Z')
      dot(pin-1,top-3,3,6,'z')
      dot(pin-2,top-1,5,2,'y')
      dot(pin-1,top-2,3,3,'j')
      dot(pin-1,top-2,2,1,'J');dot(pin,top-2,1,1,'W')
      const ear=side*8
      if(view===1){
        dot(5,top+11,2,1,'t');dot(5,top+12,1,1,'r')
        dot(2,top+14,2,1,'R')
        dot(-7,top+6,1,4,'k');dot(-6,top+5,1,3,'w')
      }
      const drift=Math.round(Math.sin(t*5+step)*1.1)
      dot(ear-1,top+7,3,3,'Z');dot(ear,top+7,1,2,'Y')
      dot(ear,top+10,1,3,'s')
      dot(ear+drift-1,top+12,3,4,'Z')
      dot(ear+drift,top+12,1,3,'Y')
      dot(ear+drift,top+13,1,1,'r')

  }
  window.drawPilgrimPortrait=function(g,t){
    const {dot,stamp}=painter(g,{stage:0})
    pilgrimHead(dot,stamp,1,0,t,0)
    stamp(neck,-7,15)
  }
  window.drawFighter=function drawFighter(g,a,t,pose=window.cutPose(a)){
    if(a.kind==='boss'&&a.formArt)return window.bossAspects.draw(g,a,t)
    body(g,a,t,pose)
  }
  function body(g,a,t,pose){
    if(a.kind==='boss'&&a.design)return window.paintSpirit(g,a,t)
    const big=a.kind==='boss',angle=a.angle||0,c=Math.cos(angle),s=Math.sin(angle)
    const view=s<-.69?2:s>.69?0:1,dir=c<-.01?-1:1
    const phase=(a.walk||0)*(big?.147:.212),step=a.moving?Math.sin(phase):0
    const cut=Math.sin((a.swing||0)*Math.PI),wind=a.wind||0,dash=a.dash||0
    const {dot,stamp}=painter(g,a),stage=a.stage||0
    const bob=pose?.bob??Math.round((a.moving?-Math.abs(step)*2:Math.sin(t*3.8)>.55?-1:0)+wind*2+dash*3+cut)
    const lean=pose?.lean??Math.round(Math.abs(c)*(dash*5+cut*3-wind*2))
    g.save()
    g.translate(Math.round(a.x),Math.round(a.y));g.scale(dir,1)
    if(big&&stage===8){
      const r=a.rage?22:19
      for(let j=-r;j<=r;j++){
        const w=Math.round(Math.sqrt(r*r-j*j))
        dot(-w,j-24,w*2+1,1,a.rage?'V':'v')
        if(w>4&&Math.abs(j)<r-2)dot(-w+2,j-24,w*2-3,1,'#')
      }
      if(a.rage)for(let i=0;i<18;i++){
        const u=t*2+i*Math.PI/9
        for(let j=21;j<26+i%4;j++)dot(Math.cos(u)*j,Math.sin(u)*j-24,2,2,j%4?'V':'J')
      }
    }
    // Split travelling coat. The two panels trail behind the planted foot.
    function tails(){
      const gust=(pose?.cloth||0)+dash*9+(a.moving?5:0)
      for(const s of [-1,1]){
        const side=view===1?-1:s
        for(let i=0;i<10;i++){
          const u=i/9,flare=(view===1?(s===1?6:11):6)+gust*.53
          const x=Math.round(side*(3+u*flare)+Math.sin(u*3+t*5)*u)
          const y=-11+i-Math.round(u*u*(gust*.38+(s===1?2:0)))
          const w=Math.round(4-2*u)
          dot(x-w,y-1,2*w+1,3,'#')
          dot(x-w+1,y,2*w-1,1,i===8?'y':s===1?'d':'l')
          dot(x+side*(w-1),y,1,1,i%4?'j':'J')
          if(i===9)dot(x,y+1,2,1,'z')
        }
      }
    }
    if(!big)tails()
    // Alternating foot contacts. The supporting foot remains on the sole line.
    for(const d of [-1,1]){
      const x=d*(big?5:3)+(pose?d*pose.stance:Math.round(step*d*(view===1?4:1)))
      const y=Math.round(-Math.max(0,d*step)*(view===1?3:4))
      dot(x-2,y-(big?9:7),5,big?6:5,'o')
      stamp(big?greave:shoe,x-(big?4:3),y-(big?8:6))
    }
    g.translate(lean,bob)
    function ribbon(){
      const side=pose||view===1?-1:1
      const length=(a.moving?21:15)+Math.round(dash*4)+(pose?.cloth||0)
      for(let i=length;i>=0;i--){
        const u=i/length,x=side*(3+i),y=-12+Math.round((a.moving?0:6)*u+Math.sin(i*.39+t*8)*(1+u)-3*cut*u-(pose?.cloth||0)*u*.48)
        const h=i<length-3?4:length-i+1
        dot(x,y-1,1,h+2,'#')
        dot(x,y,1,h,'s')
        dot(x,y,1,1,'r')
        if(i<length-5)dot(x,y+1,1,1,'R')
        if(i>length-7&&i<length-1)dot(x,y+3+Math.round(u*3),1,1,'r')
        if(i===length-4||i===length-6)dot(x,y,1,h,'y')
      }
    }
    function arm(d){
      const front=d===1,hand=(front?1:-1)*step
      if(pose&&front){
        const X=pose.handX,Y=pose.handY
        const elbow=Y<-10?-14:-6
        for(let j=0;j<=10;j++){
          const u=j/10,x=Math.round(2+(X-2)*u),y=Math.round(-11*(1-u)**2+2*elbow*u*(1-u)+Y*u*u)
          dot(x-2,y-2,5,5,'#');dot(x-1,y-1,3,3,j<7?'b':'r')
        }
        stamp(glove,X-2,Y-3)
        return
      }
      const reach=front?cut*4-wind*2:-cut
      const x=Math.round(view===1?(front?4:-4)-hand*3+reach:d*(big?12:8)-reach*d*.5)
      const y=Math.round((big?-9:-6)-(front?4*wind+3*cut:0)-Math.abs(hand)*2)
      const shoulder=view===1?(front?-2:5):d*(big?11:7)
      dot(Math.min(x,shoulder)-2,big?-13:-10,Math.abs(x-shoulder)+4,4,'#')
      dot(Math.min(x,shoulder)-1,big?-12:-9,Math.abs(x-shoulder)+2,2,big?'d':'b')
      stamp(big?gauntlet:glove,x-(big?4:2),y-(big?4:3))
      stamp(big?plate:sleeve,shoulder-(big?5:3)*d,big?-18:-13,d)
      if(big&&!stage){
        dot(shoulder-2,-12,5,3,'t');dot(shoulder-2,-12,5,1,'r')
        dot(shoulder,-12,1,4,'y')
      }
      if(big&&stage)stamp([null,foxGuard,forgeGuard,plumage,plate,crescent,plumage,plate,crescent][stage],shoulder-3*d,-19,d)
    }
    const far=view===1?-1:0
    if(far||view===2)arm(-1)
    if(view===2)arm(1)
    if(big){
      if(stage<6)for(const side of [-1,1]){
        stamp(fire,side*11-5,-24+Math.round(Math.sin(t*11+side)*2))
        stamp(fire,side*5-5,-37+Math.round(Math.sin(t*8+side)*2))
      }
      stamp(cuirass,-9,-18)
    }else{
      if(view!==2)ribbon()
      stamp(coat,-6,-13)
      // Wrapped sash, brass clasp and the small soul lamp worn on the belt.
      dot(-6,-8,13,2,'Z');dot(-5,-8,11,1,'y')
      dot(-2,-9,4,3,'z');dot(-1,-9,2,2,'Y')
      const lampX=(view===1?-7:6)+Math.round(Math.sin(t*6)*step)
      dot(lampX,-9,1,4,'y');dot(lampX-2,-7,5,6,'#')
      dot(lampX-1,-7,3,1,'y');dot(lampX-1,-6,3,3,'j')
      dot(lampX,-6,1,2,'W');dot(lampX-1,-3,3,1,'Y')
      dot(lampX,-2,1,1,'r')
      if(view===2)ribbon()
    }
    if(!far&&view!==2)arm(-1)
    if(view===0)arm(1)
    if(big){
      const top=-36+Math.round(wind)
      const id=a.formArt?.id
      if(!hauntFace(id,top,t,dot,stamp,view)){
      if(stage===1){
        stamp(ears,view===1?6:13,top-6,-1)
        stamp(view===0?frost:view===1?foxProfile:masks[2],-12,top)
        stamp(ears,-13,top-6)
        if(view!==1)stamp(ears,13,top-6,-1)
      }else if(stage===2){
        for(const d of [-1,1]){
          const x=d*(view===1?6:11)-(view===1?5:0)
          stamp(fire,x-5,top-10+Math.round(Math.sin(t*13+d)))
          stamp(stack,x-4,top-4)
        }
        stamp(view===0?iron:view===1?foundryProfile:masks[2],-12,top)
      }else if(stage===3){
        stamp(view===2?masks[2]:reed,-12+(view===1?3:0),view===2?top:top+9)
        stamp(bambooHat,-13,top)
        for(const d of [-1,1]){
          stamp(plumage,-d*3,top-5,d)
          const x=d*12
          dot(x,top+9,1,7,'z');dot(x-1,top+16,3,3,'r');dot(x,top+19,1,2,'Y')
        }
      }else if(stage===4){
        stamp(view===2?masks[2]:pharaoh,-12+(view===1?2:0),top)
        if(view!==2)stamp(diadem,view===1?4:-2,top-4)
        for(const d of [-1,1]){
          const x=d*12
          dot(x-1,top+9,3,12,'y')
          for(let j=11;j<=21;j+=4)dot(x-1,top+j,3,2,'v')
        }
      }else if(stage===5){
        stamp(veil,-12+(view===1?2:0),top)
        for(const d of [-1,1])stamp(crescent,-d*15,top-3,d)
        if(view===2){
          dot(-8,top+5,17,12,'l')
          stamp(eye,-2,top+7)
        }
      }else if(stage===6){
        for(const d of [-1,1]){
          for(let i=0;i<18;i++){
            const x=d*(10+Math.round(2*Math.sin(t*5+i*.22)))
            dot(x-2,top+10+i,5,1,'l');dot(x-1,top+10+i,3,1,i<13?'j':'d')
          }
          stamp(plumage,d*8,top-3,d)
        }
        stamp(valkyrie,-12+(view===1?2:0),top)
        if(view===2){
          for(let j=-8;j<=8;j++){
            const fall=13-Math.abs(j)%3
            dot(j,top+9,1,fall,j%3?'j':'d')
            dot(j,top+10+fall,1,2,'l')
          }
          stamp(petal,-3,top+8)
        }
        for(const d of [-1,1])stamp(petal,d*11-3,top+3)
      }else if(stage===7){
        stamp(view===2?masks[2]:monk,-12+(view===1?2:0),top)
        for(let i=0;i<=8;i++){
          const u=i*Math.PI/8
          stamp(bead,Math.cos(u)*13-2,top+18+Math.sin(u)*9)
        }
      }else if(stage===8){
        stamp(eclipse,-12+(view===1?1:0),top)
        if(a.rage){
          for(const d of [-1,1]){
            stamp(fire,d*12-5,top-4+Math.round(2*Math.sin(t*9+d)))
            stamp(crescent,d*9,top+8,d)
          }
          stamp(eye,view===1?0:-2,top+4)
          dot(-1,top+16,3,5,'V');dot(0,top+15,1,6,'J')
        }
      }else{
        stamp(horn,view===1?15:16,top-3,-1)
        stamp(masks[view],-12,top)
        stamp(horn,view===1?-14:-16,top-3)
        if(view===0)stamp(horn,16,top-3,-1)
        if(view!==2)stamp(eye,view===1?5:-2,top+3)
      }
      }
      if(id===10){
        for(let j=0;j<24;j++){
          const w=7+Math.min(j,6)
          for(let x=-w;x<=w;x++){
            const y=top+j+Math.round(Math.sin(x*.34+t*2))
            if(j>10&&Math.abs(x)<9&&j<15)continue
            dot(x,y,1,1,j===22||j===2?'Y':x%5===0?'fold':'veil')
          }
        }
      }
      if(id===14){
        dot(-9,top+12,19,11,'#');dot(-8,top+13,17,9,'F')
        for(let i=-8;i<=8;i++)dot(i,top+18-Math.round(Math.abs(i)*.6),1,1,'Z')
        dot(-1,top+17,3,3,'s')
      }
      if(id===16)for(const d of [-1,1])for(let j=0;j<3;j++){
        const x=d*(18+j%2*6),y=top+j*10+Math.round(Math.sin(t*4+j)*2)
        dot(x-3,y,7,6,'Z');dot(x-2,y,5,5,'y')
        for(let i=-2;i<=2;i++)dot(x+i*1.5,y-5+Math.abs(i),1,6,'Y')
      }
      if(a.rage)regalia(stage,t,top,dot,stamp)
      if(view===1)arm(1)
    }else{
      const top=-29+Math.round(wind)
      pilgrimHead(dot,stamp,view,top,t,step)
      if(view===1)arm(1)
      stamp(neck,-7,-14)
      if(view===2)stamp(knot,-5,top-1+Math.round(step))
    }
    g.restore()
  }
})()
