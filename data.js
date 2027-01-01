/* Mission Dessin V4 : contenus (dessins, leçons, textes, icônes). Repère des dessins : 1200 x 900. */
'use strict';
const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0Z`;
const E=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 1 ${2*a} 0a${a} ${b} 0 1 1 ${-2*a} 0Z`;
const P=(d,x='')=>`<path d="${d}" ${x}/>`;
const N='fill="#263238" stroke="none"', O='fill="none"';

const COLORS=[
 {c:'#263238',n:'noir'},{c:'#e53935',n:'rouge'},{c:'#fb8c00',n:'orange'},{c:'#fdd835',n:'jaune'},
 {c:'#43a047',n:'vert'},{c:'#1e6fd9',n:'bleu'},{c:'#f48fb1',n:'rose'},{c:'#8d5a3b',n:'marron'},
 {c:'#8e44ad',n:'violet'},{c:'#6ecbf5',n:'bleu clair'},{c:'#f6c9a0',n:'beige'},{c:'#ffffff',n:'blanc'}];

/* ---------- 10 coloriages : formes fermées, contours posés au-dessus de la couleur ---------- */
const COLORINGS=[
{id:'poisson',name:'Le poisson',svg:
 P('M0 760Q200 700 420 755T820 750T1200 745V900H0Z')+
 P('M130 760C90 680 170 640 130 560C110 520 140 480 160 450C180 500 200 530 185 580C170 640 220 690 190 760Z')+
 P('M800 430C900 340 980 270 1060 260C1030 360 1030 480 1060 590C980 570 890 510 800 430Z')+
 P('M480 250C520 150 650 120 740 170C720 210 720 250 730 290Z')+
 P('M540 600C560 680 640 710 700 690C680 650 680 620 690 580Z')+
 P('M240 430C330 260 480 220 580 230C720 245 800 340 850 430C790 530 700 610 560 620C440 625 320 580 240 430Z')+
 P('M455 238C530 350 530 500 450 603L540 621C620 500 620 350 560 229Z')+
 P('M665 255C720 370 720 480 665 590L730 555C775 480 775 370 735 300Z')+
 P(C(365,385,36))+P(C(372,388,16),N)+P('M300 480Q340 515 385 495',O)+
 P(C(230,250,34))+P(C(165,160,24))+P(C(270,110,42))},
{id:'papillon',name:'Le papillon',svg:
 P('M570 420C480 180 250 120 180 230C110 350 260 500 570 490Z')+P('M630 420C720 180 950 120 1020 230C1090 350 940 500 630 490Z')+
 P('M570 490C380 490 260 600 320 720C390 830 560 720 585 570Z')+P('M630 490C820 490 940 600 880 720C810 830 640 720 615 570Z')+
 P(C(330,300,62))+P(C(870,300,62))+P(C(460,395,34))+P(C(740,395,34))+P(C(430,640,48))+P(C(770,640,48))+
 P(E(600,510,42,190))+P('M560 455Q600 475 640 455M558 530Q600 550 642 530M564 605Q600 622 636 605',O)+
 P('M580 270C560 190 520 150 470 140M620 270C640 190 680 150 730 140',O)+P(C(462,138,20))+P(C(738,138,20))+
 P(C(600,315,62))+P(C(578,305,9),N)+P(C(622,305,9),N)+P('M578 333Q600 352 622 333',O)},
{id:'maison',name:'La maison',svg:
 P('M0 740Q300 690 600 725T1200 715V900H0Z')+P(C(150,150,75))+
 P('M150 45V20M45 150H20M76 76L58 58M224 76L242 58M255 150H282M76 224L58 242M224 224L242 242M150 255V282',O)+
 P('M900 200C850 200 840 140 890 130C890 80 960 70 985 105C1020 80 1070 100 1065 140C1110 145 1105 200 1060 200Z')+
 P('M955 760V600H1015V760Z')+P('M985 620C890 640 850 560 895 510C870 440 930 390 985 410C1040 390 1100 440 1075 510C1120 560 1080 640 985 620Z')+
 P('M640 300V190H720V300Z')+P('M320 420H800V780H320Z')+P('M260 430L560 200L860 430Z')+P(C(560,345,42))+
 P('M495 780V620Q495 560 560 560Q625 560 625 620V780Z')+P(C(600,680,9),N)+
 P('M360 500H460V600H360Z')+P('M410 500V600M360 550H460',O)+P('M660 500H760V600H660Z')+P('M710 500V600M660 550H760',O)},
{id:'fleur',name:'La fleur',svg:
 P('M0 800Q600 740 1200 800V900H0Z')+P('M582 440V690H618V440Z')+
 P('M582 640C500 520 380 540 340 600C400 680 510 690 582 660Z')+P('M618 610C700 490 820 510 860 570C800 650 690 660 618 630Z')+
 [0,60,120,180,240,300].map(a=>P(E(600,175,68,95),`transform="rotate(${a} 600 300)"`)).join('')+
 P(C(600,300,72))+P(C(576,288,9),N)+P(C(624,288,9),N)+P('M570 316Q600 348 630 316',O)+
 P('M460 690H740L705 860H495Z')+P('M435 650H765V715H435Z')+
 P('M940 250C900 190 840 200 850 245C855 280 910 285 940 265ZM945 250C985 190 1045 200 1035 245C1030 280 975 285 945 265Z')+P(E(942,262,10,36),N)},
{id:'tortue',name:'La tortue',svg:
 P('M0 745Q600 690 1200 745V900H0Z')+
 P('M300 610C240 610 190 640 170 680C220 690 290 680 330 650Z')+
 P('M370 600L350 760Q410 790 465 760L480 620Z')+P('M690 620L705 760Q760 790 820 760L805 600Z')+
 P('M800 560C860 560 870 480 880 430C890 350 950 310 1010 325C1080 340 1100 420 1060 470C1020 515 970 500 950 540C930 600 880 640 800 640Z')+
 P(C(1010,395,15),N)+P('M1020 450Q1050 455 1068 435',O)+
 P('M280 620C290 400 420 250 585 250C750 250 870 400 880 620Z')+
 P('M500 330H670L720 450L640 560H530L450 450Z')+
 P('M500 330L440 290M670 330L730 290M720 450L845 470M450 450L322 470M530 560L510 620M640 560L660 620',O)+
 P('M250 610H905Q920 650 880 665H280Q235 650 250 610Z')},
{id:'escargot',name:"L'escargot",svg:
 P('M0 770Q600 720 1200 770V900H0Z')+
 P('M190 740C300 720 330 640 420 620H760C850 620 860 560 865 490C870 420 920 390 975 400C1050 415 1070 500 1040 580C1010 690 930 770 800 775H260C210 775 185 765 190 740Z')+
 P('M925 400L900 270M1000 405L1030 275',O)+P(C(897,255,28))+P(C(1034,260,28))+P(C(897,255,10),N)+P(C(1034,260,10),N)+
 P(C(985,490,11),N)+P('M975 545Q1010 565 1038 535',O)+
 P(C(540,450,240))+P(C(555,470,165))+P(C(545,480,95))+P(C(550,475,38))+
 P('M100 760V600M100 660Q40 640 30 580Q90 580 100 640M100 700Q160 680 170 620Q110 620 100 680')},
{id:'coccinelle',name:'La coccinelle',svg:
 P('M60 560C200 250 700 90 1140 180C1160 560 860 860 420 830C240 815 110 720 60 560Z')+P('M60 560C400 560 800 420 1140 180',O)+
 P('M390 380L300 320M370 480H262M395 580L310 650M810 380L900 320M830 480H938M805 580L890 650',O+' stroke-width="18"')+
 P('M560 220Q530 130 460 120M640 220Q670 130 740 120',O)+P(C(450,118,18),N)+P(C(750,118,18),N)+
 P(C(600,285,105))+P(C(560,260,26))+P(C(640,260,26))+P(C(563,263,11),N)+P(C(637,263,11),N)+
 P('M600 300C430 300 370 420 370 500C370 640 470 730 600 730Z')+P('M600 300C770 300 830 420 830 500C830 640 730 730 600 730Z')+
 P(C(480,420,40))+P(C(720,420,40))+P(C(450,545,40))+P(C(750,545,40))+P(C(535,635,34))+P(C(665,635,34))},
{id:'bateau',name:'Le bateau',svg:
 P(C(1010,170,85))+P('M180 230C125 230 115 165 170 155C170 95 250 85 275 125C320 95 375 120 370 165C420 170 415 230 365 230Z')+
 P('M590 130H612V620H590Z')+P('M612 130L740 165L612 205Z')+
 P('M640 230C760 320 830 430 850 570H640Z')+P('M640 400H782L850 570H640Z')+P('M562 280C460 370 390 460 360 570H562Z')+
 P('M280 610H930C900 720 840 780 780 790H430C350 780 300 720 280 610Z')+P('M291 655H916L892 710H312Z')+
 P(C(480,745,22))+P(C(605,745,22))+P(C(730,745,22))+
 P('M0 780Q75 730 150 780T300 780T450 780T600 780T750 780T900 780T1050 780T1200 780V900H0Z')},
{id:'dinosaure',name:'Le dinosaure',svg:
 P('M0 760Q600 710 1200 760V900H0Z')+P('M40 748L170 480H270L400 735Z')+P('M170 480Q195 530 220 500T270 480Z')+
 P('M575 400L610 310L665 375L715 300L760 375L820 320L845 410L910 380L915 470Z')+
 P('M530 620L510 790H610L640 680ZM790 680L810 790H910L900 610Z')+
 P('M300 250C290 180 350 130 430 140C520 150 550 220 545 300C540 350 560 390 620 380C740 350 860 380 920 470C970 540 1040 560 1120 530C1100 640 1000 690 900 690H600C490 690 430 610 430 510C430 430 440 380 420 340C360 350 305 320 300 250Z')+
 P(C(410,215,14),N)+P('M322 285Q365 310 415 290',O)+P(C(650,480,42))+P(C(770,460,34))+P(C(740,570,46))+P(C(870,560,34))+P(C(560,560,30))},
{id:'renard',name:'Le renard',svg:
 P('M0 770Q600 710 1200 770V900H0Z')+
 P('M700 760C900 830 1080 720 1060 540C1050 460 1000 420 960 400C970 500 900 560 720 600Z')+P('M960 400C1000 420 1050 460 1060 540C1020 520 980 540 935 510C965 470 965 440 960 400Z')+
 P('M450 820C420 660 490 560 600 560C710 560 780 660 750 820Z')+P('M540 820C520 720 550 640 600 640C650 640 680 720 660 820Z')+
 P('M395 310L370 90L545 215ZM805 310L830 90L655 215Z')+P('M425 270L412 150L500 215ZM775 270L788 150L700 215Z')+
 P('M600 610C540 590 350 500 350 380C350 260 470 195 600 195C730 195 850 260 850 380C850 500 660 590 600 610Z')+
 P('M350 385C450 375 560 430 600 510C640 430 750 375 850 385C845 500 660 590 600 610C540 590 355 500 350 385Z')+
 P(C(490,350,20),N)+P(C(710,350,20),N)+P('M560 510Q600 490 640 510Q625 555 600 560Q575 555 560 510Z',N)}
];

