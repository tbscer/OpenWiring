// Testi multilingua: i testi del progetto si scrivono in italiano e il dizionario di progetto
// ne contiene le traduzioni (inglese, tedesco, cinese). Schemi e PDF si mostrano nella lingua scelta,
// anche in due lingue insieme ("Motore pompa / Pump motor").
import type { Project, Lang, Part } from './types';
import { buildDevices, deviceInfo, partsIndex } from './devices';

export const LANGS: { id: Lang; name: string }[] = [
  { id: 'it', name: 'Italiano' },
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
  { id: 'zh', name: '简体中文' },
];

export const TARGET_LANGS: Exclude<Lang, 'it'>[] = ['en', 'de', 'zh'];

/** Nome della lingua nella tabella del dizionario (stessa intestazione del CSV) */
export const LANG_NAMES: Record<Exclude<Lang, 'it'>, string> = { en: 'English', de: 'Deutsch', zh: '中文' };

/**
 * Dizionario incluso: testi fissi di cartigli e liste e termini elettrici comuni.
 * Chiave in italiano minuscolo → [inglese, tedesco, cinese].
 */
const BUILTIN: Record<string, [string, string, string]> = {
  // Cartiglio, copertina, indice
  'ditta': ['Company', 'Firma', '公司'],
  'progetto': ['Project', 'Projekt', '项目'],
  'pagina': ['Page', 'Seite', '页'],
  'pag.': ['Page', 'Seite', '页'],
  'cliente': ['Customer', 'Kunde', '客户'],
  'data / autore': ['Date / Author', 'Datum / Bearbeiter', '日期 / 作者'],
  'data': ['Date', 'Datum', '日期'],
  'autore': ['Author', 'Bearbeiter', '作者'],
  'disegno n.': ['Drawing no.', 'Zeichnungsnr.', '图号'],
  'dis.': ['Dwg.', 'Zchn.', '图'],
  'rev.': ['Rev.', 'Rev.', '版本'],
  'revisione': ['Revision', 'Revision', '版本'],
  'revisioni': ['Revisions', 'Revisionen', '版本记录'],
  'nessuna revisione congelata': ['No revisions', 'Keine Revisionen', '未冻结版本'],
  'redatto': ['Drawn', 'Erstellt', '制图'],
  'verificato': ['Checked', 'Geprüft', '审核'],
  'approvato': ['Approved', 'Freigegeben', '批准'],
  'indice': ['Table of contents', 'Inhaltsverzeichnis', '目录'],
  'liste': ['Reports', 'Auswertungen', '报表'],
  'schemi': ['Schematics', 'Schaltpläne', '图纸'],
  'pag. pdf': ['PDF page', 'PDF-Seite', 'PDF 页'],
  'commessa': ['Job no.', 'Auftrag', '订单号'],
  'impianto': ['Plant', 'Anlage', '装置'],
  'copertina': ['Cover sheet', 'Deckblatt', '封面'],
  'modifica': ['Change', 'Änderung', '修改'],
  'disegno': ['Drawing', 'Zeichnung', '图号'],
  'nome': ['Name', 'Name', '名称'],
  'proprietario': ['Owner', 'Eigentümer', '所有者'],
  'redatto da': ['Drawn by', 'Erstellt von', '制图'],
  'approvato da': ['Approved by', 'Freigegeben von', '批准'],
  'tipo di documento': ['Document type', 'Dokumenttyp', '文件类型'],
  'stato del documento': ['Document status', 'Dokumentstatus', '文件状态'],
  'titolo': ['Title', 'Titel', '标题'],
  'n. identificazione': ['Identification no.', 'Identifikationsnummer', '标识号'],
  'disegn.': ['Drawn by', 'Zeichner', '制图'],
  'contr.': ['Checked by', 'Geprüft von', '审核'],
  'norma': ['Standard', 'Norm', '标准'],
  'fg.': ['Sheet', 'Blatt', '图幅'],
  'macchina': ['Machine', 'Maschine', '机器'],
  'matricola': ['Serial no.', 'Seriennummer', '出厂编号'],
  'anno': ['Year', 'Jahr', '年份'],
  'ausiliari': ['Auxiliary voltage', 'Steuerspannung', '辅助电源'],
  'potenza installata': ['Installed power', 'Installierte Leistung', '安装功率'],
  'icc presunta': ['Assumed short-circuit current', 'Angenommener Kurzschlussstrom', '估算短路电流'],
  'schema secondo en 60204-1': ['Diagram according to EN 60204-1', 'Schaltplan nach EN 60204-1', '按 EN 60204-1 的电气图'],
  'impresa installatrice': ['Installing company', 'Installationsfirma', '安装单位'],
  'committente': ['Client', 'Bauherr', '委托方'],
  'ubicazione dell\'impianto': ['Plant location', 'Standort der Anlage', '装置位置'],
  'tipo di impianto': ['Plant type', 'Anlagentyp', '装置类型'],
  'oggetto': ['Subject', 'Betreff', '主题'],
  'elaborato': ['Drawing', 'Zeichnung', '图纸'],
  'progettista': ['Designer', 'Planer', '设计者'],
  'responsabile tecnico': ['Technical manager', 'Technisch Verantwortlicher', '技术负责人'],
  'tavola': ['Sheet', 'Tafel', '图号'],
  'scala': ['Scale', 'Maßstab', '比例'],
  'costruttore del quadro': ['Panel manufacturer', 'Schaltschrankhersteller', '柜体制造商'],
  'un': ['Rated voltage', 'Bemessungsspannung', '额定电压'],
  'in': ['Rated current', 'Bemessungsstrom', '额定电流'],
  'icw': ['Short-circuit withstand current', 'Kurzschlussfestigkeit', '短路耐受电流'],
  'frequenza': ['Frequency', 'Frequenz', '频率'],
  'grado ip': ['IP rating', 'Schutzart', '防护等级'],
  'forma': ['Form', 'Form', '形式'],
  'area / unità': ['Area / unit', 'Bereich / Einheit', '区域 / 单元'],
  'impianto elettrico': ['Electrical installation', 'Elektrische Anlage', '电气装置'],
  'emesso': ['Issued', 'Ausgestellt', '已发布'],
  'logo': ['Logo', 'Logo', '标志'],
  'nome progetto': ['Project name', 'Projektname', '项目名称'],
  'nome e descrizione del progetto': ['Project name and description', 'Projektname und Beschreibung', '项目名称和说明'],
  'righe dei dati': ['Data rows', 'Datenzeilen', '数据行'],
  'riquadri delle firme': ['Signature boxes', 'Unterschriftsfelder', '签认栏'],
  'nessuna riga dei dati': ['No data rows', 'Keine Datenzeilen', '没有数据行'],
  'nessun riquadro delle firme': ['No signature boxes', 'Keine Unterschriftsfelder', '没有签认栏'],
  // Titoli delle liste
  'distinta materiali': ['Bill of materials', 'Stückliste', '材料清单'],
  'lista dispositivi': ['Device list', 'Betriebsmittelliste', '元件清单'],
  'lista morsetti': ['Terminal diagram', 'Klemmenplan', '端子清单'],
  'lista connessioni': ['Connection list', 'Verbindungsliste', '连接清单'],
  'lista fili (cablaggio)': ['Wire list (wiring)', 'Drahtliste (Verdrahtung)', '接线清单（线号）'],
  'lista connettori': ['Connector list', 'Steckerliste', '连接器清单'],
  'lista cavi': ['Cable list', 'Kabelliste', '电缆清单'],
  'collegamenti cavi': ['Cable connections', 'Kabelanschlussplan', '电缆接线'],
  'collegamenti di rete': ['Network connections', 'Netzwerkverbindungen', '网络连接'],
  'nodi di rete': ['Network nodes', 'Netzwerkteilnehmer', '网络节点'],
  'piano indirizzi ip': ['IP address plan', 'IP-Adressplan', 'IP 地址规划'],
  'lista i/o plc': ['PLC I/O list', 'SPS-E/A-Liste', 'PLC I/O 清单'],
  'layout quadro': ['Cabinet layout', 'Schaltschrankaufbau', '柜内布置图'],
  'panoramica plc': ['PLC overview', 'SPS-Übersicht', 'PLC 总览'],
  'schema morsettiera': ['Terminal strip diagram', 'Klemmenplan', '端子排图'],
  // Colonne delle liste
  'a': ['To', 'Nach', '至'],
  'da': ['From', 'Von', '自'],
  'articolo': ['Part', 'Artikel', '元件'],
  'documento': ['Document', 'Dokument', '文档'],
  'file o indirizzo': ['File or address', 'Datei oder Adresse', '文件或地址'],
  'elenco documenti allegati': ['List of attached documents', 'Verzeichnis der beigefügten Dokumente', '附件清单'],
  'scheda tecnica': ['Datasheet', 'Datenblatt', '技术数据表'],
  'dichiarazione ce': ['CE declaration', 'CE-Erklärung', 'CE 声明'],
  'dichiarazione ul': ['UL declaration', 'UL-Erklärung', 'UL 声明'],
  'altra dichiarazione': ['Other declaration', 'Sonstige Erklärung', '其他声明'],
  'altro documento': ['Other document', 'Sonstiges Dokument', '其他文件'],
  'canale': ['Channel', 'Kanal', '通道'],
  'cavo': ['Cable', 'Kabel', '电缆'],
  'codice articolo': ['Part number', 'Artikelnummer', '物料编号'],
  'codice ordinazione': ['Order number', 'Bestellnummer', '订货号'],
  'collegato a': ['Connected to', 'Angeschlossen an', '连接到'],
  'colore': ['Colour', 'Farbe', '颜色'],
  'colore / segnale': ['Colour / signal', 'Farbe / Signal', '颜色/信号'],
  'commento': ['Comment', 'Kommentar', '备注'],
  'conduttore': ['Conductor', 'Ader', '导体'],
  'connettore': ['Connector', 'Steckverbinder', '连接器'],
  'costruttore': ['Manufacturer', 'Hersteller', '制造商'],
  'dati tecnici': ['Technical data', 'Technische Daten', '技术参数'],
  'descrizione': ['Description', 'Beschreibung', '描述'],
  'dispositivo': ['Device', 'Betriebsmittel', '设备'],
  'elementi e posizione': ['Elements and location', 'Elemente und Position', '元件与位置'],
  'esterno (sopra)': ['External (top)', 'Extern (oben)', '外部（上方）'],
  'fili': ['Wires', 'Drähte', '导线'],
  'filo est.': ['Ext. wire', 'Draht ext.', '外部导线'],
  'filo int.': ['Int. wire', 'Draht int.', '内部导线'],
  'formazione': ['Construction', 'Aufbau', '芯线结构'],
  'gateway': ['Gateway', 'Gateway', '网关'],
  'indirizzo': ['Address', 'Adresse', '地址'],
  'indirizzo ip': ['IP address', 'IP-Adresse', 'IP 地址'],
  'interno (sotto)': ['Internal (bottom)', 'Intern (unten)', '内部（下方）'],
  'lato 1': ['Side 1', 'Seite 1', '侧 1'],
  'lato 2': ['Side 2', 'Seite 2', '侧 2'],
  'liberi': ['Spare', 'Frei', '空闲'],
  'lunghezza (m)': ['Length (m)', 'Länge (m)', '长度（m）'],
  'luogo': ['Location', 'Ort', '位置'],
  'maschera': ['Subnet mask', 'Subnetzmaske', '子网掩码'],
  'morsettiera': ['Terminal strip', 'Klemmleiste', '端子排'],
  'morsetto': ['Terminal', 'Klemme', '端子'],
  'morsetto 1': ['Terminal 1', 'Klemme 1', '端子 1'],
  'morsetto 2': ['Terminal 2', 'Klemme 2', '端子 2'],
  'morsetto 3': ['Terminal 3', 'Klemme 3', '端子 3'],
  'morsetto 4': ['Terminal 4', 'Klemme 4', '端子 4'],
  'morsetto 5': ['Terminal 5', 'Klemme 5', '端子 5'],
  'n.': ['No.', 'Nr.', '编号'],
  'n. filo': ['Wire no.', 'Drahtnr.', '线号'],
  'nome dispositivo': ['Device name', 'Gerätename', '设备名称'],
  'nome simbolico': ['Symbol name', 'Symbolname', '符号名称'],
  'note': ['Notes', 'Bemerkungen', '备注'],
  'piano': ['Level', 'Etage', '楼层'],
  'pin': ['Pin', 'Pin', '引脚'],
  'pin usati': ['Pins used', 'Belegte Pins', '已用引脚'],
  'ponticello': ['Jumper', 'Brücke', '短接片'],
  'pos.': ['Item', 'Pos.', '序号'],
  'posizione': ['Location', 'Position', '位置'],
  'protocolli': ['Protocols', 'Protokolle', '协议'],
  'protocollo': ['Protocol', 'Protokoll', '协议'],
  'puntale a': ['Ferrule to', 'Aderendhülse nach', '端接至'],
  'puntale da': ['Ferrule from', 'Aderendhülse von', '端接自'],
  'q.tà': ['Qty', 'Menge', '数量'],
  'quadro': ['Cabinet', 'Schaltschrank', '柜'],
  'rete': ['Network', 'Netz', '网络'],
  'scheda': ['Module', 'Baugruppe', '模块'],
  'sezione': ['Cross-section', 'Querschnitt', '截面'],
  'sigla': ['Designation', 'BMK', '位号'],
  'sigle': ['Designations', 'BMK', '位号'],
  'tipo': ['Type', 'Typ', '类型'],
  'usati': ['Used', 'Belegt', '已用'],
  'destinazione esterna': ['External destination', 'Ziel extern', '外部去向'],
  'destinazione interna': ['Internal destination', 'Ziel intern', '内部去向'],
  'filo': ['Wire', 'Draht', '导线'],
  'riserva': ['Spare', 'Reserve', '备用'],
  'morsetti': ['Terminals', 'Klemmen', '端子'],
  'nessuna stazione plc': ['No PLC station', 'Keine SPS-Station', '无 PLC 站'],
  'stazione plc': ['PLC station', 'SPS-Station', 'PLC 站'],
  'collegamenti in campo': ['Field connections', 'Feldanschlüsse', '现场连接'],
  'foglio': ['Sheet', 'Blatt', '图幅'],
  'stato revisione fogli': ['Sheet revision status', 'Revisionsstand der Blätter', '图纸版本状态'],
  'legenda posizioni': ['Item legend', 'Positionslegende', '元件位置表'],
  'legenda posizioni quadro': ['Cabinet item legend', 'Positionslegende Schaltschrank', '柜内位置表'],
  'zona': ['Zone', 'Bereich', '区域'],
  'nessuna posizione numerata': ['No numbered items', 'Keine nummerierten Positionen', '无编号位置'],
  '… le altre nella lista «legenda posizioni quadro»': ['… the others in the «Cabinet item legend» list', '… die übrigen in der Liste «Positionslegende Schaltschrank»', '…其余见«柜内位置表»清单'],
  'cavi': ['cables', 'Kabel', '电缆'],
  'schermato': ['shielded', 'geschirmt', '屏蔽'],
  'tra quadri': ['between cabinets', 'zwischen Schränken', '柜间'],
  'libero': ['spare', 'frei', '空闲'],
  'scorta': ['spare', 'Reserve', '备用'],
  'stazione': ['station', 'Station', '工位'],
  'scheda plc': ['PLC module', 'SPS-Baugruppe', 'PLC 模块'],
  'articoli': ['Items', 'Positionen', '元件'],
  'bus': ['Bus', 'Bus', '总线'],
  'cablaggio cavo': ['Cable wiring', 'Kabelverdrahtung', '电缆敷设'],
  'canalina': ['Duct', 'Kanal', '线槽'],
  'categoria': ['Category', 'Kategorie', '类别'],
  'collegamenti bus fili': ['Bus wire connections', 'Busverdrahtung', '总线连线'],
  'elenco costruttori e fornitori': ['List of manufacturers and suppliers', 'Hersteller- und Lieferantenliste', '制造商和供应商清单'],
  'estremità': ['Ends', 'Enden', '端接'],
  'fermo terminale': ['Terminal end plate', 'Klemmenanschlag', '端子止挡'],
  'fisso': ['Fixed', 'Fest', '固定'],
  'fornitore': ['Supplier', 'Lieferant', '供应商'],
  'indice delle pagine': ['Page index', 'Blattverzeichnis', '图纸索引'],
  'indirizzi di rete': ['Network addresses', 'Netzwerkadressen', '网络地址'],
  'layout del quadro': ['Cabinet layout', 'Schaltschrankaufbau', '柜内布置'],
  'legenda simboli': ['Symbol legend', 'Symbollegende', '符号图例'],
  'lettera': ['Letter', 'Buchstabe', '字母'],
  'lista': ['List', 'Liste', '清单'],
  'metri': ['Metres', 'Meter', '米'],
  'occupazione ripartitori': ['Distribution board occupancy', 'Belegung der Verteilers', '分配箱占用'],
  'pettine': ['Comb', 'Kamm', '梳齿'],
  'pezzi': ['Pieces', 'Stück', '件数'],
  'piani': ['Plans', 'Pläne', '图纸'],
  'piastra di chiusura': ['End plate', 'Abschlussplatte', '端子板'],
  'ponticello a pettine': ['Comb jumper', 'Kammbrücke', '梳齿短接片'],
  'porte': ['Ports', 'Ports', '端口'],
  'rete ip': ['IP network', 'IP-Netz', 'IP 网络'],
  'riempimento canaline': ['Duct fill', 'Kanalbelegung', '线槽填充'],
  'separatore': ['Separator', 'Trenner', '隔板'],
  'sequenza': ['Sequence', 'Sequenz', '顺序'],
  'sequenza morsetti': ['Terminal sequence', 'Klemmenfolge', '端子顺序'],
  'simbolo': ['Symbol', 'Symbol', '符号'],
  'u.m.': ['U.M.', 'U.M.', '单位'],
  'unifilare': ['Single-line diagram', 'Übersichtsschaltung', '单线图'],
  'usato': ['Used', 'Belegt', '已用'],
  // Titoli di pagina tipici
  'schema': ['Schematic', 'Schaltplan', '原理图'],
  'schema elettrico': ['Wiring diagram', 'Schaltplan', '电气原理图'],
  'schema di rete': ['Network diagram', 'Netzwerkplan', '网络图'],
  'schema unifilare': ['Single-line diagram', 'Übersichtsschaltplan', '单线图'],
  'schema unifilare di potenza': ['Single-line power diagram', 'Übersichtsschaltplan Leistung', '功率单线图'],
  'circuito di comando': ['Control circuit', 'Steuerstromkreis', '控制回路'],
  'circuito di potenza': ['Power circuit', 'Hauptstromkreis', '动力回路'],
  'circuiti ausiliari': ['Auxiliary circuits', 'Hilfsstromkreise', '辅助回路'],
  'potenza': ['Power', 'Leistung', '功率'],
  'alimentazione': ['Power supply', 'Einspeisung', '电源'],
  'alimentazione 24 v': ['24 V supply', 'Versorgung 24 V', '24 V 电源'],
  'potenza e alimentazione 24 v': ['Power and 24 V supply', 'Leistung und Versorgung 24 V', '功率与 24 V 电源'],
  'ingressi e uscite plc': ['PLC inputs and outputs', 'SPS-Ein- und Ausgänge', 'PLC 输入与输出'],
  'ingressi plc': ['PLC inputs', 'SPS-Eingänge', 'PLC 输入'],
  'uscite plc': ['PLC outputs', 'SPS-Ausgänge', 'PLC 输出'],
  'layout': ['Layout', 'Aufbau', '布置'],
  'note generali': ['General notes', 'Allgemeine Hinweise', '通用说明'],
  'avviamento motore pompa': ['Pump motor starter', 'Anlauf Pumpenmotor', '水泵电机启动'],
  'esempio openwiring': ['OpenWiring example', 'OpenWiring-Beispiel', 'OpenWiring 示例'],
  // Luoghi
  'quadro elettrico': ['Control cabinet', 'Schaltschrank', '电气控制柜'],
  'quadro master': ['Master cabinet', 'Master-Schaltschrank', '主控柜'],
  'pulsantiera': ['Operator station', 'Bedienstelle', '操作站'],
  'bordo macchina': ['On machine', 'An der Maschine', '设备现场'],
  'cassetta di derivazione': ['Junction box', 'Klemmenkasten', '接线箱'],
  'campo': ['Field', 'Feld', '现场'],
  'altro': ['Other', 'Sonstiges', '其他'],
  // Componenti
  'motore': ['Motor', 'Motor', '电机'],
  'pompa': ['Pump', 'Pumpe', '水泵'],
  'pompa di rilancio': ['Booster pump', 'Druckerhöhungspumpe', '增压泵'],
  'motore pompa': ['Pump motor', 'Pumpenmotor', '水泵电机'],
  'ventilatore': ['Fan', 'Lüfter', '风机'],
  'ventilatore quadro': ['Cabinet fan', 'Schaltschranklüfter', '柜用风扇'],
  'compressore': ['Compressor', 'Kompressor', '压缩机'],
  'nastro trasportatore': ['Conveyor belt', 'Förderband', '输送带'],
  'valvola': ['Valve', 'Ventil', '阀'],
  'elettrovalvola': ['Solenoid valve', 'Magnetventil', '电磁阀'],
  'elettrovalvola di scarico': ['Drain solenoid valve', 'Magnetventil Ablass', '泄压电磁阀'],
  'resistenza': ['Resistor', 'Widerstand', '电阻'],
  'resistenza di terminazione': ['Terminating resistor', 'Abschlusswiderstand', '终端电阻'],
  'riscaldatore': ['Heater', 'Heizung', '加热器'],
  'resistenza anticondensa': ['Anti-condensation heater', 'Heizung Schaltschrank', '防冷凝加热器'],
  'termostato': ['Thermostat', 'Thermostat', '温控器'],
  'pressostato': ['Pressure switch', 'Druckschalter', '压力开关'],
  'flussostato': ['Flow switch', 'Strömungswächter', '流量开关'],
  'galleggiante': ['Float switch', 'Schwimmerschalter', '浮球开关'],
  'sensore': ['Sensor', 'Sensor', '传感器'],
  'sensore induttivo': ['Inductive sensor', 'Induktiver Sensor', '电感式传感器'],
  'sensore capacitivo': ['Capacitive sensor', 'Kapazitiver Sensor', '电容式传感器'],
  'sensore di livello': ['Level sensor', 'Füllstandssensor', '液位传感器'],
  'sensore di temperatura': ['Temperature sensor', 'Temperatursensor', '温度传感器'],
  'sensore di pressione': ['Pressure sensor', 'Drucksensor', '压力传感器'],
  'fotocellula': ['Photoelectric sensor', 'Lichtschranke', '光电传感器'],
  'finecorsa': ['Limit switch', 'Endschalter', '限位开关'],
  'encoder': ['Encoder', 'Drehgeber', '编码器'],
  'inverter': ['Inverter', 'Frequenzumrichter', '变频器'],
  'inverter pompa': ['Pump inverter', 'Frequenzumrichter Pumpe', '水泵变频器'],
  'convertitore di frequenza': ['Frequency converter', 'Frequenzumrichter', '变频器'],
  'avviatore': ['Motor starter', 'Motorstarter', '启动器'],
  'avviatore statico': ['Soft starter', 'Sanftanlasser', '软启动器'],
  'salvamotore': ['Motor protection switch', 'Motorschutzschalter', '电机保护开关'],
  'salvamotore pompa': ['Pump motor protection switch', 'Motorschutzschalter Pumpe', '水泵电机保护开关'],
  'interruttore': ['Switch', 'Schalter', '开关'],
  'interruttore generale': ['Main switch', 'Hauptschalter', '总开关'],
  'interruttore automatico': ['Circuit breaker', 'Leitungsschutzschalter', '自动开关'],
  'interruttore magnetotermico': ['Miniature circuit breaker', 'Leitungsschutzschalter', '微型断路器'],
  'interruttore differenziale': ['Residual current device', 'FI-Schutzschalter', '剩余电流保护器'],
  'differenziale': ['Residual current device', 'FI-Schutzschalter', '剩余电流保护器'],
  'sezionatore': ['Disconnector', 'Trennschalter', '隔离开关'],
  'sezionatore generale': ['Main disconnector', 'Haupttrennschalter', '总隔离开关'],
  'fusibile': ['Fuse', 'Sicherung', '熔断器'],
  'portafusibile': ['Fuse holder', 'Sicherungshalter', '熔断器座'],
  'contattore': ['Contactor', 'Schütz', '接触器'],
  'contattore pompa': ['Pump contactor', 'Schütz Pumpe', '水泵接触器'],
  'contattore di linea': ['Line contactor', 'Netzschütz', '电源接触器'],
  'contattore stella': ['Star contactor', 'Sternschütz', '星形接触器'],
  'contattore triangolo': ['Delta contactor', 'Dreieckschütz', '三角形接触器'],
  'relè': ['Relay', 'Relais', '继电器'],
  'relè ausiliario': ['Auxiliary relay', 'Hilfsrelais', '辅助继电器'],
  'relè termico': ['Thermal overload relay', 'Thermisches Überlastrelais', '热继电器'],
  'relè di sicurezza': ['Safety relay', 'Sicherheitsrelais', '安全继电器'],
  'temporizzatore': ['Timer relay', 'Zeitrelais', '时间继电器'],
  'trasformatore': ['Transformer', 'Transformator', '变压器'],
  'alimentatore': ['Power supply unit', 'Netzteil', '电源装置'],
  'alimentatore 24 v': ['24 V power supply unit', 'Netzteil 24 V', '24 V 电源装置'],
  'protezione alimentatore': ['Power supply protection', 'Absicherung Netzteil', '电源保护'],
  'alimentazione pompa': ['Pump supply', 'Einspeisung Pumpe', '水泵电源'],
  'pulsante': ['Push button', 'Taster', '按钮'],
  'pulsante marcia': ['Start button', 'Taster Start', '启动按钮'],
  'pulsante arresto': ['Stop button', 'Taster Stopp', '停止按钮'],
  'pulsante reset': ['Reset button', 'Taster Quittieren', '复位按钮'],
  'arresto di emergenza': ['Emergency stop', 'Not-Halt', '急停'],
  'arresto emergenza': ['Emergency stop', 'Not-Halt', '急停'],
  'fungo di emergenza': ['Emergency stop button', 'Not-Halt-Taster', '急停蘑菇头按钮'],
  'selettore': ['Selector switch', 'Wahlschalter', '选择开关'],
  'selettore manuale/automatico': ['Manual/automatic selector', 'Wahlschalter Hand/Automatik', '手动/自动选择开关'],
  'lampada': ['Lamp', 'Leuchte', '指示灯'],
  'spia': ['Indicator light', 'Meldeleuchte', '指示灯'],
  'lampada di segnalazione': ['Indicator light', 'Meldeleuchte', '信号灯'],
  'segnalatore acustico': ['Buzzer', 'Summer', '蜂鸣器'],
  'sirena': ['Siren', 'Sirene', '警报器'],
  'presa': ['Socket', 'Steckdose', '插座'],
  'spina': ['Plug', 'Stecker', '插头'],
  'switch': ['Switch', 'Switch', '交换机'],
  'switch profinet': ['Profinet switch', 'Profinet-Switch', 'PROFINET 交换机'],
  'i/o remoto': ['Remote I/O', 'Dezentrale Peripherie', '远程 I/O'],
  'cpu compatta': ['Compact CPU', 'Kompakt-CPU', '紧凑型 CPU'],
  'cpu': ['CPU', 'CPU', 'CPU'],
  'plc': ['PLC', 'SPS', 'PLC'],
  'pannello operatore': ['Operator panel', 'Bediengerät', '操作面板'],
  'illuminazione': ['Lighting', 'Beleuchtung', '照明'],
  'illuminazione quadro': ['Cabinet lighting', 'Schaltschrankbeleuchtung', '柜内照明'],
  'prese di servizio': ['Service sockets', 'Servicesteckdosen', '维修插座'],
  'condizionatore': ['Air conditioner', 'Klimagerät', '空调'],
  'morsetto di terra': ['Earth terminal', 'Schutzleiterklemme', '接地端子'],
  'barra di terra': ['Earth bar', 'Erdungsschiene', '接地母排'],
  'messa a terra': ['Earthing', 'Erdung', '接地'],
  // Funzioni e stati
  'marcia': ['Run', 'Betrieb', '运行'],
  'marcia pompa': ['Pump run', 'Pumpe Ein', '水泵运行'],
  'pompa in marcia': ['Pump running', 'Pumpe läuft', '水泵运行中'],
  'pompa ferma': ['Pump stopped', 'Pumpe steht', '水泵停止'],
  'arresto': ['Stop', 'Stopp', '停止'],
  'avvio': ['Start', 'Start', '启动'],
  'avvio ciclo': ['Cycle start', 'Zyklusstart', '循环启动'],
  'avvio ciclo automatico': ['Automatic cycle start', 'Start Automatikzyklus', '自动循环启动'],
  'livello minimo': ['Minimum level', 'Mindestfüllstand', '最低液位'],
  'livello massimo': ['Maximum level', 'Maximalfüllstand', '最高液位'],
  'livello minimo vasca': ['Tank minimum level', 'Mindestfüllstand Behälter', '液槽最低液位'],
  'livello massimo vasca': ['Tank maximum level', 'Maximalfüllstand Behälter', '液槽最高液位'],
  'guasto': ['Fault', 'Störung', '故障'],
  'allarme': ['Alarm', 'Alarm', '报警'],
  'allarme generale': ['General alarm', 'Sammelstörung', '总报警'],
  'anomalia': ['Fault', 'Störung', '异常'],
  'reset': ['Reset', 'Quittieren', '复位'],
  'ripristino': ['Reset', 'Rücksetzen', '复位'],
  'automatico': ['Automatic', 'Automatik', '自动'],
  'manuale': ['Manual', 'Hand', '手动'],
  'presenza tensione': ['Power on', 'Spannung vorhanden', '有电'],
  'avanti': ['Forward', 'Vorwärts', '正转'],
  'indietro': ['Reverse', 'Rückwärts', '反转'],
  'salita': ['Up', 'Auf', '上升'],
  'discesa': ['Down', 'Ab', '下降'],
  'apertura': ['Open', 'Öffnen', '打开'],
  'chiusura': ['Close', 'Schließen', '关闭'],
  'aperto': ['Open', 'Offen', '打开'],
  'chiuso': ['Closed', 'Geschlossen', '关闭'],
  'protezione': ['Protection', 'Schutz', '保护'],
  'sovraccarico': ['Overload', 'Überlast', '过载'],
  'intervento termico': ['Thermal trip', 'Überlast ausgelöst', '热脱扣'],
  'comando': ['Control', 'Steuerung', '控制'],
  'sicurezza': ['Safety', 'Sicherheit', '安全'],
  'porta': ['Door', 'Tür', '门'],
  'porta quadro': ['Cabinet door', 'Schaltschranktür', '柜门'],
  'riscaldamento': ['Heating', 'Heizung', '加热'],
  'raffreddamento': ['Cooling', 'Kühlung', '冷却'],
  'ventilazione': ['Ventilation', 'Lüftung', '通风'],
  'stella-triangolo': ['Star-delta', 'Stern-Dreieck', '星三角'],
  'stella': ['Star', 'Stern', '星形'],
  'triangolo': ['Delta', 'Dreieck', '三角形'],
  'temperatura': ['Temperature', 'Temperatur', '温度'],
  'pressione': ['Pressure', 'Druck', '压力'],
  'velocità': ['Speed', 'Drehzahl', '速度'],
  'livello': ['Level', 'Füllstand', '液位'],
  'vasca': ['Tank', 'Behälter', '液槽'],
  'serbatoio': ['Tank', 'Tank', '储罐'],
  'acqua': ['Water', 'Wasser', '水'],
  'aria': ['Air', 'Luft', '空气'],
  'olio': ['Oil', 'Öl', '油'],
  'scarico': ['Drain', 'Ablass', '排放'],
  'carico': ['Fill', 'Befüllung', '加载'],
  'linea': ['Line', 'Netz', '线路'],
  'terra': ['Earth', 'Erde', '地'],
  'neutro': ['Neutral', 'Neutralleiter', '中性线'],
  'fase': ['Phase', 'Phase', '相线'],
  'tensione': ['Voltage', 'Spannung', '电压'],
  'corrente': ['Current', 'Strom', '电流'],
  'ingresso': ['Input', 'Eingang', '输入'],
  'uscita': ['Output', 'Ausgang', '输出'],
  'ingressi': ['Inputs', 'Eingänge', '输入'],
  'uscite': ['Outputs', 'Ausgänge', '输出'],
  'ingressi digitali': ['Digital inputs', 'Digitale Eingänge', '数字量输入'],
  'uscite digitali': ['Digital outputs', 'Digitale Ausgänge', '数字量输出'],
  'ingressi analogici': ['Analog inputs', 'Analoge Eingänge', '模拟量输入'],
  'uscite analogiche': ['Analog outputs', 'Analoge Ausgänge', '模拟量输出'],
  'master io-link': ['IO-Link master', 'IO-Link-Master', 'IO-Link 主站'],
  'slave': ['Slave', 'Slave', '从站'],
  'master': ['Master', 'Master', '主站'],
  'ciclo': ['Cycle', 'Zyklus', '循环'],
  'emergenza': ['Emergency', 'Not', '急停'],
  'generale': ['Main', 'Haupt', '总'],
  'ausiliario': ['Auxiliary', 'Hilfs', '辅助'],
  'segnalazione': ['Signal', 'Meldung', '信号'],
  'minimo': ['Minimum', 'Minimum', '最小'],
  'massimo': ['Maximum', 'Maximum', '最大'],
  'rete macchina': ['Machine network', 'Maschinennetz', '设备网络'],
  'non montato': ['Not fitted', 'Nicht bestückt', '未装配'],
  'variabile': ['Variable', 'Variable', '变量'],
  'rack': ['Rack', 'Rack', '机架'],
  'slot': ['Slot', 'Steckplatz', '插槽'],
};

