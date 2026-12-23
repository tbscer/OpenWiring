# OpenWiring — 人工智能智能体指南

本指南向人工智能智能体（无论是聊天里的，还是能使用终端的）说明如何为 **OpenWiring**——一个开源的多线电气
CAD——**编写、检查、修改和绘制**电气原理图。工作方式是 **页面文本格式**（OpenWiring 文本 v1）：每个元素一行。
智能体输出文本，OpenWiring 负责检查并把它变成原理图页面。

请始终用 **中文**（简体）回答，并遵循设计者的惯例。

---

## 1. 工作方式

### A. 在聊天里（由用户转交）
1. 用户在 OpenWiring 中打开 *AI ▸ 页面文本（AI 助手）…*（功能区「图纸页」页签；用经典菜单时是
   *文件 ▸ 页面文本*），按 **导出为文本**，然后把文本（通常带有符号目录）连同需求一起发给你。
2. 你要用 **一个代码块** 回复要替换或新增的 **完整页面**。
3. 用户把回复粘贴回同一个窗口，按 **检查**（带行号的错误和检查发现的问题），再按 **应用到项目**。
   如果它报告了错误，请改正后只重发相关的页面。

### B. 带终端的智能体（OpenWiring 源码目录）
在源码目录里（先执行 `npm ci`）：

```bash
npm run -s cli -- guida                                   # 本指南
npm run -s cli -- catalogo [--tutti]                      # 符号（也含用户自己的符号目录）、PLC 卡类型
npm run -s cli -- esporta progetto.ecad [--pagine 2,3] [--catalogo] > pagine.txt
npm run -s cli -- controlla progetto.ecad pagine.txt      # 文本错误 + 所涉及页面的检查
npm run -s cli -- applica progetto.ecad pagine.txt [-o nuovo.ecad]   # 文件不存在时会新建
npm run -s cli -- verifica progetto.ecad                  # 检查整个项目
```

加上 `--json` 可得到便于程序读取的输出。`controlla` 和 `verifica` 在有错误时返回代码 1。
**工作循环**：写文本 → `controlla` → 反复修改，直到没有错误、也没有你解释不了的警告 → `applica`
→ `verifica`。如果你有终端，**永远不要**交付没有检查过的文本。