/* ---------- 8 leçons : 3 étapes de tracé + 1 étape couleur. Chaque trait : [tracé, couleur du modèle] ---------- */
const LESSONS=[
{id:'soleil',name:'Le soleil',steps:[
 {t:'Fais un grand rond.',p:[[C(600,450,170),'#fdd835']]},
 {t:'Ajoute des traits tout autour.',p:[['M600 230V90'],['M755 295L855 195'],['M820 450H960'],['M755 605L855 705'],['M600 670V810'],['M445 605L345 705'],['M380 450H240'],['M445 295L345 195']]},
 {t:'Fais deux yeux et un sourire.',p:[[C(540,410,14),'#263238'],[C(660,410,14),'#263238'],['M520 490Q600 580 680 490']]},
 {t:'Colorie ton soleil !',p:[]}]},
{id:'fleur',name:'La fleur',steps:[
 {t:'Fais un petit rond.',p:[[C(600,300,75),'#fdd835']]},
 {t:'Ajoute cinq pétales ronds.',p:[0,72,144,216,288].map(a=>{const r=a*Math.PI/180;return[C(Math.round(600+155*Math.sin(r)),Math.round(300-155*Math.cos(r)),80),'#f48fb1']})},
 {t:'Fais la tige et deux feuilles.',p:[['M600 506V840'],['M600 700C540 590 440 600 410 650C460 730 550 740 600 700Z','#43a047'],['M600 760C660 650 760 660 790 710C740 790 650 800 600 760Z','#43a047']]},
 {t:'Colorie ta fleur !',p:[]}]},
{id:'maison',name:'La maison',steps:[
 {t:'Fais un grand carré.',p:[['M390 420H810V800H390Z','#f6c9a0']]},
 {t:'Pose un toit pointu dessus.',p:[['M320 420L600 150L880 420Z','#e53935']]},
 {t:'Ajoute une porte et une fenêtre.',p:[['M450 800V590H570V800','#8d5a3b'],['M650 540H760V650H650Z','#6ecbf5'],['M705 540V650'],['M650 595H760']]},
 {t:'Colorie ta maison !',p:[]}]},
{id:'poisson',name:'Le poisson',steps:[
 {t:'Fais un grand ovale.',p:[[E(540,450,300,190),'#fb8c00']]},
 {t:'Ajoute une queue en triangle.',p:[['M840 450L1040 300V600Z','#fdd835']]},
 {t:'Fais un œil, une bouche et des rayures.',p:[[C(370,400,22),'#263238'],['M300 510Q350 550 405 520'],['M540 262Q610 450 540 638'],['M680 285Q745 450 680 615']]},
 {t:'Colorie ton poisson !',p:[]}]},
{id:'chat',name:'Le chat',steps:[
 {t:'Fais un grand rond pour la tête.',p:[[C(600,490,240),'#fb8c00']]},
 {t:'Ajoute deux oreilles pointues.',p:[['M395 365L370 130L540 258','#fb8c00'],['M660 258L830 130L805 365','#fb8c00']]},
 {t:'Fais les yeux, le nez et les moustaches.',p:[[C(510,440,24),'#263238'],[C(690,440,24),'#263238'],['M570 520H630L600 555Z','#f48fb1'],['M600 555Q560 620 515 585'],['M600 555Q640 620 685 585'],['M450 530L270 495'],['M450 570L270 590'],['M750 530L930 495'],['M750 570L930 590']]},
 {t:'Colorie ton chat !',p:[]}]},
{id:'escargot',name:"L'escargot",steps:[
 {t:'Fais une grande spirale.',p:[['M530 440C530 410 575 410 580 445C585 500 500 515 475 460C445 380 540 325 615 365C710 420 690 560 575 590C430 620 340 510 370 395C405 260 560 210 680 270C800 335 830 500 745 640','#f48fb1']]},
 {t:'Ajoute le corps en dessous.',p:[['M420 600C360 640 300 690 210 700C200 740 220 750 260 750H800C930 750 980 660 975 560C970 480 900 460 860 510C840 545 845 600 775 590','#f6c9a0']]},
 {t:'Fais les antennes, un œil et un sourire.',p:[['M890 480L870 350'],['M935 485L975 360'],[C(866,330,18),'#263238'],[C(981,340,18),'#263238'],['M900 610Q935 635 962 605']]},
 {t:'Colorie ton escargot !',p:[]}]},
{id:'papillon',name:'Le papillon',steps:[
 {t:'Fais un corps long et une tête ronde.',p:[[E(600,520,38,190),'#8d5a3b'],[C(600,272,58),'#8d5a3b']]},
 {t:'Ajoute deux grandes ailes en haut.',p:[['M570 410C490 150 200 140 190 300C180 450 400 530 562 500','#6ecbf5'],['M630 410C710 150 1000 140 1010 300C1020 450 800 530 638 500','#6ecbf5']]},
 {t:'Ajoute deux petites ailes et les antennes.',p:[['M562 530C380 540 280 640 340 740C420 830 540 720 578 620','#f48fb1'],['M638 530C820 540 920 640 860 740C780 830 660 720 622 620','#f48fb1'],['M575 220Q545 130 480 115'],['M625 220Q655 130 720 115']]},
 {t:'Colorie ton papillon !',p:[]}]},
{id:'renard',name:'Le renard',steps:[
 {t:'Fais une tête large en haut, pointue en bas.',p:[['M600 740C520 720 310 560 310 420C310 300 450 260 600 260C750 260 890 300 890 420C890 560 680 720 600 740Z','#fb8c00']]},
 {t:'Ajoute deux oreilles pointues.',p:[['M335 350L320 100L500 270','#fb8c00'],['M700 270L880 100L865 350','#fb8c00']]},
 {t:'Fais les joues, les yeux et le nez.',p:[['M312 440C430 430 560 500 600 600C640 500 770 430 888 440','none'],[C(480,400,24),'#263238'],[C(720,400,24),'#263238'],['M555 615Q600 590 645 615Q630 665 600 672Q570 665 555 615Z','#263238']]},
 {t:'Colorie ton renard !',p:[]}]}
];