const PREPOSITIONS = new Set(['di', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'per', 'da']);

export const builtinTranslation = (text: string, lang: Lang): string | undefined => {
  if (lang === 'it') return text;
  const e = BUILTIN[text.trim().toLowerCase()];
  if (!e) return undefined;
  const i = lang === 'en' ? 0 : lang === 'de' ? 1 : 2;
  return e[i] ? matchCase(text.trim(), e[i], lang) : undefined;
};

/** Mantiene la minuscola iniziale come nel testo di partenza (non in tedesco: i nomi sono maiuscoli; in cinese non ci sono maiuscole) */
function matchCase(src: string, out: string, lang: Lang): string {
  if (!src || !out || lang === 'de' || lang === 'zh') return out;
  const first = src[0];
  if (first === first.toLowerCase() && first !== first.toUpperCase()) return out[0].toLowerCase() + out.slice(1);
  return out;
}

/** Parte finale non traducibile: numeri, sigle e grandezze ("Pompa 2", "Motore -1M1", "24 V") */
const TAIL = /(\s+(?:[-+=][\w.:]+|\d[\w.,/]*\s*(?:v|a|kw|w|hz|°c|bar|mm²?|m)?(?:\s*(?:ac|dc))?))+$/i;

/**
 * Traduzione proposta: frase intera dal dizionario, altrimenti parola per parola
 * (in inglese e in cinese con le parole in ordine inverso, come "Lampada guasto" → "Fault lamp",
 * "故障指示灯").
 * Restituisce undefined se una parola non è nel dizionario.
 */