### C. 用 MCP 服务器的智能体（针对已打开的应用）
`npm run -s cli -- mcp` 是一个运行在 stdio 上的 [MCP](https://modelcontextprotocol.io) 服务器。
如果应用里打开了「由外部智能体控制」（*AI 助手 ▸ 由外部智能体控制*），它就操作 **当前打开的项目**：
用户能实时看到修改并可以用「撤销」取消。否则它在一个内存中的项目上工作
（`apri`、`salva`；或者 `mcp --in progetto.ecad`）。Claude Code：
`claude mcp add openwiring -- node "$PWD/dist-cli/openwiring.mjs" mcp`（先执行 `npm run cli`）。

工具：`stato`（页面、当前页、用户选中的内容）、`guida`、`catalogo`、`esporta`、
`controlla`、`applica`、`verifica`、`vai_pagina`、`schermata`（窗口截图）、`annulla`、
`ripeti`、`salva`、`apri`。工作循环相同：`esporta` → 编写 → `controlla` → `applica`
→ `verifica` → 用 `schermata` 查看结果。只有用户要求时才保存。

---

## 2. 任何时候都要遵守的规则

1. **只用目录里的符号**（第 10 节）或你自己用 `simbolodef` 定义的符号。不要凭空编造标识符。
2. **坐标落在 4 mm 网格上**（4 的倍数），并且在绘图区内：x 20…410，
   y 10…252。y 252 以下是图框。
3. **导线只能是水平或垂直的。**一根导线连接的是它 **起点或终点** 所在的连接点
   （或者在某个顶点、线段中间的 T 形连接点）。一根 **从上面经过** 连接点的导线 **不会** 连上它：
   要在连接点处断开。
4. 新增连接优先用 `collega <位号:连接点> <位号:连接点>`：程序会自动算出走线
   （L 形，先朝连接点出口方向）。用 `via x,y` 避免从别的符号上面穿过。
5. **写出的页面会整页替换** 页码相同的那一页：要把它的所有元素都重写一遍，包括你没有改的，
   **并带上程序导出的全部属性**，原样照抄
   （`articoli=`、`mostra=`、`postesti=`、`posnumeri=`、`conduttore=`、`fissato=`、`lineacavo` 的各项…）：
   少写一个属性就等于丢一份数据（移动过的文字、选定的导体、附加的物料）。
6. **不要改动已有的位号和线号**，除非用户要求。线号用导线上的 `n=` 固定（例如 `n=200.01`）。
7. 程序生成的页面（PLC 概览、端子图、列表、柜内布置、封面）**不能写**：只能作为标题导出。
8. **旋转**：每个符号只用目录里注明的允许旋转（`rot 0/90`；没写就是全部），也不要镜像
   「不可镜像」的符号：检查程序会把它报成错误。
9. **符号上的文字**（位号、描述、连接点标号、端子排编号和代号）：位置和方向由符号编辑器按每种旋转
   决定；图上手工挪动过的位置会作为 `postesti=`（JSON）写进文本，应当原样保留。不要新写 `postesti=`：
   如果某个文字位置不对，请告诉用户，而不是移动符号来绕开。
10. 遇到不清楚的地方（元件看不清、连接有歧义），**不要猜**：选最稳妥的做法，在文本里用
    `# 疑问：…` 注释说明，并在回复里总结。

---

## 3. 设计者的惯例

- **器件位号**：页号 + 字母 + 数字，带短横线：`-2K1` = 第 2 页的第一个接触器/继电器；
  `-200K3` 在第 200 页。新位号写 `-?`，程序会自动分配。
- **字母**（IEC 81346-2）：K 继电器和接触器 · S 按钮、选择开关 · B 传感器、行程开关、
  压力开关、温控器、光电开关 · F 保护（熔断器、带熔断器的隔离开关、1-2P 微型断路器、
  剩余电流保护器、热继电器、浪涌保护器）· Q 功率开关、软启动器、隔离开关、
  隔离-操作开关 · M 电机、电磁阀 · P 指示灯、蜂鸣器、警报器 · T 变压器、电源 ·
  U 变频器、转换器 · A PLC、模块、复杂设备 · X 端子、连接器 · W 电缆 · R 电阻、二极管、终端 ·
  C 电容 · G 电池 · E 加热器、照明。
- **触点**：与线圈同位号（`-2K1`），端子号按绘图顺序自动分配：第一位是触点的顺序号，
  第二位 3-4 是常开（13-14、21-22、33-34…），1-2 是常闭；带延时的触点 7-8 常开、5-6 常闭
  （17-18、25-26…）；热继电器的触点 95-96（常闭）和 97-98（常开）。其他编号：
  `pin="1=43;2=44"`。
- **线号**：页号.顺序号，例如 `200.01`；编号固定后线号不再变化。接在某个电位上的导体
  （L1、N、PE、+24V…）取该电位的名字。
- **端子排**：`X` + 编号，也可以分级（`X1.1.2`）；带两个连接点的端子：`-X1:3`。
  多层端子：`-X1:1A`、`-X1:1B`。魏德米勒端子。
- **位置**（容器）：`+QE` 配电柜、`+BM` 机台、`+P1` 按钮站…；
  用 `luogo` 定义，并分配给页面（`pagina … luogo=QE`）或器件（`luogo=BM`）。

---

## 4. 图纸

- A3 横向，420 × 297 mm，原点在左上角，**y 轴向下**，网格 4 mm。
- 绘图区 x 20…410，y 10…252，分成 **10 栏**：
  1: x 20–59 · 2: x 59–98 · 3: x 98–137 · 4: x 137–176 · 5: x 176–215 · 6: x 215–254 · 7: x 254–293 · 8: x 293–332 · 9: x 332–371 · 10: x 371–410。
- 交叉引用和列表里的位置写成 **页号.栏号**（例如 `2.4`）。

---

## 5. 怎么画（典型电路）

**24 V DC 控制回路**
- 上方是 +24V 母线（本页最上面一根线的固定位置），来自上一页：`simbolo link_in +24V @24,20 rot=90` 和 `filo 24,20 404,20`。
- 下方是 0V 母线（最下面一根线）：`simbolo link_in 0V @24,236 rot=90` 和 `filo 24,236 404,236`。
- 母线延续到下一页时，在右端用出发标记收尾：`simbolo link +24V @404,20 rot=270`。
- 主回路走向是 **垂直的**，一栏一根或每隔 20–40 mm 一根：从上往下依次是保护器件和
  控制元件（按钮、触点），下面是线圈或负载，再接到 0V 母线。
- 两个连接点的符号：1 号点在 (0,0)，2 号点在 (0,16)：上下排列，y 方向间距 32 mm
  （例如 y 40、72、104…），并用一根导线把它们连起来。
- 自保持：线圈的常开触点与启动按钮并联，用两个 T 形连接点。

**项目的固定位置**（所有页面都一样；*项目设置 ▸ 固定位置*）：
- 上方导线：第一根在 y 20，往下每隔 4 mm 一根（y 20, 24, 28…），从 x 24 到 x 404。
- 下方导线：第一根在 y 236，往下每隔 4 mm 一根往上（y 236, 232, 228…），从 x 24 到 x 404。
- 用户没有特别说明时，把电源母线和 I/O 点放在这些位置。

**三相主回路**
- 左侧电位：`L1` y 24、`L2` y 32、`L3` y 40、`N` y 48、`PE` y 56（x 28），母线一直画到 x 400。
- 三极器件（断路器、三极接触器、电机）的连接点在 x、x+8、x+16；从母线垂直向下，用 T 形连接点分支。

**接线顺序**（列表里连接的先后）：默认情况下同一导体的各点按位置串接
（从上到下、从左到右），而端子板或接地母排（`ripartitore … tipo=terra`）的点都从同一个孔出发。
要别的顺序，就在作为支腿的那根导线的端点上写 T 形节点的方向
（`nodo1=`/`nodo2=`：左、右、上、下，指向穿行的那一段），或者在页面里写一行
`ordine -1K1:1 -1K2:1 -1K3:1`。程序导出的 `ordine` 行和 `nodo1=`/`nodo2=` 属性保持原样。

**跨页**：同一根导体用 **交叉引用** 或 **相同电位** 延续。每个出发标记（`link +24V`）只对应
**一个** 同名的到达标记（`link_in +24V`），不能出发对出发或到达对到达；一根导体要跨多页就做成链
（左边到达、右边出发）。交叉引用由程序自己写成 页号.栏号。接在交叉引用上的导线，其线号就是该引用的名字。

**PLC**：用 `scheda -3A1 tipo=…` 定义模块；每个输入是
`simbolo plc_di -3A1 @x,y canale=DI0 variabile=名称 commento="…"`，每个输出是 `plc_do` 加
`canale=DO0`；`plc_power` 用于 L+ / M。

**电缆**：`cavo -1W1 tipo=FG16OR16 conduttori="BN BK GY GNYE"`，再用
`lineacavo -1W1 x,y x,y` 让它横穿各根导线。空闲导体按页面顺序分配（PE 是黄绿），之后
**固定**在导线上（导线上写 `fissato=W1:BN`），这样在前面新增导线也不会打乱其他导体；
手工指定的导体写在导线上：`conduttore=W1:BK`。用 `articolo=` 时，电缆取该物料的导体
（`marcatura=numeri|colori`）；已经接到器件上的电缆用 `pindi=-510NG1`（第 n 号端子取第 n 根导体）。
一根电缆跨多页时只有 **一条主线**（`principale`，带类型和截面），其余默认只显示位号。
主线的选项：`testi=`、`posizione=`、`schermo=fine|inizio|nessuno`（屏蔽层的接出位置，朝 PE 的导线从
它末端的点出发）、`altezzaschermo=`、`nomi=verticali`（较长的复合颜色名）。

**端子排**：这一行 `morsettiera -X1 articolo="WDU 2.5" fermo="WEW 35/2" piastra="WAP 2.5-10"
ponticelli="pettine:1,2,3" riserve="11 12" separatori="3"` 带着物料、端挡和隔板及其数量
（`fermi=2`、`piastre=1`）、梳齿短接片、备用位、隔板和其他附件；图上的端子仍然是符号
`-X1:1`、`-X1:2`…。同一个端子（位号和编号相同）只画一次：出现在两页上是同一个端子。

**网络图**：页面 `tipo=rete`，节点用 `net_node2`、`net_node2b`、`net_switch`…，导线带
`bus=<协议>`（Profinet, EtherCAT, Modbus TCP, Modbus RTU, Profibus DP, EtherNet/IP, CANopen, IO-Link, RS485, Ethernet, Generico），柜体用 `riquadro +Q1 @x,y LxH`。

**多导体总线**（bus 模式）：`filo x,y x,y busfili="400V AC"` 是一条粗线，表示多根导体
（`busfili=_` 表示没有名字；同名表示多页上是同一根总线）。每根与总线相接的导线，用
`cond1=L1`（首端）或 `cond2=L1`（末端）指出它接的是哪根导体：同一根总线上接同一根导体的导线是连通的。

**单线图**：页面 `tipo=unifilare`，符号用 `ol_…`，与多线图同位号，
线条带 `poli=3` 和 `testo="3/N/PE ~400 V"`。

**目录里没有的元件**：先在用户的符号目录里找（目录末尾按类别分组：就是 **符号文件夹**，
每个符号一个 `.ecsym` 文件，子文件夹 = 分组；通常是 `~/Documents/OpenWiring/Simboli`，
也可以用 `--simboli <文件夹>` 或环境变量 `OPENWIRING_SIMBOLI`）。子文件夹 `Eliminare` 里的符号
已被用户删除：不要用（它们不在目录里）。如果没有，**在总结里告诉用户**：元件名称、位号字母、
带标号的连接点（例如 «4 极隔离开关：1-2、3-4、5-6、7-8»），这样他可以在元件编辑器里画出来，
你之后就能在文件夹里找到这个符号。如果眼下就要出图，可以先用 `simbolodef` 画一个方框，
并在总结里说明这是临时的，例如一个静态启动器：
`simbolodef soft3 "Avviatore statico" lettera=Q pin="L1:0,0 L2:8,0 L3:16,0 T1:0,32 T2:8,32 T3:16,32"`。

---

## 6. 完整语法

```text
OpenWiring 文本 v1 — 文本格式的原理图页面
每个元素一行；“#” 开始一行注释。坐标为 A3 图纸上的毫米数（420×297），
原点在左上角，y 轴向下，网格 4 mm；绘图区 x 20…410，y 10…252。

项目数据（可选行，放在页面之前；按名字更新或创建同名数据）：
progetto [nome="…"] [descr="…"] [ditta="…"] [cliente="…"] [disegno=…] [autore=…] [rev=…] [data=AAAA-MM-GG]
luogo +<codice> "<nome>" [tipo="Quadro elettrico|Pulsantiera|Bordo macchina|Cassetta di derivazione|Campo|Altro"]
cavo -<sigla> [tipo=FG16OR16] [sezione=1,5] [conduttori="BN BK GY GNYE"] [lunghezza=15] [da=…] [a=…]
    [descr="…"] [articolo=…] [marcatura=numeri|colori] [pezzi=si|no] [pindi=-510NG1] [articoli='[{"partNr":"…","qty":2}]'] [schermato] [coppie]
    pindi：带一体式连接器的器件，从第 n 号端子引出的导线取电缆的第 n 根导体。
morsettiera -<sigla> [articolo=…] [fermo=… fermi=2] [piastra=… piastre=1] [ponticello=…] [separatore=…]
    [riserve="11 12"] [articoliriserve="11=WDU 2.5"] [separatori="3 7"] [ponticelli="pettine:1,2,3 | fisso:4,5:WQV 2.5/2"]
    [accessori="[{\"partNr\":\"TS35\",\"qty\":1,\"note\":\"guida 1 m\"}]"]   （引号内的 JSON，里面的引号写成 \"）
connettore -<sigla> [tipo=ilme-cne-16] [genere=M|F|MF] [pin=16] [descr="…"] [custodia="…"]
    （类型：ilme-ck-03…12、ilme-cne-06/10/16/24、ilme-cse-…、ilme-cqe-10/18/32/46、ilme-cdd-24/42/72/108；
    图上的针脚是符号 conn_male / conn_female / conn_pair，位号为 -X10:1 … -X10:PE）
simbolodef <id> "<nome>" lettera=U [ruolo=dispositivo|bobina|contatto] [categoria="…"]
    pin="L1:0,0 L2:8,0 L3:16,0 U:0,24 V:8,24 W:16,24"   （名称:相对坐标；y=0 在最上面，越靠下越下面）
    为目录里没有的元件创建一个方框符号，并指定连接点（变频器、电阻、两线传感器…），
    之后用 "simbolo <id> …" 调用。
ripartitore -<sigla> tipo=barra|morsetti|terra gruppi="L1:35:6x4,5 | L2:35:6x4,5" [descr="…"] [articolo=…]
    端子板（例如 Cembre DB100-6/4）、分线端子或接地母排（tipo=terra，例如
    gruppi="PE:35:10x16"，一个出线孔）：每个组（极或进线端子）写成 名称:最大进线截面:各出线最大截面
    （4,5;4,5;6 或 6x4,5，未标时为 «-»）。图上每个组是符号 rip:<sigla>:<gruppo>（例如 rip:Q50:L1），
    进线 «in» 在上，各出线 /o1、/o2… 在下每隔 8 mm（名字 L1.1、L1.2…）。
scheda -<sigla> tipo=<tipo di scheda PLC> [stazione=PLC1] [descr="…"] [articolo=…]
    或者 tipo=custom nome="…" canali="DI=16;DO=16;AI=0;AO=0"   （类型见目录）

pagina <numero> "<titolo>" [tipo=schema|unifilare|rete] [luogo=<codice>]
    导入时，页码相同的页面被整页替换；新的页码会新建一页。文本里没有的页面保持原样。
simbolo <id> <sigla> @x,y [rot=0|90|180|270] [specchio] [descr="…"] [dati="…"] [articolo=…]
    [costruttore=…] [tipo=…] [ordine=…] [note="…"] [luogo=…] [funzione=…] [canale=DI0]
    [variabile=…] [commento="…"] [ip=…] [indirizzo=…] [pin="1=13;2=14"] [numerofilo=passa|cambia]
    [testi=si|no] [immaginecontatti=sotto|simbolo] [versotesti=auto|parallelo|perpendicolare]
    [tabellasotto=-K1]   （接在同页 -K1 材料表下面的材料表；表格随程序一起写出）
    [mostra con mostra={"parts":true})
    [articoli=JSON] [proprieta=JSON] [mostra=JSON] [postesti=JSON] [interfacce=JSON]   （附加物料、属性、
    显示/隐藏的文本和移动过的文本：由程序写出，不需要就原样保留）
    <id> 是符号的标识（见目录）；<sigla> 带短横线：-2K1、-X1:3；
    "-?" 表示自动分配的新位号；电位和交叉引用不带短横线：L1、PE、+24V、0V。
    与线圈同位号的触点就是它的触点（13-14、21-22… 自动编号）。
    numerofilo：线号穿过该元件而不改变（端子默认为此）。
    交叉引用（link = 出发，link_in = 到达）：con=<pagina> 把该引用与那一页上同名反向的引用配对
    （若那一页有多个则用 con=<pagina>@x,y）；con=- 让它没有对应（出发就到此为止，写成 «//»）；
    con=? 让它等待尚未画出的对应（不会自动配对）；不带 con= 时按名字配对。
    stella（仅出发）：与所有同名的到达相连。
    coppia=<pagina>@x,y：该符号只是同一位号触点的示意画法（成对引用，例如断路器旁边的辅助触点）：
    不作连接。afianco：配合 coppia= 时，示意画法会自动放到设备旁边；
    ridotta：配合 coppia= 时只画触点小图、端子和页码，没有位号（rot=0 竖排，rot=90 横排）；
    hcoppia=1,5 是其文本高度（mm）。
filo x,y x,y [x,y…] [sezione=1,5] [colore=BU] [n=2.01] [bus=Profinet] [cavo=5W1]
    [tipocavo="…"] [lunghezza=10] [articolocavo=…] [articolicavo='[{"partNr":"…","qty":2}]'] [poli=3] [testo="3/N/PE ~400 V"]
    [busfili=<nome>|_] [articolobus=<articolo cavo>] [cond1=L1] [cond2=L1]   （多导体总线，bus 模式：总线名，
    «_» 表示没有名字；cond1/cond2 是导线首/末端所接的总线导体）
    [hcond=2,5] [colorecond=#0050c0]   （多导体总线：导线接入处导体名称的高度和颜色）
    [linea=dash|dashdot|dot] [spessore=0,5]   （线型和线宽（mm，按图面比例））
    [tipo=H07V-K] [hnumero=2,5] [colorenumero=#c00000] [lineetta=12] [scorta=si] [posnumeri=JSON] [mostra=JSON] [proprieta=JSON]
    （scorta=si：备用导体，没有线号；接到的端子保持为备用位）
    [conduttore=W1:BN] [fissato=W1:3]   （电缆 -W1 的某根导体标在这根导线上：手工指定，或由自动编号
    固定下来而不变；多根电缆用 «;» 分隔）
    [nodo1=sinistra|destra|su|giu] [nodo2=…]   （T 形节点的方向，在导线首/末端上：接出的支腿
    属于穿行的那一段，按接线顺序确定）
    线段只能是水平或垂直；一根导线连接的是它起点或终点所在的连接点，
    以及终止在它的顶点或线段中间的另一根导线（T 形连接）。
ordine <estremo> <estremo> [<estremo>…]   （手工指定某个导体的接线顺序，串成链：
    例如 ordine -Q50:L1.1 -1K1:1 -1K2:1；端点写法同 collega，也可跨页）
collega <estremo> <estremo> [via x,y …] [stessi attributi di filo]
    端点：-2K1:A1（位号:连接点）、-X1:3/2（位号/符号的针脚号，例如端子的 /1 在上、/2 在下）、
    L1 或 +24V（电位/交叉引用），也可以是 x,y。
    没写连接点时用离另一端最近的那个。走线为 L 形。
testo @x,y [h=3] [l=60] [rot=90] [allinea=sinistra|centro|destra] "<testo>"   （l：文本框宽度（mm），自动换行）
blocco tensioni @x,y   （«图中使用的电压»表格，左上角对齐）
blocco stazione @x,y ["PLC1"]   （I/O 岛缩略图，箭头指向本页用到的模块；不写名字就是本页的站）
blocco revisioni @x,y [colonne=16]   （图纸版本状态，通常在封面上：每张图下方是最后一次改它的版本）
nonmontato @x,y <larghezza>x<altezza>   （灰色框：框内的部分仍留在图上但不安装：不出现在材料清单、标牌和列表里）
riquadro +<luogo> @x,y <larghezza>x<altezza> [scritta=dx,dy] [solosigla[=no]] [aspetto="linea=#c00;spessore=0,3;h=2,8;testo=#000"]   （位置框；scritta 相对左上角）
lineacavo -<sigla> x,y x,y [principale] [testi="sigla=si;tipo=no;sezione=no;descrizione=no;conduttori=si"]
    [posizione=prima|dopo|sopra-inizio|sopra-fine|sotto-inizio|sotto-fine] [spostamento=x,y]
    [schermo=fine|inizio|nessuno] [altezzaschermo=4,4] [nomi=orizzontali|verticali] [aspetto="linea=#c00;spessore=0,3;h=2,6;testo=#000"]
    电缆的定义线，横穿各根导线。principale：带上类型和截面（同一根电缆的其他线默认只显示位号）；
    schermo：屏蔽的接出位置（屏蔽电缆）。
sezionefili x,y x,y sezione=2,5 [scritta=x,y]   （横穿各导线的一行：截面适用于全部；文字用一小段引线
    连在行的末端，也就是第二个点）
```

---

## 7. 示例（示例项目的第 2 页，程序导出的样子）

`#` 后面的注释说明各符号的连接点（名称、坐标、导线方向），以及每根导线连的是什么、
线号是多少：用它们理解原理图，不需要重写。

```text
luogo +Q1 "Quadro master"



pagina 2 "Circuito di comando" tipo=schema luogo=Q1
  simbolo link_in +24V @40,24 rot=90   # Rimando (arrivo) · (40,24→)
  simbolo link +24V @400,24 rot=270   # Rimando (partenza) · (400,24←)
  simbolo link_in 0V @40,232 rot=90   # Rimando (arrivo) · (40,232→)
  simbolo link 0V @400,232 rot=270   # Rimando (partenza) · (400,232←)
  simbolo estop -2S1 @60,40 descr="Arresto di emergenza"   # Pulsante di emergenza (fungo) · 11 (60,40↑) 12 (60,56↓)
  simbolo pb_no -2S2 @60,72 descr="Marcia pompa"   # Pulsante NA · 13 (60,72↑) 14 (60,88↓)
  simbolo no -2K1 @92,72   # Contatto NA · 13 (92,72↑) 14 (92,88↓)
  simbolo coil -2K1 @60,140 descr="Contattore pompa" dati="Bobina 24 V DC" costruttore=DEMO tipo=CT-09-24DC ordine=CT0924DC   # Bobina relè/contattore · A1 (60,140↑) A2 (60,156↓)
  simbolo no -2K1 @140,72   # Contatto NA · 23 (140,72↑) 24 (140,88↓)
  simbolo lamp -2P1 @140,120 descr="Pompa in marcia"   # Lampada di segnalazione · X1 (140,120↑) X2 (140,136↓)
  simbolo nc -2K1 @180,72   # Contatto NC · 31 (180,72↑) 32 (180,88↓)
  simbolo lamp -2P2 @180,120 descr="Pompa ferma"   # Lampada di segnalazione · X1 (180,120↑) X2 (180,136↓)
  filo 40,24 400,24   # +24V → +24V · n. +24V
  filo 40,232 400,232   # 0V → 0V · n. 0V
  filo 60,24 60,40   # giunzione → -2S1:11 · n. +24V
  filo 60,56 60,72   # -2S1:12 → -2S2:13 · n. 2.01
  filo 60,64 92,64 92,72   # giunzione → -2K1:13 · n. 2.01
  filo 92,88 92,96 60,96   # -2K1:14 → giunzione · n. 2.02
  filo 60,88 60,140   # -2S2:14 → -2K1:A1 · n. 2.02
  filo 60,156 60,232   # -2K1:A2 → giunzione · n. 0V
  filo 140,24 140,72   # giunzione → -2K1:23 · n. +24V
  filo 140,88 140,120   # -2K1:24 → -2P1:X1 · n. 2.03
  filo 140,136 140,232   # -2P1:X2 → giunzione · n. 0V
  filo 180,24 180,72   # giunzione → -2K1:31 · n. +24V
  filo 180,88 180,120   # -2K1:32 → -2P2:X1 · n. 2.04
  filo 180,136 180,232   # -2P2:X2 → giunzione · n. 0V
```

---

## 8. 检查：程序查什么、怎么改

| 提示 | 改法 |
|---|---|
| 电位 L1 和 N 互相连着 / 同一根导线上既有 +24V 又有 0V | 短路：一根导线把两条母线连在了一起；删掉或挪开这根导线 |
| -2K1 短路：两个点在同一根导线上 | 有导线跨过了元件：检查它两个点的连接 |
| -2P1:X1 看起来连上了，但导线从上面经过 | 在连接点处把导线断开，或改用 `collega` |
| -2K2: 常开触点没有连接 | 孤立的元件：接上它或删掉 |
| -2K2: 触点没有线圈 | 缺少同位号的线圈，或者触点的位号写错了 |
| -2P3:X2 没有连接 | 空闲的连接点：接上它（通常接到 0V 母线） |
| 导线有一端悬空 / 孤立导线 | 这根导线没有接到任何东西：补全或删掉 |
| 导线重叠 | 两根导线走在同一段上：只保留一根 |
| 同一个线号被两根导体用了 | 去掉或改掉重复的 `n=` |
| 两个相同的符号叠在一起 | 删掉重复的那个 |
| 交叉引用「X」没有对应 | 另一页上缺少同名的交叉引用（出发 `link` ↔ 到达 `link_in`） |
| -3A1: 模块不存在 / 通道不存在 | 补上 `scheda` 那行，或改 `canale=` |
| 用了 3 个常开触点，物料只有 2 个 | 触点比所选物料多 |
| -2K1: 同一位号有两个主符号 | 两个线圈或器件用了同一位号：只有一个是主符号，其余是触点或另有位号 |
| -X1:3 画在了两个不同回路上 | 这是同一个端子：两份画法会把两个回路连起来，改掉其中一份的编号 |
| 交叉引用「X」被两根导体用了 | 同一个引用名必须表示同一根导体：改掉其中一个的名字 |
| -1W1: 电缆没有导体 BU / 电缆的导体用完了 | `conduttore=` 写了电缆没有的名字，或导线比导体多：改正或换一根更粗的电缆 |
| -1W1: 导体与物料里的不一致 | 电缆的物料换了：建议的改法会采用物料里的导体 |

到达图纸右边界的电位母线是允许的。

---

## 9. 把已有的原理图（SEE Electrical、EPLAN、AutoCAD…）转进来

用别的软件画好并导出成 PDF 的原理图，可以 **逐页** 转换：读取 PDF（文字和图形），
再改写成文本格式：

1. **页眉信息**：从图框取页号和标题、项目数据和位置
   （`progetto …`、`luogo …`、`pagina <n> "<标题>" luogo=…`）。保持原来的页码编号。
2. **清点**：列出页面上的器件（位号、描述和写在一旁的 technical data）、端子、电位和交叉引用
   （SEE Electrical 把交叉引用写成 /页号.栏号）。
3. **符号**：每个都挑一个最合适的目录 id（常开按钮 → `pb_no`、蘑菇头 → `estop`、线圈 → `coil`、
   常开/常闭触点 → `no`/`nc`、断路器 → `mpcb3`、指示灯 → `lamp`、端子 → `terminal`…）；
   缺的用 `simbolodef`。
4. **几何**：PDF 是 A3（420 × 297 mm）时，PDF 上的毫米坐标可以直接用
   （1 PDF 点 = 0,3528 mm），再取整到 4 mm 网格；否则按比例换算。不需要完全照抄：
   重要的是 **拓扑**（谁和谁相连），并且排布清楚易读。
5. **位号和线号**：**保持原来的**（`-2K1`、导线上的 `n=200.01`）。如果原来的位号遵循另一套规则，
   保留它并说明。
6. **连接**：复现每一根导体；连接点之间用 `collega`，母线上用 T 形连接点。
   检查每个端子上下都有导线，和原图一致。
7. **检查** 这一页（`npm run -s cli -- controlla`）并与 PDF 对照：器件数量、
   每个线圈的触点数、线号、交叉引用。
8. 给用户的 **总结**：转换了哪些页、哪些符号缺失、哪些用 `simbolodef` 定义了、有哪些疑问和差异。

读矢量 PDF 的好用工具：`pdftotext -layout`（文字）、PyMuPDF 的
`page.get_text("dict")`（带坐标的文字）和 `page.get_drawings()`（线条，也就是导线）。

---

## 10. 符号目录和 PLC 卡类型

```text
Catalogo dei simboli (id · nome · lettera di sigla · ruolo · punti di connessione: nome (x,y relativi al punto @, direzione del filo))
  coil · Bobina relè/contattore · K · principale (bobina) · A1 (0,0↑) A2 (0,16↓)
  no · Contatto NA · K · contatto NO · 13 (0,0↑) 14 (0,16↓)
  nc · Contatto NC · K · contatto NC · 11 (0,0↑) 12 (0,16↓)
  co · Contatto in scambio · K · contatto CO · 11 (0,16↓) 12 (-6,0↑) 14 (6,0↑)
  contactor3 · Contatti di potenza 3P · K · contatto power · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  timer_on · Bobina temporizzata (ritardo eccitazione) · K · principale (bobina) · A1 (0,0↑) A2 (0,16↓)
  timer_off · Bobina temporizzata (ritardo diseccitazione) · K · principale (bobina) · A1 (0,0↑) A2 (0,16↓)
  coil_ac · Bobina relè in corrente alternata · K · principale (bobina) · A1 (0,0↑) A2 (0,16↓)
  no_ton · Contatto NA ritardato all'eccitazione · K · contatto NO · 17 (0,0↑) 18 (0,16↓)
  nc_ton · Contatto NC ritardato all'eccitazione · K · contatto NC · 15 (0,0↑) 16 (0,16↓)
  no_toff · Contatto NA ritardato alla diseccitazione · K · contatto NO · 17 (0,0↑) 18 (0,16↓)
  nc_toff · Contatto NC ritardato alla diseccitazione · K · contatto NC · 15 (0,0↑) 16 (0,16↓)
  ol_nc · Contatto NC del relè termico · F · contatto · 95 (0,0↑) 96 (0,16↓)
  ol_no · Contatto NA del relè termico · F · contatto · 97 (0,0↑) 98 (0,16↓)
  pb_no · Pulsante NA · S · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  pb_nc · Pulsante NC · S · dispositivo NC · 11 (0,0↑) 12 (0,16↓)
  estop · Pulsante di emergenza (fungo) · S · dispositivo NC · 11 (0,0↑) 12 (0,16↓)
  selector · Selettore NA · S · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  limit_no · Finecorsa NA · B · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  sensor3 · Sensore di prossimità PNP 3 fili · B · dispositivo · BN (0,0↑) BK (0,20↓) BU (8,20↓)
  selector_nc · Selettore NC · S · dispositivo NC · 11 (0,0↑) 12 (0,16↓)
  key_switch · Selettore a chiave NA · S · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  limit_nc · Finecorsa NC (apertura positiva) · B · dispositivo NC · 11 (0,0↑) 12 (0,16↓)
  limit_nonc · Finecorsa NA + NC · B · dispositivo · 13 (0,0↑) 14 (0,16↓) 21 (8,0↑) 22 (8,16↓)
  pressure_no · Pressostato NA · B · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  thermostat_no · Termostato NA · B · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  level_no · Interruttore di livello (galleggiante) NA · B · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  sensor3_npn · Sensore di prossimità NPN 3 fili · B · dispositivo · BN (0,0↑) BK (0,20↓) BU (8,20↓)
  sensor2 · Sensore di prossimità 2 fili · B · dispositivo · BN (0,0↑) BU (0,20↓)
  photocell · Fotocellula 3 fili · B · dispositivo · BN (0,0↑) BK (0,20↓) BU (8,20↓)
  reed · Sensore magnetico (reed) NA · B · dispositivo NO · 13 (0,0↑) 14 (0,16↓)
  fuse · Fusibile · F · dispositivo · 1 (0,0↑) 2 (0,16↓)
  mcb1 · Interruttore magnetotermico 1P · F · dispositivo · 1 (0,0↑) 2 (0,16↓)
  mcb2 · Interruttore magnetotermico 2P · F · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓)
  mcb3 · Interruttore magnetotermico 3P · Q · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  mpcb3 · Salvamotore 3P · Q · principale (bobina) · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  overload3 · Relè termico 3P · F · principale (bobina) · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  mcb4 · Interruttore magnetotermico 4P (3P+N) · Q · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓) N (24,0↑) N (24,16↓)
  rcd2 · Interruttore differenziale 2P · F · dispositivo · 1 (0,0↑) 2 (0,16↓) N (8,0↑) N (8,16↓)
  rcd4 · Interruttore differenziale 4P · F · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓) N (24,0↑) N (24,16↓)
  rcbo2 · Magnetotermico differenziale 2P · F · dispositivo · 1 (0,0↑) 2 (0,16↓) N (8,0↑) N (8,16↓)
  disconnector3 · Sezionatore 3P · Q · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  switch_disc3 · Interruttore di manovra-sezionatore 3P · Q · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  fuse_disc3 · Sezionatore con fusibili 3P · F · dispositivo · 1 (0,0↑) 2 (0,16↓) 3 (8,0↑) 4 (8,16↓) 5 (16,0↑) 6 (16,16↓)
  fuse_disc1 · Sezionatore con fusibile 1P · F · dispositivo · 1 (0,0↑) 2 (0,16↓)
  surge · Scaricatore di sovratensione · F · dispositivo · L (0,0↑) PE (0,16↓)
  motor3 · Motore trifase · M · dispositivo · U1 (-8,0↑) V1 (0,0↑) W1 (8,0↑) PE (16,0↑)
  motor1 · Motore monofase · M · dispositivo · L (0,0↑) N (8,0↑)
  lamp · Lampada di segnalazione · P · dispositivo · X1 (0,0↑) X2 (0,16↓)
  valve · Elettrovalvola · M · dispositivo · 1 (0,0↑) 2 (0,16↓)
  psu · Alimentatore 230 V AC / 24 V DC · T · dispositivo · L (0,0↑) N (8,0↑) PE (16,0↑) + (0,24↓) - (8,24↓)
  transformer · Trasformatore · T · dispositivo · 1 (0,0↑) 2 (8,0↑) 3 (0,24↓) 4 (8,24↓)
  buzzer · Cicalino · P · dispositivo · X1 (0,0↑) X2 (0,16↓)
  horn · Sirena (avvisatore acustico) · P · dispositivo · X1 (0,0↑) X2 (0,16↓)
  heater · Resistenza di riscaldamento · E · dispositivo · 1 (0,0↑) 2 (0,16↓)
  motor_dc · Motore in corrente continua · M · dispositivo · + (0,0↑) − (8,0↑)
  inverter3 · Inverter (convertitore di frequenza) · U · dispositivo · L1 (0,0↑) L2 (8,0↑) L3 (16,0↑) PE (24,0↑) U (0,32↓) V (8,32↓) W (16,32↓)
  resistor · Resistenza · R · dispositivo · 1 (0,0↑) 2 (0,16↓)
  capacitor · Condensatore · C · dispositivo · 1 (0,0↑) 2 (0,16↓)
  diode · Diodo · R · dispositivo · A (0,0↑) K (0,16↓)
  battery · Batteria · G · dispositivo · + (0,0↑) − (0,16↓)
  plc_di · Ingresso digitale PLC · A · punto I/O PLC · /1 (0,0↑)
  plc_do · Uscita digitale PLC · A · punto I/O PLC · /1 (0,16↓)
  plc_ai · Ingresso analogico PLC · A · punto I/O PLC · /1 (0,0↑)
  plc_ao · Uscita analogica PLC · A · punto I/O PLC · /1 (0,16↓)
  plc_di_var · Ingresso PLC con variabile (1 morsetto) · A · punto I/O PLC · /1 (0,0↑)
  plc_di2_var · Ingresso PLC con variabile (2 morsetti) · A · punto I/O PLC · /1 (0,0↑) VS (8,0↑)
  plc_do_var · Uscita PLC con variabile (1 morsetto) · A · punto I/O PLC · /1 (0,16↓)
  plc_do2_var · Uscita PLC con variabile (2 morsetti P/M) · A · punto I/O PLC · P (0,16↓) M (8,16↓)
  plc_power · Alimentazione scheda PLC (L+ / M) · A · punto I/O PLC · L+ (0,0↑) M (0,16↓)
  ol_breaker · Interruttore (unifilare) · Q · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_mpcb · Salvamotore (unifilare) · Q · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_disconnector · Sezionatore (unifilare) · Q · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_fuse · Fusibile (unifilare) · F · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_contactor · Contattore (unifilare) · K · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_motor · Motore (unifilare) · M · unifilare · /1 (0,0↑)
  ol_transformer · Trasformatore (unifilare) · T · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_vfd · Inverter (unifilare) · U · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_psu · Alimentatore (unifilare) · T · unifilare · /1 (0,0↑) /2 (0,16↓)
  ol_load · Utenza generica (unifilare) · E · unifilare · /1 (0,0↑)
  net_node2 · Nodo di rete 2 porte (IN/OUT) · A · nodo di rete · IN (-16,0←) OUT (16,0→)
  net_node2b · Nodo di rete 2 porte in basso (P1/P2) · A · nodo di rete · P1 (-4,8↓) P2 (4,8↓)
  net_node1 · Nodo di rete 1 porta · A · nodo di rete · P1 (0,8↓)
  net_switch · Switch di rete 5 porte · A · nodo di rete · P1 (-16,8↓) P2 (-8,8↓) P3 (0,8↓) P4 (8,8↓) P5 (16,8↓)
  net_term · Terminazione di bus · R · dispositivo · /1 (0,0↑)
  conn_male · Pin di spina (maschio) · X · pin di connettore · /1 (0,0↑) /2 (0,8↓)
  conn_female · Pin di presa (femmina) · X · pin di connettore · /1 (0,0↑) /2 (0,8↓)
  conn_pair · Pin presa + spina · X · pin di connettore · /1 (0,0↑) /2 (0,12↓)
  terminal · Morsetto · X · morsetto · /1 (0,0↑) /2 (0,8↓)
  terminal_pe · Morsetto PE · X · morsetto · /1 (0,0↑) /2 (0,8↓)
  terminal_disc · Morsetto sezionabile · X · morsetto · /1 (0,0↑) /2 (0,16↓)
  terminal_fuse · Morsetto portafusibile · X · morsetto · /1 (0,0↑) /2 (0,16↓)
  potential · Punto di potenziale · — · potenziale · /1 (0,0→)
  pe · Terra di protezione PE · — · potenziale · /1 (0,0↑)
  fe · Terra funzionale FE · — · potenziale · /1 (0,0↑)
  link · Rimando (partenza) · — · rimando · /1 (0,0↑)
  link_in · Rimando (arrivo) · — · rimando · /1 (0,0↑)

Tipi di scheda PLC (scheda -<sigla> tipo=…; canali DI0…, DO0…, AI0…, AO0… per i simboli plc_di/plc_do/plc_ai/plc_ao)
  cpu-14di-10do-2ai · CPU compatta 14 DI / 10 DO / 2 AI
  cpu-8di-6do · CPU compatta 8 DI / 6 DO
  di8 · Ingressi digitali 8 DI
  di16 · Ingressi digitali 16 DI
  do8 · Uscite digitali 8 DO
  do16 · Uscite digitali 16 DO
  fdi8 · Ingressi safety 8 DI
  fdo8 · Uscite safety 8 DO
  di8-do8 · Ingressi/uscite digitali 8 DI / 8 DO
  di16-do16 · Ingressi/uscite digitali 16 DI / 16 DO
  ai4 · Ingressi analogici 4 AI
  ai8 · Ingressi analogici 8 AI
  ao2 · Uscite analogiche 2 AO
  ao4 · Uscite analogiche 4 AO
  iol4 · Master IO-Link 4 porte
  iol8 · Master IO-Link 8 porte
  bus · Scheda bus (senza I/O)
```

---

## 11. 限制

- 文本格式描述的是原理图页、单线图和网络图；PLC 概览、端子图、列表、柜内布置和封面由程序生成。
- 厂商物料（EDZ）、版本、翻译、列表和电缆的样式、PLC I/O 分组和
  图片都在 OpenWiring 界面里管理（图片仍留在被改写的页面上）。
- 文本里有单个器件的 IP 地址（`ip=`）、网络名或 Profinet 名（`indirizzo=`）和
  网络接口（`interfacce=`）；而 IP 网络、地址自动分配和 *网络地址* 表
  （项目 ▸ 网络页签）、每个站点的 PLC 地址格式（西门子、IEC 61131、Beckhoff TwinCAT `AT %I*`…）
  和线号方案（`{pagina}`、`{quadro}`、`{n:2}`、字母 `{n:A}`、按页预留）
  要在界面里设置：不要在文本里手写。
- 用 `simbolodef` 定义的符号是简单的方框：用户之后可以在符号编辑器里重画它们。