/* ---------- 6 dessins à compléter ---------- */
const COMPLETES=[
{id:'visage',name:'Le visage',t:'Oh, il manque les yeux, le nez et la bouche ! Et quels cheveux ?',svg:P('M470 880C470 780 540 760 540 700H660C660 760 730 780 730 880Z')+P(C(360,430,45))+P(C(840,430,45))+P(E(600,430,240,280))},
{id:'aquarium',name:"L'aquarium",t:"L'aquarium est vide ! Qui nage dedans ?",svg:P('M170 150H1030V800H170Z')+P('M170 260Q240 220 310 260T450 260T590 260T730 260T870 260T1030 260',O)+P('M170 720Q400 670 600 715T1030 705V800H170Z')+P('M130 110H1070V160H130Z')},
{id:'arbre',name:"L'arbre",t:"Que pousse-t-il dans l'arbre ? Des feuilles, des fruits, un nid ?",svg:P('M0 800Q600 740 1200 800V900H0Z')+P('M520 820C560 700 550 600 530 520L350 400L375 370L530 460L500 250L545 240L590 430L660 200L705 215L655 460L850 340L875 375L680 530C660 620 670 720 710 820Z')},
{id:'gateau',name:'Le gâteau',t:"C'est la fête ! Décore le gâteau et ajoute des bougies.",svg:P('M150 800H1050Q1040 850 980 850H220Q160 850 150 800Z')+P('M250 570H950V800H250Z')+P('M370 380H830V570H370Z')},
{id:'fusee',name:'La fusée',t:'La fusée est dans le ciel. Que voit-elle autour ?',svg:P('M480 560L380 720L490 690ZM720 560L820 720L710 690Z')+P('M600 110C720 220 750 420 710 690H490C450 420 480 220 600 110Z')+P('M505 290H695',O)+P(C(600,410,62))+P('M530 690H670L640 740H560Z')},
{id:'assiette',name:"L'assiette",t:"Qu'est-ce qu'on mange aujourd'hui ?",svg:P(C(600,450,330))+P(C(600,450,240))+P('M90 240V400Q90 440 130 440V720H160V440Q200 440 200 400V240M145 240V400',O)+P('M1060 720V240Q1120 300 1110 480H1085V720Z')}
];