export function proposeTranslation(text: string, lang: Exclude<Lang, 'it'>, dict?: Project['dictionary']): string | undefined {
  const src = text.trim();
  if (!src) return undefined;
  const exact = dict?.[src]?.[lang] ?? builtinTranslation(src, lang);
  if (exact) return exact;
  const tail = TAIL.exec(src)?.[0] ?? '';
  const head = src.slice(0, src.length - tail.length).trim();
  if (!head || /^\d/.test(head)) return undefined;
  if (tail) { const h = dict?.[head]?.[lang] ?? builtinTranslation(head, lang); if (h) return `${h}${tail}`; }
  const words = head.split(/\s+/).filter(w => !PREPOSITIONS.has(w.toLowerCase()));
  // Coppie e terne note come frase ("motore pompa") prima delle singole parole
  const out: string[] = [];
  for (let i = 0; i < words.length;) {
    let found: string | undefined; let n = 0;
    for (let k = Math.min(3, words.length - i); k >= 1 && !found; k--) {
      const phrase = words.slice(i, i + k).join(' ');
      found = dict?.[phrase]?.[lang] ?? BUILTIN[phrase.toLowerCase()]?.[lang === 'en' ? 0 : lang === 'de' ? 1 : 2];
      n = k;
    }
    if (!found) return undefined;
    out.push(found);
    i += n;
  }
  // In inglese e in cinese il nome del componente viene dopo il qualificatore ("Fault lamp",
  // "故障指示灯"), in italiano prima ("Lampada guasto")
  const ordered = lang === 'en' || lang === 'zh' ? out.reverse() : out;
  const lowerFirst = (w: string) => (/[A-Z]/.test(w.slice(1)) ? w : w[0].toLowerCase() + w.slice(1));
  // In cinese le parole si mettono di seguito (nessuno spazio fra un termine e l'altro)
  const joined = ordered.map((w, i) => (i && lang === 'en' ? lowerFirst(w) : w)).join(lang === 'zh' ? '' : ' ');
  return `${matchCase(src, joined, lang)}${tail}`;
}

/** Traduzione di un testo nella lingua indicata: dizionario di progetto, poi dizionario incluso */
export function translateText(project: Project, text: string, lang: Lang): string {
  if (lang === 'it' || !text) return text;
  const t = text.trim();
  const exact = project.dictionary?.[t]?.[lang] || builtinTranslation(t, lang);
  if (exact) return exact;
  // Testo con sigla o numero in coda ("Panoramica PLC -3A1", "Pompa 2")
  const tail = TAIL.exec(t)?.[0];
  if (tail) {
    const head = t.slice(0, t.length - tail.length).trim();
    const h = head && (project.dictionary?.[head]?.[lang] || builtinTranslation(head, lang));
    if (h) return `${h}${tail}`;
  }
  return text;
}

/** Testo fisso nella sola lingua di visualizzazione (per etichette corte come "Pag.") */
export const translateFixed = (project: Project, text: string) => translateText(project, text, project.languages?.display ?? 'it');

/** Celle di una lista da tradurre: testi con almeno una parola (non sigle, numeri o posizioni) */
const translatableCell = (s: string) => /\p{L}{3}/u.test(s) && !/^[-+=]/.test(s) && !/^\d/.test(s);

/** Lista tradotta: titolo, intestazioni e celle con testi del dizionario */
export function translateTable<T extends { title: string; columns: string[]; rows: string[][] }>(project: Project, table: T): T {
  const { t, lang, second } = translator(project);
  if (lang === 'it' && !second) return table;
  return { ...table, title: t(table.title), columns: table.columns.map(c => translateFixed(project, c)), rows: table.rows.map(r => r.map(c => (c && translatableCell(c) ? t(c) : c))) };
}