const CHALLENGES=['Dessine un animal de la forêt.','Dessine ta famille.','Invente un monstre très gentil.','Dessine une maison pour un hérisson.','Dessine ce que tu aimes manger.','Dessine un grand arc-en-ciel.','Dessine un bateau sur la mer.','Invente une fleur qui n’existe pas.','Dessine un château.','Dessine la nuit avec des étoiles.','Dessine un animal avec un chapeau.','Dessine ton jouet préféré.','Dessine la pluie et un parapluie.','Dessine une voiture rigolote.'];
const BRAVOS=['Bravo {n} ! J’adore tes couleurs.','Super travail {n} !','Merci {n}, quel beau dessin !','Waouh {n}, tu as bien dessiné !','Ton dessin me fait sourire, {n} !'];

/* ---------- Tampons : tracés centrés, rayon 50. 'c' = couleur choisie ---------- */
const STAMPS=[
 {id:'etoile',n:'étoile',p:[['M0 -48L14 -17L47 -14L22 9L30 42L0 24L-30 42L-22 9L-47 -14L-14 -17Z','c']]},
 {id:'coeur',n:'cœur',p:[['M0 42C-70 -5 -45 -45 -20 -42C-8 -40 0 -28 0 -22C0 -28 8 -40 20 -42C45 -45 70 -5 0 42Z','c']]},
 {id:'fleur',n:'fleur',p:[...[0,72,144,216,288].map(a=>{const r=a*Math.PI/180;return[C(+(27*Math.sin(r)).toFixed(1),+(-27*Math.cos(r)).toFixed(1),18),'c']}),[C(0,0,14),'#fff6c9']]},
 {id:'papillon',n:'papillon',p:[['M0 0C-15 -45 -50 -40 -46 -12C-44 5 -20 8 0 4Z','c'],['M0 0C15 -45 50 -40 46 -12C44 5 20 8 0 4Z','c'],['M0 4C-30 5 -42 22 -30 36C-16 46 -4 25 0 12Z','c'],['M0 4C30 5 42 22 30 36C16 46 4 25 0 12Z','c'],[E(0,4,5,26),'#263238']]},
 {id:'poisson',n:'poisson',p:[['M20 0L48 -24V24Z','c'],[E(-8,0,36,24),'c'],[C(-26,-5,4),'#263238']]},
 {id:'patte',n:'patte',p:[[E(0,18,24,20),'c'],[E(-32,-4,9,13),'c'],[E(-12,-26,9,13),'c'],[E(12,-26,9,13),'c'],[E(32,-4,9,13),'c']]},
 {id:'nuage',n:'nuage',p:[['M-30 24C-54 24 -52 -6 -30 -6C-28 -34 8 -38 16 -16C38 -24 52 -4 42 8C46 18 38 24 30 24Z','c']]},
 {id:'visage',n:'sourire',p:[[C(0,0,42),'c'],[C(-15,-9,5),'#263238'],[C(15,-9,5),'#263238'],['M-20 10Q0 32 20 10','none']]}
];