export interface Translator {
  lang: Lang;
  second?: Lang;
  /** Testo nella lingua (o nelle due lingue) di visualizzazione */
  t(text: string | undefined): string;
}

const cache = new WeakMap<Project, Translator>();

/** Traduttore del progetto per schemi e PDF (con la lingua di visualizzazione impostata) */
export function translator(project: Project): Translator {
  const hit = cache.get(project);
  if (hit) return hit;
  const lang = project.languages?.display ?? 'it';
  const second = project.languages?.second && project.languages.second !== lang ? project.languages.second : undefined;
  const memo = new Map<string, string>();
  const tr: Translator = {
    lang, second,
    t(text) {
      if (!text) return text ?? '';
      if (lang === 'it' && !second) return text;
      const m = memo.get(text);
      if (m !== undefined) return m;
      const a = translateText(project, text, lang);
      const b = second ? translateText(project, text, second) : undefined;
      const r = b && b !== a ? `${a} / ${b}` : a;
      memo.set(text, r);
      return r;
    },
  };
  cache.set(project, tr);
  return tr;
}

export interface ProjectText {
  text: string;
  /** Dove compare, es. "Pag. 2 titolo", "-2K1 descrizione" */
  where: string[];
}

/** Testi traducibili del progetto: titoli di pagina, testi liberi, descrizioni, luoghi, commenti PLC */
export function projectTexts(project: Project, library: Part[] = []): ProjectText[] {
  const m = new Map<string, Set<string>>();
  const add = (text: string | undefined, where: string) => {
    const t = text?.trim();
    if (!t || !/\p{L}{2}/u.test(t)) return;
    if (!m.has(t)) m.set(t, new Set());
    m.get(t)!.add(where);
  };
  add(project.info.name, 'Progetto');
  add(project.info.description, 'Progetto');
  for (const pg of project.pages) {
    add(pg.title, `Pag. ${pg.name} titolo`);
    for (const e of pg.elements) if (e.kind === 'text') add(e.text, `Pag. ${pg.name} testo`);
  }
  const parts = partsIndex(project, library);
  for (const d of buildDevices(project).values()) {
    const info = deviceInfo(d.elements, d.main, parts);
    add(info.description, `-${d.tag}`);
    for (const e of d.elements) if (e.inst.plcComment) add(e.inst.plcComment, `-${d.tag} commento PLC`);
  }
  for (const p of project.panels ?? []) { add(p.name, `+${p.code}`); add(p.kind, `+${p.code} tipo`); }
  for (const c of project.cables ?? []) add(c.description, `-${c.tag}`);
  for (const [k, c] of Object.entries(project.connectors ?? {})) add(c.description, `-${k}`);
  for (const c of project.plc.cards) {
    add(c.description, `-${c.tag}`);
    for (const io of Object.values(c.io ?? {})) add(io.comment, `-${c.tag} commento PLC`);
  }
  for (const f of project.titleBlock?.fields ?? []) add(f.label, 'Cartiglio');
  return [...m.entries()].map(([text, w]) => ({ text, where: [...w] })).sort((a, b) => a.text.localeCompare(b.text));
}