/* ---------- Avatars ---------- */
const eye=(y=54,dx=15)=>`<circle cx="${50-dx}" cy="${y}" r="4.5" fill="#263238"/><circle cx="${50+dx}" cy="${y}" r="4.5" fill="#263238"/>`;
const smile=y=>`<path d="M42 ${y}Q50 ${y+8} 58 ${y}" fill="none" stroke="#263238" stroke-width="3" stroke-linecap="round"/>`;
const AVATARS={
 renard:{n:'renard',b:'#ffe3c7',s:'<path d="M20 44L16 12L42 28ZM80 44L84 12L58 28Z" fill="#f57c2c"/><path d="M50 90C38 86 14 66 14 48C14 31 32 25 50 25C68 25 86 31 86 48C86 66 62 86 50 90Z" fill="#f57c2c"/><path d="M14 51C30 50 46 58 50 72C54 58 70 50 86 51C84 67 62 86 50 90C38 86 16 67 14 51Z" fill="#fff"/>'+eye(47,16)+'<path d="M43 72Q50 68 57 72Q55 80 50 81Q45 80 43 72Z" fill="#263238"/>'},
 lapin:{n:'lapin',b:'#dff0ff',s:'<ellipse cx="36" cy="24" rx="10" ry="23" fill="#c9b6a5"/><ellipse cx="64" cy="24" rx="10" ry="23" fill="#c9b6a5"/><ellipse cx="36" cy="26" rx="4.5" ry="15" fill="#f7b7c6"/><ellipse cx="64" cy="26" rx="4.5" ry="15" fill="#f7b7c6"/><circle cx="50" cy="63" r="30" fill="#d9c8b8"/>'+eye(58,13)+'<ellipse cx="50" cy="67" rx="5" ry="3.5" fill="#ee7f9b"/>'+smile(73)},
 ours:{n:'ours',b:'#e6f4d7',s:'<circle cx="24" cy="30" r="13" fill="#9a6441"/><circle cx="76" cy="30" r="13" fill="#9a6441"/><circle cx="24" cy="30" r="6" fill="#d9a983"/><circle cx="76" cy="30" r="6" fill="#d9a983"/><circle cx="50" cy="55" r="34" fill="#9a6441"/><ellipse cx="50" cy="68" rx="17" ry="14" fill="#ecd0b3"/>'+eye(49,15)+'<ellipse cx="50" cy="62" rx="6" ry="4.5" fill="#263238"/>'+smile(70)},
 chat:{n:'chat',b:'#fff1b8',s:'<path d="M20 50L18 14L44 30ZM80 50L82 14L56 30Z" fill="#7d8b96"/><circle cx="50" cy="56" r="33" fill="#7d8b96"/>'+eye(52,14)+'<path d="M45 62H55L50 67Z" fill="#f7a6b8"/>'+smile(69)+'<path d="M26 62L8 58M26 68L9 71M74 62L92 58M74 68L91 71" stroke="#263238" stroke-width="2.5" stroke-linecap="round"/>'},
 grenouille:{n:'grenouille',b:'#ffe0ea',s:'<circle cx="30" cy="30" r="15" fill="#5cb35f"/><circle cx="70" cy="30" r="15" fill="#5cb35f"/><ellipse cx="50" cy="59" rx="38" ry="29" fill="#5cb35f"/><circle cx="30" cy="29" r="9" fill="#fff"/><circle cx="70" cy="29" r="9" fill="#fff"/><circle cx="31" cy="30" r="4.5" fill="#263238"/><circle cx="69" cy="30" r="4.5" fill="#263238"/><path d="M28 62Q50 84 72 62" fill="none" stroke="#263238" stroke-width="3.5" stroke-linecap="round"/>'},
 hibou:{n:'hibou',b:'#e8dcf7',s:'<path d="M18 16L42 28H58L82 16C88 40 86 90 50 90C14 90 12 40 18 16Z" fill="#8b6bb1"/><circle cx="35" cy="46" r="15" fill="#fff"/><circle cx="65" cy="46" r="15" fill="#fff"/><circle cx="37" cy="47" r="6.5" fill="#263238"/><circle cx="63" cy="47" r="6.5" fill="#263238"/><path d="M43 57H57L50 69Z" fill="#fbb034"/>'},
 panda:{n:'panda',b:'#d5f2ea',s:'<circle cx="23" cy="28" r="13" fill="#37474f"/><circle cx="77" cy="28" r="13" fill="#37474f"/><circle cx="50" cy="55" r="35" fill="#fff"/><ellipse cx="35" cy="52" rx="10" ry="12" fill="#37474f"/><ellipse cx="65" cy="52" rx="10" ry="12" fill="#37474f"/><circle cx="36" cy="51" r="4" fill="#fff"/><circle cx="64" cy="51" r="4" fill="#fff"/><ellipse cx="50" cy="66" rx="5.5" ry="4" fill="#263238"/>'+smile(73)},
 dragon:{n:'dragon',b:'#ffe9c9',s:'<path d="M24 34L16 8L40 24ZM76 34L84 8L60 24Z" fill="#fbc02d"/><path d="M50 8L58 26H42Z" fill="#e5573f"/><circle cx="50" cy="54" r="34" fill="#2ba39a"/><ellipse cx="50" cy="70" rx="22" ry="14" fill="#7ad0c4"/>'+eye(48,15)+'<circle cx="43" cy="66" r="2.5" fill="#263238"/><circle cx="57" cy="66" r="2.5" fill="#263238"/>'+smile(74)}
};

/* ---------- Pictogrammes, tous dessinés dans le même style (48 x 48) ---------- */
const ICONS={
 crayon:'<path d="M8 40L11 29L31 9L39 17L19 37Z" fill="#fdd835"/><path d="M31 9L35 5Q38 3 41 6L42 7Q45 10 43 13L39 17Z" fill="#f48fb1"/><path d="M8 40L11 29L19 37Z" fill="#f6c9a0"/>',
 feutre:'<path d="M15 20H33V42Q33 44 31 44H17Q15 44 15 42Z" fill="#1e6fd9"/><path d="M18 20L20 11H28L30 20Z" fill="#fff"/><path d="M21 11L22 4L27 6V11Z" fill="#1e6fd9"/>',
 pinceau:'<path d="M26 22L40 5Q43 3 44 6Q45 8 43 10L31 27Z" fill="#8d5a3b"/><path d="M26 22L31 27Q32 38 20 41Q12 43 6 40Q12 37 13 31Q15 22 26 22Z" fill="#8e44ad"/>',
 pot:'<path d="M8 22L24 8L41 25L25 41Q22 44 19 41L8 30Q5 26 8 22Z" fill="#fff"/><path d="M8 25L38 22L41 25L25 41Q22 44 19 41L8 30Z" fill="#e53935"/><path d="M24 8L18 3" fill="none"/><path d="M42 31Q47 38 46 41Q45 45 42 45Q39 45 38 41Q38 38 42 31Z" fill="#e53935"/>',
 arc:'<path d="M4 38A20 20 0 0 1 44 38" fill="none" stroke="#e53935" stroke-width="6"/><path d="M10 38A14 14 0 0 1 38 38" fill="none" stroke="#fdd835" stroke-width="6"/><path d="M16 38A8 8 0 0 1 32 38" fill="none" stroke="#1e88e5" stroke-width="6"/>',
 paillettes:'<path d="M20 6L24 19L37 23L24 27L20 40L16 27L3 23L16 19Z" fill="#fdd835"/><path d="M38 5L40 11L46 13L40 15L38 21L36 15L30 13L36 11Z" fill="#f48fb1"/><path d="M38 31L40 36L45 38L40 40L38 45L36 40L31 38L36 36Z" fill="#6ecbf5"/>',
 tampon:'<path d="M18 24C20 18 15 15 15 11Q15 4 24 4Q33 4 33 11C33 15 28 18 30 24Z" fill="#fb8c00"/><path d="M8 24H40V35H8Z" fill="#f6c9a0"/><path d="M6 42H42" fill="none"/>',
 gomme:'<path d="M6 30L26 8Q29 5 32 8L42 18Q45 21 42 24L26 41H16L6 32Z" fill="#f48fb1"/><path d="M16 19L33 34L26 41H16L6 32Q5 31 6 30Z" fill="#fff"/><path d="M14 43H44" fill="none"/>',
 miroir:'<path d="M20 9V39L4 34Z" fill="#6ecbf5"/><path d="M28 9V39L44 34Z" fill="#6ecbf5"/><path d="M24 4V44" fill="none" stroke-dasharray="4 6"/>',
 annuler:'<path d="M18 10L7 20L18 30M8 20H29Q41 20 41 30Q41 40 29 40H20" fill="none" stroke-width="5"/>',
 refaire:'<path d="M30 10L41 20L30 30M40 20H19Q7 20 7 30Q7 40 19 40H28" fill="none" stroke-width="5"/>',
 feuille:'<path d="M10 4H29L39 14V44H10Z" fill="#fff"/><path d="M29 4V14H39" fill="#cfe7ff"/><path d="M24.500 21V37M16.500 29H32.500" fill="none" stroke="#2f8f4e" stroke-width="5"/>',
 maison:'<path d="M9 23V43H39V23" fill="#fff"/><path d="M4 25L24 6L44 25Z" fill="#e53935"/><path d="M20 43V31H28V43" fill="#8d5a3b"/>',
 ok:'<path d="M8 25L19 36L41 12" fill="none" stroke="#fff" stroke-width="7"/>',
 son:'<path d="M6 18H14L25 8V40L14 30H6Z" fill="#fdd835"/><path d="M32 17Q36 24 32 31M38 11Q46 24 38 37" fill="none" stroke-width="4"/>',
 muet:'<path d="M6 18H14L25 8V40L14 30H6Z" fill="#dfe5e2"/><path d="M32 18L44 30M44 18L32 30" fill="none" stroke="#c62828" stroke-width="4.500"/>',
 pointilles:'<circle cx="24" cy="24" r="17" fill="none" stroke-width="4.500" stroke-dasharray=".1 8.800"/>',
 montre:'<path d="M5 37C9 15 22 12 23 24C24 33 16 33 17 27" fill="none" stroke="#fb8c00" stroke-width="4"/><path d="M19 33L21 25L37 9L44 16L28 32Z" fill="#fdd835"/>',
 suivant:'<path d="M17 8L34 24L17 40" fill="none" stroke-width="7"/>',
 precedent:'<path d="M31 8L14 24L31 40" fill="none" stroke-width="7"/>',
 plus:'<path d="M24 8V40M8 24H40" fill="none" stroke-width="7"/>',
 cadenas:'<path d="M15 22V15Q15 6 24 6Q33 6 33 15V22" fill="none" stroke-width="4"/><path d="M9 22H39V42H9Z" fill="#fdd835"/><circle cx="24" cy="32" r="2.500" fill="currentColor"/>',
 revoir:'<path d="M14 7L40 24L14 41Z" fill="#43a047"/>',
 photo:'<path d="M5 14H15L18 8H30L33 14H43V40H5Z" fill="#6ecbf5"/><circle cx="24" cy="26" r="8.500" fill="#fff"/>',
 de:'<path d="M8 8H40V40H8Z" fill="#fff"/><g fill="currentColor" stroke="none"><circle cx="16" cy="16" r="3.500"/><circle cx="32" cy="16" r="3.500"/><circle cx="24" cy="24" r="3.500"/><circle cx="16" cy="32" r="3.500"/><circle cx="32" cy="32" r="3.500"/></g>'
};
const ic=n=>`<svg class="ic" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;
const av=n=>`<svg class="av" viewBox="0 0 100 100" aria-hidden="true">${(AVATARS[n]||AVATARS.renard).s}</svg>`;

/* ---------- Illustrations de l'accueil (160 x 110) ---------- */
const HOME=[
 {id:'libre',l:'Dessiner',say:'Dessiner',bg:'#ffb46b',s:'<path d="M18 84C34 40 52 40 54 66C56 90 76 88 82 62" fill="none" stroke="#1e6fd9" stroke-width="7"/><path d="M80 70L84 50L122 12L138 28L100 66Z" fill="#fdd835"/><path d="M80 70L84 50L100 66Z" fill="#f6c9a0"/><path d="M122 12L128 6Q134 2 140 8L142 10Q148 16 144 22L138 28Z" fill="#f48fb1"/>'},
 {id:'colorier',l:'Colorier',say:'Colorier',bg:'#ff9db5',s:'<path d="M76 48C62 8 18 10 20 38C21 58 48 62 76 58Z" fill="#8e44ad"/><path d="M84 48C98 8 142 10 140 38C139 58 112 62 84 58Z" fill="#fff"/><path d="M76 58C46 58 32 76 44 90C58 102 74 84 78 68Z" fill="#fdd835"/><path d="M84 58C114 58 128 76 116 90C102 102 86 84 82 68Z" fill="#fff"/><ellipse cx="80" cy="58" rx="6" ry="30" fill="#263238"/>'},
 {id:'apprendre',l:'Apprendre',say:'Apprendre à dessiner',bg:'#8fd0f7',s:'<path d="M46 40L40 10L66 26M94 26L120 10L114 40" fill="#fff"/><circle cx="80" cy="60" r="38" fill="#fff"/><circle cx="80" cy="60" r="38" fill="none" stroke="#e5602b" stroke-width="6" stroke-dasharray="1 13"/><circle cx="67" cy="55" r="4" fill="#263238"/><circle cx="93" cy="55" r="4" fill="#263238"/><path d="M68 72Q80 84 92 72" fill="none"/>'},
 {id:'completer',l:'Compléter',say:'Compléter un dessin',bg:'#c9b2ec',s:'<path d="M80 12A44 44 0 0 0 80 100Z" fill="#fdd835"/><path d="M80 12A44 44 0 0 1 80 100" fill="#fff" stroke-dasharray="2 10"/><circle cx="62" cy="48" r="5" fill="#263238"/><path d="M54 70Q64 84 80 84" fill="none"/>'},
 {id:'defi',l:'Défi du jour',say:'Le défi du jour',bg:'#ffdf6e',s:'<path d="M80 6L95 38L130 42L104 66L112 101L80 83L48 101L56 66L30 42L65 38Z" fill="#fb8c00"/><circle cx="68" cy="56" r="4" fill="#263238"/><circle cx="92" cy="56" r="4" fill="#263238"/><path d="M68 68Q80 80 92 68" fill="none"/>'},
 {id:'galerie',l:'Mes dessins',say:'Mes dessins',bg:'#a5d99c',s:'<path d="M22 14H138V98H22Z" fill="#8d5a3b"/><path d="M34 26H126V86H34Z" fill="#dff3ff"/><path d="M34 86V72Q60 56 82 70T126 66V86Z" fill="#43a047"/><circle cx="106" cy="42" r="9" fill="#fdd835"/>'}
];
const art=(s)=>`<svg class="art" viewBox="0 0 160 110" aria-hidden="true" stroke="#263238" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