/**
 * Riempie le traduzioni mancanti con quelle proposte dal dizionario. Le proposte parola per
 * parola sono segnate come da verificare. Restituisce quante traduzioni sono state aggiunte.
 */
export function autoTranslate(project: Project, library: Part[] = [], langs = TARGET_LANGS): { added: number; missing: number } {
  const dict = (project.dictionary ??= {});
  let added = 0, missing = 0;
  for (const { text } of projectTexts(project, library)) {
    for (const lang of langs) {
      if (dict[text]?.[lang]) continue;
      if (translateText(project, text, lang) !== text) continue; // già tradotto dal dizionario incluso
      const p = proposeTranslation(text, lang, project.dictionary);
      if (!p) { missing++; continue; }
      dict[text] = { ...dict[text], [lang]: p };
      (dict[text].auto ??= []).includes(lang) || dict[text].auto!.push(lang);
      added++;
    }
  }
  return { added, missing };
}

/** Dizionario come tabella CSV (Italiano;English;Deutsch;中文) da far tradurre fuori dal programma */
export function dictionaryCsv(project: Project, library: Part[] = []): string {
  const esc = (s: string) => (/[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = [['Italiano', ...TARGET_LANGS.map(l => LANG_NAMES[l])], ...projectTexts(project, library).map(({ text }) => [text, ...TARGET_LANGS.map(l => translateText(project, text, l) === text && !project.dictionary?.[text]?.[l] ? '' : translateText(project, text, l))])];
  return '﻿' + rows.map(r => r.map(esc).join(';')).join('\r\n');
}

/** Legge un CSV Italiano;English;Deutsch;中文 (anche separato da virgole o tabulazioni) */
export function parseDictionaryCsv(txt: string): Record<string, Partial<Record<Lang, string>>> {
  const lines = txt.replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return {};
  const sep = [';', '\t', ','].find(s => lines[0].includes(s)) ?? ';';
  const parse = (l: string) => {
    const out: string[] = []; let cur = ''; let q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === sep) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map(s => s.trim());
  };
  const head = parse(lines[0]).map(h => h.toLowerCase());
  const col = (names: string[]) => head.findIndex(h => names.some(n => h.startsWith(n)));
  const it = Math.max(0, col(['ital', 'it'])), en = col(['engl', 'en', 'ingl']), de = col(['deut', 'de', 'tedes']), zh = col(['cines', 'zh', '中文', 'chinese', 'cn']);
  const out: Record<string, Partial<Record<Lang, string>>> = {};
  for (const l of lines.slice(1)) {
    const r = parse(l);
    const k = r[it];
    if (!k) continue;
    const e: Partial<Record<Lang, string>> = {};
    if (en >= 0 && r[en]) e.en = r[en];
    if (de >= 0 && r[de]) e.de = r[de];
    if (zh >= 0 && r[zh]) e.zh = r[zh];
    if (e.en || e.de || e.zh) out[k] = e;
  }
  return out;
}
