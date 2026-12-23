// Auto-generated from Filter's verified 4-terminal source audit (pure prototype shells stripped;
// 100% of business pages, drawers, decisions, and exception states preserved).
import type { LocalizedText } from './writing';

export type UserFlowNodeKind =
  | 'entry'
  | 'page'
  | 'substate'
  | 'decision'
  | 'modal'
  | 'exception'
  | 'system';

export type UserFlowEdgePath = 'primary' | 'branch' | 'exception' | 'loop';

export type UserFlowLane = {
  id: string;
  label: LocalizedText;
  x: number;
  y: number;
  w: number;
  h: number;
  count: number;
};

export type UserFlowNode = {
  id: string;
  title: LocalizedText;
  group: LocalizedText;
  kind: UserFlowNodeKind;
  summary: string | LocalizedText;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type UserFlowEdge = {
  from: string;
  to: string;
  label: LocalizedText;
  path: UserFlowEdgePath;
  alwaysShowLabel?: boolean;
  midY?: number;
  labelY?: number;
  selfLoopSide?: 'top' | 'bottom';
};

export type UserFlowGraph = {
  id: string;
  title: LocalizedText;
  caption: LocalizedText;
  width: number;
  height: number;
  compact?: boolean;
  lanes: UserFlowLane[];
  nodes: UserFlowNode[];
  edges: UserFlowEdge[];
};

export type FiltraTerminalFlowId = 'station' | 'console' | 'mobile' | 'screen';

export const FILTRA_USER_FLOWS: Record<FiltraTerminalFlowId, UserFlowGraph> = {
  station: {
    id: 'station',
    width: 3964,
    height: 1886,
    lanes: [
      {
        id: 'station_lane_0',
        label: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        x: 40,
        y: 40,
        w: 2072,
        h: 450,
        count: 14,
      },
      {
        id: 'station_lane_1',
        label: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        x: 2152,
        y: 40,
        w: 1772,
        h: 450,
        count: 15,
      },
      {
        id: 'station_lane_2',
        label: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        x: 40,
        y: 526,
        w: 3872,
        h: 450,
        count: 29,
      },
      {
        id: 'station_lane_3',
        label: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        x: 40,
        y: 1012,
        w: 2972,
        h: 552,
        count: 33,
      },
      {
        id: 'station_lane_4',
        label: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        x: 40,
        y: 1600,
        w: 872,
        h: 246,
        count: 5,
      },
    ],
    nodes: [
      {
        id: 'st_public',
        title: {
          zh: '公共待机屏保',
          en: 'Public Standby Screensaver',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'entry',
        summary:
          '默认入口，显示大时钟、日期及顶栏「正常可用」刘海状态，点击或刷卡唤醒入站。',
        x: 64,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'st_public_alert',
        title: {
          zh: '待机告警与降级横幅态',
          en: 'Standby Alert & Degraded Banner',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'substate',
        summary:
          '满仓、通道故障、缺货、右口故障、维护中、升级中或培训中时展示告警横幅与转站提示。',
        x: 364,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'st_public_unclaimed',
        title: {
          zh: '待机未取倒计时胶囊',
          en: 'Standby Unclaimed Countdown',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'substate',
        summary:
          '展示出货口 60s 收回暂存道或检测口 60s 锁紧保管后遗留回收的实时倒计时。',
        x: 364,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_face',
        title: {
          zh: '人脸识别唤醒屏',
          en: 'Face Recognition Wake Screen',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'page',
        summary:
          '靠近或点击待机直达 60fps 光学进度环刷脸；无摄像头走轮廓兜底，暂停态带预览通过/失败键。',
        x: 364,
        y: 343,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_face_verified',
        title: {
          zh: '人脸识别通过态',
          en: 'Face Recognition Verified',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'substate',
        summary:
          '绿环闭合展示姓名/区队/工号，零按钮停留 0.9s 后自动分发 IDENTIFY。',
        x: 664,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_face_fail',
        title: {
          zh: '人脸识别 · 原位失败态',
          en: 'Face Recognition Failed',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'exception',
        summary:
          '安全帽/煤灰/光线致未匹配档案，支持重新识别或切换刷定位卡、密码登录。',
        x: 664,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_card',
        title: {
          zh: '刷定位卡验证',
          en: 'Badge Scan Screen',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'page',
        summary:
          '射频感应盘等待贴卡，触发后 520ms 钴蓝进度环充能读取矿区定位卡。',
        x: 964,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_card_verified',
        title: {
          zh: '刷定位卡通过态',
          en: 'Badge Scan Verified',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'substate',
        summary:
          '绿环闭合展示身份信息，0.85s 后自动进入工人主页或管理二次验证。',
        x: 1264,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_card_lost',
        title: {
          zh: '刷定位卡 · 挂失拦截态',
          en: 'Lost Badge Blocked',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'exception',
        summary:
          '警示红拒止已挂失定位卡并写 SecurityEvent，提示改用刷脸、密码或联系库房。',
        x: 1264,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_card_unknown',
        title: {
          zh: '刷定位卡 · 未登记态',
          en: 'Unregistered Badge Notice',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'exception',
        summary: '琥珀提示未绑定矿区工号，可重刷或改用人脸、工号 + PIN 登录。',
        x: 1264,
        y: 343,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_pin',
        title: {
          zh: '工号 + PIN 应急登录',
          en: 'Employee ID + PIN Login',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'page',
        summary:
          '忘带卡或遮脸兜底：双轨录入 E 工号与 4 位 PIN，支持工人与管理账户（无重试锁定）。',
        x: 1564,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_pin_err',
        title: {
          zh: '工号或 PIN 校验失败态',
          en: 'ID or PIN Invalid Error',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'exception',
        summary:
          '未找到工号或 PIN 不正确时原位抖动报错并清空 PIN 重输，不触发账户锁定。',
        x: 1864,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wake_pin_verified',
        title: {
          zh: '工号 + PIN 通过态',
          en: 'ID + PIN Verified',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'substate',
        summary:
          '0.85s 自动进站：工人进主页，管理账户（E9001/E9002）直达维护工作台跳过 2FA。',
        x: 1864,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_auth_route',
        title: {
          zh: '身份与培训门控分流',
          en: 'Identity & Training Gate',
        },
        group: {
          zh: '闭环 A · 入站识别',
          en: 'Loop A · Entry & ID',
        },
        kind: 'decision',
        summary:
          '维护/重启/升级拒入；培训中拒非虚拟学员；工人进主页，管理刷脸/刷卡进 2FA。',
        x: 1564,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_normal',
        title: {
          zh: '工人主页 · 正常佩戴态',
          en: 'Worker Home (Normal)',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '显示预计可用天数与双滤盒游标翼（含规则变更提示徽标），支持随时插盒复测。',
        x: 64,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_new',
        title: {
          zh: '工人主页 · 新员工入站态',
          en: 'Worker Home (New Hire)',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '2 步入站追踪器引导新员工先看「3 步操作速览」再领取首批 2 只新滤盒。',
        x: 64,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_new_nomask',
        title: {
          zh: '新员工待领面罩态',
          en: 'New Hire Mask Pending',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '新员工未建档领面罩（isNew && !kit）时阻塞领滤盒，指引先去库房试戴领 M-600。',
        x: 364,
        y: 880,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_low',
        title: {
          zh: '主页余量偏低与降级态',
          en: 'Home Low Margin / Degraded',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '最低余量 <25% 或预计 <2 天提醒复测换新，并提前告知单口/缺货/满仓限制。',
        x: 364,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_mask_renew',
        title: {
          zh: '主页面罩到期提醒态',
          en: 'Home Mask Expiring Notice',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '面罩 ≤30 天到期提示去库房换领，不阻塞插盒；点「知道了」置 skipMask 忽略。',
        x: 364,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_condemned',
        title: {
          zh: '主页已判废待交回态',
          en: 'Home Condemned Return',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '名下滤盒已判废：正常直接插回换新；缺货交回记额转站；不可回收则直接指引 2 号站。',
        x: 364,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_owed',
        title: {
          zh: '主页欠交回置顶态',
          en: 'Home Owed Return Prompt',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '置顶提醒按期把欠交旧盒插入左口 A 免测回收（逾期可自动转为报失审批）。',
        x: 664,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_pickup',
        title: {
          zh: '主页待取 / 可领态',
          en: 'Home Pickup & Claimable',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '覆盖在口未取、暂存道待取、遗留回收待领/待审、补发已批、首次配发及纯额度可领。',
        x: 664,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_home_empty',
        title: {
          zh: '主页无在用滤盒态',
          en: 'Home No Active Filters',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '无滤盒且无额度时给出「申请补发」入口；有在途审批单则展示审批中状态。',
        x: 664,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_one_wait',
        title: {
          zh: '单盒插入 · 等待第二个',
          en: 'Single Filter Wait (10s)',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '只插入左盒后右口倒计时等待 10s，可补插第 2 只、取消或超时进入询问页。',
        x: 664,
        y: 880,
        w: 224,
        h: 72,
      },
      {
        id: 'st_one_missing',
        title: {
          zh: '只带一个 · 欠交回询问',
          en: 'Second Filter Missing Prompt',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '询问另一只滤盒去向：「只测这一个」或「另一个丢了」（记报失单并单测）。',
        x: 964,
        y: 829,
        w: 224,
        h: 72,
      },
      {
        id: 'st_testing',
        title: {
          zh: '实时阻力检测中',
          en: 'Live Resistance Testing',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '85 L/min 恒流采样 6s（双口/单口/依次测/旧版迁移），途中拔出或取消本次作废。',
        x: 1264,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_seq_next',
        title: {
          zh: '单口降级 · 依次测第二个',
          en: 'Single-Port Sequential Next',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '右口故障时仅用左口依次测：首只合格取换测第 2 只；首只判废直接回收第 2 只。',
        x: 1564,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_test_decision',
        title: {
          zh: '检测结果与回收条件判定',
          en: 'Test Result & Recycle Gate',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'decision',
        summary:
          '按迁移/无效次数/合格/判废分流；判废时再检回收仓是否满仓、通道是否正常。',
        x: 1864,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_result_pass',
        title: {
          zh: '检测结果 · 合格取回',
          en: 'Test Result: Pass',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary: '展示预计可用时间/余量及双翼阻力读数，检测口已松开等待取回。',
        x: 2164,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'st_result_pass_remind',
        title: {
          zh: '合格未取提醒态',
          en: 'Pass Unclaimed Reminder',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '合格 10s 未取语音和灯环闪烁提醒；再 50s 仍未取则锁紧保管并退回待机。',
        x: 2464,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_result_invalid',
        title: {
          zh: '检测结果 · 无效排查',
          en: 'Test Result: Invalid (1st)',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '第 1 次无效三联光学检视排查（按到底 / 查裂纹 / 擦芯片），可重插复测。',
        x: 2164,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'st_result_invalid_damage',
        title: {
          zh: '检测结果 · 连续无效疑似破损',
          en: 'Test Result: Suspected Damage',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '连续 2 次无效高亮裂纹密封检视，提供「报损换新」主操作与「不报损」。',
        x: 2164,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_result',
        title: {
          zh: '判废换新 · 回收落仓',
          en: 'Exchange: Condemned Recycle',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary: '判废、交回或迁移旧滤盒在 3.5s 后自动向后释放直落单向回收仓。',
        x: 2164,
        y: 880,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_drop',
        title: {
          zh: '报损投入口拍照留证态',
          en: 'Damage Chute Photo Drop',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '报损专用：指引将破损滤盒投入右下方投入口并自动拍照留证后进入回收。',
        x: 2464,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_owed',
        title: {
          zh: '补交欠交旧盒免测回收态',
          en: 'Owed Return Direct Recycle',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary: '左口读到欠交旧盒 UID 后免测直落回收仓、记额 +1 并清零欠账。',
        x: 964,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_recycle',
        title: {
          zh: '回收已确认记额态',
          en: 'Recycle Confirmed & Credit',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '单向落仓确认并记额（含只还 1 个透支记欠与报损超限先换待复核状态）。',
        x: 2764,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_dispense',
        title: {
          zh: '换新出货与 RFID 核验态',
          en: 'Exchange Dispensing & Failover',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '从货道推新并做 RFID 核验；遇货道卡货自动停用该道并切备用货道重出。',
        x: 3064,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_take',
        title: {
          zh: '判废换新 · 出货口取新',
          en: 'Exchange: Collect New Pair',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '出货口亮灯就位等待取走 2 只新盒；此刻为提交点，取走才扣额绑定。',
        x: 3364,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exchange_done',
        title: {
          zh: '换新完成收尾态',
          en: 'Exchange Complete',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '6s 自动回待机，展示翡翠印章、新滤盒 UID 与可选的欠交回截止日提醒。',
        x: 3664,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'st_claim',
        title: {
          zh: '纯领取新滤盒',
          en: 'Pure Filter Claim Confirm',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'page',
        summary:
          '核对领取数量与来源（首次配发/暂存件/已批补发/遗留回收/先发待复核/额度）。',
        x: 964,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'st_claim_dispense',
        title: {
          zh: '纯领取正在出货态',
          en: 'Claim Dispensing',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '从暂存货道或正常货道出货并核验 RFID；遇卡货自动切备用货道重出。',
        x: 1264,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_claim_take',
        title: {
          zh: '纯领取 · 出货口取新',
          en: 'Claim: Collect New Pair',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary: '出货口就位等待取走新滤盒，60s 未取自动收回暂存道。',
        x: 1564,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_claim_done',
        title: {
          zh: '领取完成收尾态',
          en: 'Claim Complete',
        },
        group: {
          zh: '闭环 B · 测换核心主线',
          en: 'Loop B · Core Test & Swap',
        },
        kind: 'substate',
        summary:
          '6s 自动收尾；若为新员工且未看速览则衔接 3 步速览，否则回待机。',
        x: 1864,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'st_apply_form',
        title: {
          zh: '异常报损 / 补发选择',
          en: 'Damage / Supplement Choice',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '三联选择：坏了带在身边（投口换新）、丢了带不回、特殊作业多领。',
        x: 3376,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'st_applied_adv',
        title: {
          zh: '申请提交回执 · 先发记额',
          en: 'Application Receipt (Advanced)',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '无未结清先发时立即记额 +2 并推送事后复核，支持点「立即领取新滤盒」。',
        x: 3676,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_applied_pending',
        title: {
          zh: '申请提交回执 · 等待审批',
          en: 'Application Receipt (Pending)',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'substate',
        summary:
          '已有未结清先发时的补发/报失或超限报损回执，推送矿方审批通过后可领。',
        x: 3676,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exception',
        title: {
          zh: '异常拦截与转站指引',
          en: 'Exception & Redirect Screen',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '统一异常模板（reject/transfer/empty/hold 四种光学图示与确认/返回底栏）。',
        x: 3076,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_security',
        title: {
          zh: '归属 / 未贴码 / 重复迁移拦截',
          en: 'Ownership / Untagged / Migrated Block',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary:
          '他人名下滤盒、未登记非滤盾/未贴码或已完成过迁移的旧版滤盒，均拒锁拦截。',
        x: 2176,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_no_filter',
        title: {
          zh: '无名下滤盒拦截',
          en: 'No Registered Filters Block',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary: '非迁移插入但名下滤盒为空时拦截，提供「申请补发」主入口。',
        x: 2176,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_bin_blocked',
        title: {
          zh: '回收仓满 / 通道故障拦截',
          en: 'Recycle Unavailable Redirect',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary:
          '判废、交回或补交时若本站不能回收，松开旧盒并指引前往 2 号站。',
        x: 2176,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_stock_out',
        title: {
          zh: '缺货转站拦截',
          en: 'Out-of-Stock Redirect',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary: '本站缺货时保护已有额度或批准不变，引导前往 2 号站刷卡领取。',
        x: 2176,
        y: 394,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_chute_fail',
        title: {
          zh: '回收通道未确认故障拦截',
          en: 'Chute Unconfirmed Fault Block',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary:
          '落仓未确认时拒发额度，置 chuteFault=true 并通知矿方库房人工处理。',
        x: 2476,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'st_exc_pair_incomplete',
        title: {
          zh: '欠交回上限拒透支拦截',
          en: 'Pair Incomplete (No Overdraft)',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'exception',
        summary:
          '已有欠交回时仅交回 1 只禁止再先换一对，提供「报失另一个」入口。',
        x: 2476,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_onboard_guide',
        title: {
          zh: '3 步操作速览',
          en: '3-Step Quick Guide',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '靠近刷脸、插盒右旋 90°、绿取红换图解；新员工衔接首领，老员工可回看。',
        x: 2476,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_mine',
        title: {
          zh: '我的 · 个人防护档案',
          en: 'My Profile & Applications',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '单列合并展示面罩、滤盒、额度/欠交、本月报损与申请进度条（tab=applications 仅高亮计数）。',
        x: 2476,
        y: 394,
        w: 224,
        h: 72,
      },
      {
        id: 'st_goodbye',
        title: {
          zh: '完成收尾帧',
          en: 'Farewell Completion Screen',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'page',
        summary:
          '合格取回、补交还清、留口取回或入门完成后的 2.5s 翡翠印章送别页。',
        x: 3076,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_away_unclaimed',
        title: {
          zh: '离场 / 超时未取处理',
          en: 'Walk-Away & Timeout Handler',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'system',
        summary:
          '人走后流动步继续，停等步转为在口锁紧保管或出货口未取并回到待机倒计时。',
        x: 2776,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'st_port_recycle_hold',
        title: {
          zh: '检测口遗留回收结算',
          en: 'Port Leftover Recycle',
        },
        group: {
          zh: '闭环 C · 工人例外与自查',
          en: 'Loop C · Exceptions & Self-Check',
        },
        kind: 'system',
        summary:
          '保管 60s 到或下一人插口时落仓记额；超限先发待复核或转审批；满仓继续保管。',
        x: 2776,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_pin',
        title: {
          zh: '管理侧二步验证 PIN',
          en: 'Admin 2FA PIN Verification',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '管理刷脸/刷卡后的二步验证：输满任意 4 位数字或点「企微手机端一键确认」。',
        x: 64,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_pin_exit_train',
        title: {
          zh: '退出培训管理验证 PIN',
          en: 'Exit Training PIN Verify',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '点击顶栏「退出培训」进入的管理 PIN 验退态（intent=exit-training）。',
        x: 64,
        y: 1315,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_wb',
        title: {
          zh: '维护工作台',
          en: 'Maintenance Workbench',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '机柜 4 货道、暂存、检测口 A/B 与回收仓直达入口，底部按角色隔离 3 项工具。',
        x: 364,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_wb_remote_bar',
        title: {
          zh: '远程协助授权横幅',
          en: 'Remote Assist Banner',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'modal',
        summary:
          '仅远程协助请求或进行中浮现：支持同意/拒绝授权与留痕结束会话。',
        x: 664,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'st_status_diag_popover',
        title: {
          zh: '顶栏硬件与通信诊断浮层',
          en: 'Header Hardware Diagnostics Popover',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'modal',
        summary:
          '仅管理员可点开顶栏图标组：查看 4G、远程、双口校准、回收仓、库存与门锁版本。',
        x: 664,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_replenish_ready',
        title: {
          zh: '换料盒补货 · 选道开舱',
          en: 'Replenish: Select Lanes',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '预选任务或低水位货道（禁用 E21 卡货道），确认备料后解锁发放模块门。',
        x: 664,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_replenish_swap',
        title: {
          zh: '换料盒补货 · 亮灯换盒感应',
          en: 'Replenish: Lit-Lane Swap',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '模块门开启实时感应抽出旧盒与推入新盒 RFID 核验；未动料盒前可关门取消。',
        x: 1264,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_replenish_wrong',
        title: {
          zh: '补货料盒红灯校验异常',
          en: 'Replenish RFID Mismatch',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary:
          '未插紧、无码或型号不符时硬拦截禁关门；可重插修复或停用该道并报修。',
        x: 1864,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_replenish_summary',
        title: {
          zh: '换料盒补货 · 装柜单确认',
          en: 'Replenish: Load Sheet Summary',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '关门汇总新装入库、带回旧盒余量与异常剔除，确认后更新库存恢复服务。',
        x: 1864,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_ready',
        title: {
          zh: '回收仓清运 · 确认开仓',
          en: 'Bin Clearance: Ready',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary: '显示仓内废旧滤盒数量与占用比例，点击解锁回收仓门进入换袋。',
        x: 664,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_open',
        title: {
          zh: '回收仓清运 · 换袋作业',
          en: 'Bin Clearance: Bag Swap',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '仓门解锁取出满袋并套入新空袋，支持关门取消清运。',
        x: 1264,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_bagged',
        title: {
          zh: '回收仓清运 · 待关门判空',
          en: 'Bin Clearance: Ready to Close',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '新空袋已就位，等待关上回收仓门触发红外对射自动判空。',
        x: 1864,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_checking',
        title: {
          zh: '回收仓红外判空核验中',
          en: 'Bin IR Empty Check',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '关门后 1.8s 红外光路自动扫描复核仓内已清空。',
        x: 2464,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_residual',
        title: {
          zh: '红外判空拦截 · 仓内滞留',
          en: 'Bin IR Obstruction Blocked',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary:
          '检测到滞留物或袋口遮挡时禁止清零，可重新解锁开仓检查或取消清运。',
        x: 2764,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_bin_result',
        title: {
          zh: '清运单确认与归零',
          en: 'Bin Clearance Manifest',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '红外通过后核对清运数量，确认生成电子清运单同步控制台并清零计数。',
        x: 2764,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_temp_issue',
        title: {
          zh: '临时领取滤盒（矿方）',
          en: 'Temporary Filter Issue (Mine)',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '矿方专属视察/来宾直领页，支持数量加减与 2/4/6/10 快捷档选择。',
        x: 664,
        y: 1468,
        w: 224,
        h: 72,
      },
      {
        id: 'st_temp_reason_dropdown',
        title: {
          zh: '临时领取事由下拉选单',
          en: 'Temp Issue Reason Dropdown',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'modal',
        summary: '5 项预设领取事由 listbox 弹层，支持外部点击与 Esc 收起。',
        x: 1264,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_temp_done',
        title: {
          zh: '临时领取完成回执',
          en: 'Temp Issue Receipt',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '展示已出货数量并引导出货口取件，可继续领取或返回工作台。',
        x: 1264,
        y: 1468,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_std',
        title: {
          zh: '检测口校准 · 标准件采样',
          en: 'Calibration: Standards & Sample',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '按序插入低阻 S-120 与高阻 S-280 标准件，各执行 2.5s 恒流采样。',
        x: 964,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_expired',
        title: {
          zh: '校准拦截 · 标准件过期',
          en: 'Calibration Expired Standard',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary: '红灯拒收过期证书标准件，需拔出换有效期内标准件重插。',
        x: 1264,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_mine',
        title: {
          zh: '检测口校准 · 对比（矿方）',
          en: 'Calibration Compare (Mine Ops)',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '矿方视角仅展示漂移标尺与校前后阻力对比，隐藏底层 k/b 系数微调。',
        x: 1564,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_vendor',
        title: {
          zh: '检测口校准 · 对比（厂家）',
          en: 'Calibration Compare (Vendor)',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '厂家专属视角开放 k/b 手动微调（强审计留痕）、恢复标定值及导出原始数据（本地状态）。',
        x: 1564,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_drift',
        title: {
          zh: '校准漂移超限拦截',
          en: 'Calibration Drift Over Limit',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary:
          '系数变化 >±8%：矿方禁止采用只能报修滤盾或放弃；厂家可强审计「仍然采用」。',
        x: 2164,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_verify',
        title: {
          zh: '检测口校准 · 复测验证',
          en: 'Calibration Re-Verify S-120',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '写入新系数后再次按入 S-120 执行 2.5s 复测确认偏差合格。',
        x: 2464,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_cal_done',
        title: {
          zh: '检测口校准完成回执',
          en: 'Calibration Complete',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '复测通过重置 90 天校准周期并写审计日志，点击返回工作台。',
        x: 2764,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_fault_steps',
        title: {
          zh: '故障引导排除 · 分步图解',
          en: 'Fault Guided Steps',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '支持 E21-L* 卡货、E31 回收通道、E11 右口读卡三类故障 4 步 CAD 单步指引。',
        x: 964,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_fault_verify',
        title: {
          zh: '故障自动复位验证中',
          en: 'Fault Auto-Verification',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '关门后自动空转执行机构 2.5s 验证故障是否消除。',
        x: 1564,
        y: 1315,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_fault_fail',
        title: {
          zh: '故障验证未通过',
          en: 'Fault Verification Failed',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary:
          '仍检测到故障信号：可选择「再试一次」重排或一键报修滤盾附 7 天日志。',
        x: 2164,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_fault_ok',
        title: {
          zh: '故障已排除完成态',
          en: 'Fault Cleared',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary: '验证通过清除站点故障标记，翡翠印章提示返回工作台恢复服务。',
        x: 2164,
        y: 1366,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_parts',
        title: {
          zh: '整机部件自检（厂家）',
          en: 'Parts Self-Test (Vendor)',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '9 项传感与执行器垂直队列，支持单项点击复测或全部顺序自检（0.9s/项）。',
        x: 964,
        y: 1315,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_system',
        title: {
          zh: '网络、显示与语音',
          en: 'Network, Display & Audio',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'page',
        summary:
          '主题、语言、语音三档切换（静音/标准/井口高音）及 4G/规则只读/名册/固件版本。',
        x: 964,
        y: 1417,
        w: 224,
        h: 72,
      },
      {
        id: 'st_admin_system_vendor',
        title: {
          zh: '原厂日志诊断与升级检查',
          en: 'Vendor Logs & OTA Check',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'substate',
        summary:
          '仅厂家可见：导出 7 天诊断日志、检查 v2.4.1 更新（置 pendingUpgrade 空闲升级）。',
        x: 1564,
        y: 1417,
        w: 224,
        h: 72,
      },
      {
        id: 'st_door_open_guard',
        title: {
          zh: '柜门未关退出拦截',
          en: 'Door-Open Exit Guard',
        },
        group: {
          zh: '闭环 D · 现场物理运维',
          en: 'Loop D · Field Maintenance',
        },
        kind: 'exception',
        summary:
          '补货开舱、清运开仓或排障步骤中拒绝退出维护，仅记 DoorOpenWarning 事件。',
        x: 2464,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'st_sys_booting',
        title: {
          zh: '断电重启与日志恢复',
          en: 'Power-Loss Boot & Recovery',
        },
        group: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        kind: 'system',
        summary:
          '6 步启动自检与保守回滚报告（宁可少记不可多记），3.5s 自动恢复待机。',
        x: 664,
        y: 1648,
        w: 224,
        h: 72,
      },
      {
        id: 'st_sys_upgrading',
        title: {
          zh: '系统升级安装态',
          en: 'System Upgrading State',
        },
        group: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        kind: 'system',
        summary:
          '无独立页面：在待机页顶栏与横幅显示升级中，5s 后写新版本并重启进入自检。',
        x: 64,
        y: 1648,
        w: 224,
        h: 72,
      },
      {
        id: 'st_sys_offline_queue',
        title: {
          zh: '离线缓冲与联网幂等同步',
          en: 'Offline Queue & Cloud Sync',
        },
        group: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        kind: 'system',
        summary:
          '4G 断网照常对工人服务且事件本地排队；联网后幂等上传并拉取挂起规则与流水。',
        x: 64,
        y: 1750,
        w: 224,
        h: 72,
      },
      {
        id: 'st_sys_training',
        title: {
          zh: '培训模式外框态',
          en: 'Training Mode Frame',
        },
        group: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        kind: 'system',
        summary:
          '4px 琥珀外框与顶边「退出培训」；仅接待虚拟学员甲/乙且库存回收仓不变。',
        x: 364,
        y: 1699,
        w: 224,
        h: 72,
      },
      {
        id: 'st_rule_ledger_sync',
        title: {
          zh: '判废规则切换与额度流水同步',
          en: 'Rule Activation & Ledger Sync',
        },
        group: {
          zh: '扩展模式（L3）',
          en: 'Extended Mode (L3)',
        },
        kind: 'system',
        summary:
          '规则生效重算余量生成主页变更提示；离线两站领用汇总负数触发对账异常。',
        x: 664,
        y: 1750,
        w: 224,
        h: 72,
      },
    ],
    edges: [
      {
        from: 'st_public',
        to: 'st_public_alert',
        label: {
          zh: '站态异常/维护/升级',
          en: 'Station alert or degraded',
        },
        path: 'exception',
      },
      {
        from: 'st_public',
        to: 'st_public_unclaimed',
        label: {
          zh: '有遗留未取滤盒',
          en: 'Unclaimed filter active',
        },
        path: 'branch',
      },
      {
        from: 'st_public_unclaimed',
        to: 'st_port_recycle_hold',
        label: {
          zh: '检测口 60s 到期',
          en: 'Port hold 60s elapsed',
        },
        path: 'exception',
      },
      {
        from: 'st_public_unclaimed',
        to: 'st_public',
        label: {
          zh: '出货口 60s 收回暂存',
          en: 'Outlet retracted to staging',
        },
        path: 'loop',
      },
      {
        from: 'st_public',
        to: 'st_wake_face',
        label: {
          zh: '点击/靠近唤醒刷脸',
          en: 'Tap or approach (Face ID)',
        },
        path: 'primary',
      },
      {
        from: 'st_public',
        to: 'st_wake_card',
        label: {
          zh: '进入刷定位卡页',
          en: 'Open badge scan',
        },
        path: 'branch',
      },
      {
        from: 'st_public',
        to: 'st_wake_pin',
        label: {
          zh: '进入工号+PIN',
          en: 'Open ID + PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_public',
        to: 'st_admin_pin',
        label: {
          zh: '硬件区直刷管理卡',
          en: 'Admin badge tap directly',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_face',
        to: 'st_wake_face_verified',
        label: {
          zh: '扫描环走满',
          en: 'Scan ring complete',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_face',
        to: 'st_wake_face_fail',
        label: {
          zh: '人脸识别失败',
          en: 'Face match failed',
        },
        path: 'exception',
      },
      {
        from: 'st_wake_face_fail',
        to: 'st_wake_face',
        label: {
          zh: '重新识别',
          en: 'Retry Face ID',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_face_fail',
        to: 'st_wake_card',
        label: {
          zh: '切换刷定位卡',
          en: 'Switch to badge',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_face_fail',
        to: 'st_wake_pin',
        label: {
          zh: '切换密码登录',
          en: 'Switch to ID + PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_face_fail',
        to: 'st_public',
        label: {
          zh: '返回待机',
          en: 'Back to standby',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_face',
        to: 'st_public',
        label: {
          zh: '20s 超时/返回',
          en: '20s timeout or back',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_card',
        to: 'st_wake_card_verified',
        label: {
          zh: '读卡核验通过',
          en: 'Badge verified',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_card',
        to: 'st_wake_card_lost',
        label: {
          zh: '刷挂失卡',
          en: 'Lost badge detected',
        },
        path: 'exception',
      },
      {
        from: 'st_wake_card',
        to: 'st_wake_card_unknown',
        label: {
          zh: '刷未登记卡',
          en: 'Unknown badge detected',
        },
        path: 'exception',
      },
      {
        from: 'st_wake_card_lost',
        to: 'st_wake_card',
        label: {
          zh: '重新刷卡',
          en: 'Retry badge',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_card_lost',
        to: 'st_wake_face',
        label: {
          zh: '改用人脸识别',
          en: 'Switch to Face ID',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card_lost',
        to: 'st_wake_pin',
        label: {
          zh: '改用密码登录',
          en: 'Switch to ID + PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card_unknown',
        to: 'st_wake_card',
        label: {
          zh: '重新刷卡',
          en: 'Retry badge',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_card_unknown',
        to: 'st_wake_face',
        label: {
          zh: '改用人脸识别',
          en: 'Switch to Face ID',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card_unknown',
        to: 'st_wake_pin',
        label: {
          zh: '改用密码登录',
          en: 'Switch to ID + PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card',
        to: 'st_wake_face',
        label: {
          zh: '切换人脸识别',
          en: 'Switch to Face ID',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card',
        to: 'st_wake_pin',
        label: {
          zh: '切换密码登录',
          en: 'Switch to ID + PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_card',
        to: 'st_public',
        label: {
          zh: '30s 超时/返回',
          en: '30s timeout or back',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_pin',
        to: 'st_wake_pin_verified',
        label: {
          zh: '工号+PIN 校验通过',
          en: 'ID + PIN verified',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_pin',
        to: 'st_wake_pin_err',
        label: {
          zh: '工号不存在/PIN 错',
          en: 'ID or PIN invalid',
        },
        path: 'exception',
      },
      {
        from: 'st_wake_pin_err',
        to: 'st_wake_pin',
        label: {
          zh: '重输工号/PIN',
          en: 'Re-enter credentials',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_pin',
        to: 'st_wake_face',
        label: {
          zh: '切换人脸识别',
          en: 'Switch to Face ID',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_pin',
        to: 'st_wake_card',
        label: {
          zh: '切换刷定位卡',
          en: 'Switch to badge',
        },
        path: 'branch',
      },
      {
        from: 'st_wake_pin',
        to: 'st_public',
        label: {
          zh: '60s 超时/返回',
          en: '60s timeout or back',
        },
        path: 'loop',
      },
      {
        from: 'st_wake_face_verified',
        to: 'st_auth_route',
        label: {
          zh: '识别成功分发',
          en: 'Dispatch IDENTIFY',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_card_verified',
        to: 'st_auth_route',
        label: {
          zh: '识别成功分发',
          en: 'Dispatch IDENTIFY',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_pin_verified',
        to: 'st_home_normal',
        label: {
          zh: '工人登录进主页',
          en: 'Worker to home',
        },
        path: 'primary',
      },
      {
        from: 'st_wake_pin_verified',
        to: 'st_admin_wb',
        label: {
          zh: '管理 E9001/9002 直达工作台',
          en: 'Admin direct to workbench',
        },
        path: 'branch',
      },
      {
        from: 'st_auth_route',
        to: 'st_home_normal',
        label: {
          zh: '老员工进入',
          en: 'Regular worker',
        },
        path: 'primary',
      },
      {
        from: 'st_auth_route',
        to: 'st_home_new',
        label: {
          zh: '新员工首次入站',
          en: 'New hire',
        },
        path: 'branch',
      },
      {
        from: 'st_auth_route',
        to: 'st_admin_pin',
        label: {
          zh: '管理角色进 2FA',
          en: 'Admin to 2FA PIN',
        },
        path: 'branch',
      },
      {
        from: 'st_auth_route',
        to: 'st_public',
        label: {
          zh: '维护/重启/培训拦截',
          en: 'Blocked by state',
        },
        path: 'exception',
      },
      {
        from: 'st_home_new',
        to: 'st_home_new_nomask',
        label: {
          zh: '未领面罩建档',
          en: 'No mask issued yet',
        },
        path: 'exception',
      },
      {
        from: 'st_home_new',
        to: 'st_onboard_guide',
        label: {
          zh: '开始 3 步速览',
          en: 'Start 3-step guide',
        },
        path: 'primary',
      },
      {
        from: 'st_home_new',
        to: 'st_claim',
        label: {
          zh: '速览后领首批滤盒',
          en: 'Claim first pair',
        },
        path: 'primary',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_low',
        label: {
          zh: '余量<25%或<2天',
          en: 'Low margin warning',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_mask_renew',
        label: {
          zh: '面罩≤30天到期',
          en: 'Mask expiring soon',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_condemned',
        label: {
          zh: '存在已判废滤盒',
          en: 'Has condemned filter',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_owed',
        label: {
          zh: '存在欠交回记录',
          en: 'Has owed return',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_pickup',
        label: {
          zh: '待取/暂存/可领',
          en: 'Pickup or claimable',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_home_empty',
        label: {
          zh: '无在用滤盒',
          en: 'No active filters',
        },
        path: 'branch',
      },
      {
        from: 'st_home_mask_renew',
        to: 'st_home_normal',
        label: {
          zh: '知道了(跳过提醒)',
          en: 'Dismiss reminder',
        },
        path: 'loop',
      },
      {
        from: 'st_home_normal',
        to: 'st_public',
        label: {
          zh: '不是我 / 30s 超时',
          en: 'Not me or timeout',
        },
        path: 'loop',
      },
      {
        from: 'st_home_normal',
        to: 'st_mine',
        label: {
          zh: '打开「我的」',
          en: 'Open My Profile',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_onboard_guide',
        label: {
          zh: '回看操作速览',
          en: 'Review quick guide',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_apply_form',
        label: {
          zh: '滤盒坏了/丢了',
          en: 'Damaged or lost',
        },
        path: 'branch',
      },
      {
        from: 'st_home_empty',
        to: 'st_apply_form',
        label: {
          zh: '申请补发',
          en: 'Apply supplement',
        },
        path: 'primary',
      },
      {
        from: 'st_home_pickup',
        to: 'st_claim',
        label: {
          zh: '领取/取出暂存',
          en: 'Start claim',
        },
        path: 'primary',
      },
      {
        from: 'st_home_pickup',
        to: 'st_goodbye',
        label: {
          zh: '取走口内/出货口遗留',
          en: 'Take unclaimed item',
        },
        path: 'branch',
      },
      {
        from: 'st_home_normal',
        to: 'st_testing',
        label: {
          zh: '插入双滤盒检测',
          en: 'Insert pair to test',
        },
        path: 'primary',
      },
      {
        from: 'st_home_low',
        to: 'st_testing',
        label: {
          zh: '插入复测',
          en: 'Insert to re-test',
        },
        path: 'primary',
      },
      {
        from: 'st_home_normal',
        to: 'st_one_wait',
        label: {
          zh: '只插入 1 只滤盒',
          en: 'Insert 1 filter only',
        },
        path: 'branch',
      },
      {
        from: 'st_home_condemned',
        to: 'st_exchange_result',
        label: {
          zh: '插回已判废免测直收',
          en: 'Direct recycle condemned',
        },
        path: 'primary',
      },
      {
        from: 'st_home_condemned',
        to: 'st_exc_bin_blocked',
        label: {
          zh: '不能回收拦截',
          en: 'Cannot recycle',
        },
        path: 'exception',
      },
      {
        from: 'st_home_owed',
        to: 'st_exchange_owed',
        label: {
          zh: '插入欠交旧盒左口 A',
          en: 'Insert owed filter',
        },
        path: 'primary',
      },
      {
        from: 'st_home_owed',
        to: 'st_exc_bin_blocked',
        label: {
          zh: '回收仓满暂不能交回',
          en: 'Bin full blocks return',
        },
        path: 'exception',
      },
      {
        from: 'st_home_normal',
        to: 'st_exc_security',
        label: {
          zh: '他人/未登记/重复迁移',
          en: 'Security block',
        },
        path: 'exception',
      },
      {
        from: 'st_home_empty',
        to: 'st_exc_no_filter',
        label: {
          zh: '无滤盒直接插入',
          en: 'Insert with no filters',
        },
        path: 'exception',
      },
      {
        from: 'st_one_wait',
        to: 'st_testing',
        label: {
          zh: '补插第 2 只',
          en: 'Insert 2nd filter',
        },
        path: 'primary',
      },
      {
        from: 'st_one_wait',
        to: 'st_one_missing',
        label: {
          zh: '10s 超时询问',
          en: '10s ask missing',
        },
        path: 'branch',
      },
      {
        from: 'st_one_wait',
        to: 'st_home_normal',
        label: {
          zh: '取消',
          en: 'Cancel',
        },
        path: 'loop',
      },
      {
        from: 'st_one_missing',
        to: 'st_testing',
        label: {
          zh: '只测这一个 / 另一个丢了',
          en: 'Single test (or report lost)',
        },
        path: 'primary',
      },
      {
        from: 'st_testing',
        to: 'st_test_decision',
        label: {
          zh: '6s 检测完成',
          en: 'Test completed',
        },
        path: 'primary',
      },
      {
        from: 'st_testing',
        to: 'st_seq_next',
        label: {
          zh: '单口第 1 只测完',
          en: 'Seq 1st done',
        },
        path: 'branch',
      },
      {
        from: 'st_testing',
        to: 'st_home_normal',
        label: {
          zh: '拔出 / 取消作废',
          en: 'Pulled or canceled',
        },
        path: 'exception',
      },
      {
        from: 'st_seq_next',
        to: 'st_testing',
        label: {
          zh: '插入第 2 只(首合格)',
          en: 'Insert 2nd (1st pass)',
        },
        path: 'primary',
      },
      {
        from: 'st_seq_next',
        to: 'st_test_decision',
        label: {
          zh: '插入第 2 只(首判废免测)',
          en: 'Insert 2nd (1st fail)',
        },
        path: 'branch',
      },
      {
        from: 'st_seq_next',
        to: 'st_home_normal',
        label: {
          zh: '取消',
          en: 'Cancel',
        },
        path: 'loop',
      },
      {
        from: 'st_test_decision',
        to: 'st_result_pass',
        label: {
          zh: '合格',
          en: 'Pass',
        },
        path: 'primary',
      },
      {
        from: 'st_test_decision',
        to: 'st_result_invalid',
        label: {
          zh: '第 1 次无效',
          en: '1st invalid',
        },
        path: 'exception',
      },
      {
        from: 'st_test_decision',
        to: 'st_result_invalid_damage',
        label: {
          zh: '连续 ≥2 次无效',
          en: '2nd+ invalid',
        },
        path: 'exception',
      },
      {
        from: 'st_test_decision',
        to: 'st_exchange_result',
        label: {
          zh: '判废/迁移且可回收',
          en: 'Fail/migrate & bin OK',
        },
        path: 'primary',
      },
      {
        from: 'st_test_decision',
        to: 'st_exc_bin_blocked',
        label: {
          zh: '判废但本站不能回收',
          en: 'Fail but cannot recycle',
        },
        path: 'exception',
      },
      {
        from: 'st_result_pass',
        to: 'st_goodbye',
        label: {
          zh: '取回滤盒',
          en: 'Retrieve filters',
        },
        path: 'primary',
      },
      {
        from: 'st_result_pass',
        to: 'st_result_pass_remind',
        label: {
          zh: '10s 未取回',
          en: '10s unretrieved',
        },
        path: 'branch',
      },
      {
        from: 'st_result_pass_remind',
        to: 'st_goodbye',
        label: {
          zh: '提醒后取回',
          en: 'Retrieve after remind',
        },
        path: 'primary',
      },
      {
        from: 'st_result_pass_remind',
        to: 'st_away_unclaimed',
        label: {
          zh: '再 50s 未取/离开',
          en: 'Timeout or leave',
        },
        path: 'exception',
      },
      {
        from: 'st_result_invalid',
        to: 'st_testing',
        label: {
          zh: '排查后重插',
          en: 'Re-insert to retest',
        },
        path: 'loop',
      },
      {
        from: 'st_result_invalid',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_result_invalid_damage',
        to: 'st_exchange_drop',
        label: {
          zh: '报损换新',
          en: 'Report damage & swap',
        },
        path: 'primary',
      },
      {
        from: 'st_result_invalid_damage',
        to: 'st_testing',
        label: {
          zh: '重插再测',
          en: 'Re-insert to retest',
        },
        path: 'loop',
      },
      {
        from: 'st_result_invalid_damage',
        to: 'st_home_normal',
        label: {
          zh: '不报损',
          en: 'Skip damage report',
        },
        path: 'loop',
      },
      {
        from: 'st_exchange_drop',
        to: 'st_exchange_recycle',
        label: {
          zh: '投入破损口拍照',
          en: 'Drop & photo proof',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_drop',
        to: 'st_applied_pending',
        label: {
          zh: '超限且有未结清先发',
          en: 'Over limit pending review',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_drop',
        to: 'st_exc_chute_fail',
        label: {
          zh: '回收未确认故障',
          en: 'Chute unconfirmed',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_owed',
        to: 'st_exchange_recycle',
        label: {
          zh: '补交落仓确认',
          en: 'Owed dropped & settled',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_owed',
        to: 'st_exc_chute_fail',
        label: {
          zh: '回收未确认故障',
          en: 'Chute unconfirmed',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_result',
        to: 'st_exchange_recycle',
        label: {
          zh: '3.5s 落仓记额',
          en: 'Drop confirmed',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_result',
        to: 'st_exc_chute_fail',
        label: {
          zh: '通道故障未确认',
          en: 'Chute fault',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_recycle',
        to: 'st_goodbye',
        label: {
          zh: '补交还清结束',
          en: 'Owed settled goodbye',
        },
        path: 'branch',
      },
      {
        from: 'st_exchange_recycle',
        to: 'st_exc_pair_incomplete',
        label: {
          zh: '只交 1 只且已有欠账',
          en: 'Cannot overdraft again',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_recycle',
        to: 'st_exc_stock_out',
        label: {
          zh: '缺货不可出货',
          en: 'Out of stock',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_recycle',
        to: 'st_exchange_dispense',
        label: {
          zh: '2s 货道自动出货',
          en: 'Auto dispense',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_dispense',
        to: 'st_exchange_take',
        label: {
          zh: 'RFID 核验就位',
          en: 'RFID ready at outlet',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_take',
        to: 'st_exchange_done',
        label: {
          zh: '取走新滤盒(扣额)',
          en: 'Take pair (charge)',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_take',
        to: 'st_away_unclaimed',
        label: {
          zh: '离开/60s 未取',
          en: 'Leave or 60s timeout',
        },
        path: 'exception',
      },
      {
        from: 'st_exchange_done',
        to: 'st_public',
        label: {
          zh: '6s/立即退出',
          en: 'Exit to standby',
        },
        path: 'primary',
      },
      {
        from: 'st_exchange_done',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_claim',
        to: 'st_claim_dispense',
        label: {
          zh: '确认领取/出货',
          en: 'Confirm dispense',
        },
        path: 'primary',
      },
      {
        from: 'st_claim',
        to: 'st_exc_stock_out',
        label: {
          zh: '非暂存且缺货',
          en: 'Out of stock',
        },
        path: 'exception',
      },
      {
        from: 'st_claim',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_claim_dispense',
        to: 'st_claim_take',
        label: {
          zh: 'RFID 核验就位',
          en: 'Ready at outlet',
        },
        path: 'primary',
      },
      {
        from: 'st_claim_take',
        to: 'st_claim_done',
        label: {
          zh: '取走新滤盒(扣额)',
          en: 'Take pair (charge)',
        },
        path: 'primary',
      },
      {
        from: 'st_claim_take',
        to: 'st_away_unclaimed',
        label: {
          zh: '离开/60s 未取',
          en: 'Leave or 60s timeout',
        },
        path: 'exception',
      },
      {
        from: 'st_claim_done',
        to: 'st_onboard_guide',
        label: {
          zh: '新员工未看速览',
          en: 'New hire to guide',
        },
        path: 'branch',
      },
      {
        from: 'st_claim_done',
        to: 'st_public',
        label: {
          zh: '6s/立即退出',
          en: 'Exit to standby',
        },
        path: 'primary',
      },
      {
        from: 'st_claim_done',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_apply_form',
        to: 'st_exchange_drop',
        label: {
          zh: '坏了带在身边',
          en: 'Damaged with worker',
        },
        path: 'branch',
      },
      {
        from: 'st_apply_form',
        to: 'st_applied_adv',
        label: {
          zh: '丢了/多领(首笔先发)',
          en: 'Advance granted (+2)',
        },
        path: 'primary',
      },
      {
        from: 'st_apply_form',
        to: 'st_applied_pending',
        label: {
          zh: '已有未结清先发',
          en: 'Pending approval',
        },
        path: 'branch',
      },
      {
        from: 'st_apply_form',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_applied_adv',
        to: 'st_claim',
        label: {
          zh: '现在领取',
          en: 'Claim now',
        },
        path: 'primary',
      },
      {
        from: 'st_applied_adv',
        to: 'st_public',
        label: {
          zh: '以后再领',
          en: 'Later (exit)',
        },
        path: 'loop',
      },
      {
        from: 'st_applied_pending',
        to: 'st_public',
        label: {
          zh: '完成并退出',
          en: 'Exit',
        },
        path: 'primary',
      },
      {
        from: 'st_applied_pending',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_exc_security',
        to: 'st_exception',
        label: {
          zh: '渲染 reject 异常页',
          en: 'Render reject view',
        },
        path: 'exception',
      },
      {
        from: 'st_exc_no_filter',
        to: 'st_exception',
        label: {
          zh: '渲染 empty 异常页',
          en: 'Render empty view',
        },
        path: 'exception',
      },
      {
        from: 'st_exc_bin_blocked',
        to: 'st_exception',
        label: {
          zh: '渲染 transfer 转站页',
          en: 'Render transfer view',
        },
        path: 'exception',
      },
      {
        from: 'st_exc_stock_out',
        to: 'st_exception',
        label: {
          zh: '渲染 transfer 转站页',
          en: 'Render transfer view',
        },
        path: 'exception',
      },
      {
        from: 'st_exc_chute_fail',
        to: 'st_exception',
        label: {
          zh: '渲染 hold 暂停页',
          en: 'Render hold view',
        },
        path: 'exception',
      },
      {
        from: 'st_exc_pair_incomplete',
        to: 'st_exception',
        label: {
          zh: '渲染 hold/报失入口',
          en: 'Render pair block',
        },
        path: 'exception',
      },
      {
        from: 'st_exception',
        to: 'st_apply_form',
        label: {
          zh: '申请补发',
          en: 'Apply supplement',
        },
        path: 'branch',
      },
      {
        from: 'st_exception',
        to: 'st_applied_pending',
        label: {
          zh: '报失另一个',
          en: 'Report other lost',
        },
        path: 'branch',
      },
      {
        from: 'st_exception',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_exception',
        to: 'st_public',
        label: {
          zh: '结束退出',
          en: 'Exit to standby',
        },
        path: 'loop',
      },
      {
        from: 'st_onboard_guide',
        to: 'st_claim',
        label: {
          zh: '新员工去领首批',
          en: 'New hire claim',
        },
        path: 'primary',
      },
      {
        from: 'st_onboard_guide',
        to: 'st_goodbye',
        label: {
          zh: '新员工完成入门',
          en: 'Onboarding complete',
        },
        path: 'branch',
      },
      {
        from: 'st_onboard_guide',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_mine',
        to: 'st_apply_form',
        label: {
          zh: '异常报损/补发',
          en: 'Damage / supplement',
        },
        path: 'branch',
      },
      {
        from: 'st_mine',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_goodbye',
        to: 'st_public',
        label: {
          zh: '2.5s/立即退出',
          en: 'Exit to standby',
        },
        path: 'primary',
      },
      {
        from: 'st_goodbye',
        to: 'st_home_normal',
        label: {
          zh: '返回主页',
          en: 'Back to home',
        },
        path: 'loop',
      },
      {
        from: 'st_away_unclaimed',
        to: 'st_public_unclaimed',
        label: {
          zh: '留置结束会话',
          en: 'Hold & return standby',
        },
        path: 'exception',
      },
      {
        from: 'st_port_recycle_hold',
        to: 'st_public',
        label: {
          zh: '落仓记额回待机',
          en: 'Recycled to standby',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_pin',
        to: 'st_admin_wb',
        label: {
          zh: '输满 4 位 / 手机确认',
          en: '2FA passed',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_pin',
        to: 'st_public',
        label: {
          zh: '退出',
          en: 'Exit',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_pin_exit_train',
        to: 'st_public',
        label: {
          zh: '验证通过退出培训',
          en: 'Exit training verified',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_wb',
        to: 'st_wb_remote_bar',
        label: {
          zh: '厂家请求远程协助',
          en: 'Remote assist request',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_status_diag_popover',
        label: {
          zh: '点击顶栏状态图标',
          en: 'Open diagnostics popover',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_replenish_ready',
        label: {
          zh: '点击正常/低水位货道',
          en: 'Open lane replenish',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_bin_ready',
        label: {
          zh: '点击回收仓',
          en: 'Open bin clearance',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_temp_issue',
        label: {
          zh: '临时领取(矿方)',
          en: 'Temp issue (Mine)',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_cal_std',
        label: {
          zh: '点击检测口 A/B',
          en: 'Calibrate Port A/B',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_fault_steps',
        label: {
          zh: '点击 E21/E31/E11',
          en: 'Open fault guide',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_parts',
        label: {
          zh: '整机部件自检(厂家)',
          en: 'Parts self-test (Vendor)',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_admin_system',
        label: {
          zh: '网络/显示/语音',
          en: 'System settings',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_sys_training',
        label: {
          zh: '开启培训模式',
          en: 'Enable training',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_wb',
        to: 'st_public',
        label: {
          zh: '退出维护',
          en: 'Exit maintenance',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_replenish_ready',
        to: 'st_admin_replenish_swap',
        label: {
          zh: '解锁模块门',
          en: 'Unlock module door',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_replenish_ready',
        to: 'st_admin_wb',
        label: {
          zh: '返回工作台',
          en: 'Back to workbench',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_replenish_swap',
        to: 'st_admin_replenish_wrong',
        label: {
          zh: 'RFID 校验异常',
          en: 'Cassette mismatch',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_replenish_wrong',
        to: 'st_admin_replenish_swap',
        label: {
          zh: '重插修复 / 停用报修',
          en: 'Re-seat or disable lane',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_replenish_swap',
        to: 'st_admin_replenish_summary',
        label: {
          zh: '全部绿灯并关门',
          en: 'Close door (verified)',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_replenish_swap',
        to: 'st_admin_wb',
        label: {
          zh: '未动料盒取消/全停用',
          en: 'Abort / none loaded',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_replenish_swap',
        to: 'st_door_open_guard',
        label: {
          zh: '门未关强退',
          en: 'Exit while door open',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_replenish_summary',
        to: 'st_admin_wb',
        label: {
          zh: '确认装柜恢复服务',
          en: 'Confirm load sheet',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_bin_ready',
        to: 'st_admin_bin_open',
        label: {
          zh: '解锁回收仓门',
          en: 'Unlock bin door',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_bin_ready',
        to: 'st_admin_wb',
        label: {
          zh: '返回',
          en: 'Back',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_bin_open',
        to: 'st_admin_bin_bagged',
        label: {
          zh: '换新袋',
          en: 'Swap liner',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_bin_open',
        to: 'st_admin_wb',
        label: {
          zh: '关门取消',
          en: 'Abort',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_bin_open',
        to: 'st_door_open_guard',
        label: {
          zh: '门未关强退',
          en: 'Exit while door open',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_bin_bagged',
        to: 'st_admin_bin_checking',
        label: {
          zh: '关门触发红外',
          en: 'Close door IR check',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_bin_bagged',
        to: 'st_door_open_guard',
        label: {
          zh: '门未关强退',
          en: 'Exit while door open',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_bin_checking',
        to: 'st_admin_bin_result',
        label: {
          zh: '红外判空通过',
          en: 'IR verified empty',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_bin_checking',
        to: 'st_admin_bin_residual',
        label: {
          zh: '检测到滞留遮挡',
          en: 'Residual detected',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_bin_residual',
        to: 'st_admin_bin_open',
        label: {
          zh: '重新开仓检查',
          en: 'Re-open bin door',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_bin_residual',
        to: 'st_admin_wb',
        label: {
          zh: '取消清运',
          en: 'Cancel clearance',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_bin_result',
        to: 'st_admin_wb',
        label: {
          zh: '生成清运单归零',
          en: 'Issue manifest & reset',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_temp_issue',
        to: 'st_temp_reason_dropdown',
        label: {
          zh: '展开事由下拉',
          en: 'Open reason dropdown',
        },
        path: 'branch',
      },
      {
        from: 'st_temp_reason_dropdown',
        to: 'st_admin_temp_issue',
        label: {
          zh: '选中/收起',
          en: 'Select or close',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_temp_issue',
        to: 'st_admin_temp_done',
        label: {
          zh: '确认出货',
          en: 'Confirm dispense',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_temp_issue',
        to: 'st_admin_wb',
        label: {
          zh: '返回',
          en: 'Back',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_temp_done',
        to: 'st_admin_temp_issue',
        label: {
          zh: '继续领取',
          en: 'Issue more',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_temp_done',
        to: 'st_admin_wb',
        label: {
          zh: '返回工作台',
          en: 'Back to workbench',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_cal_std',
        to: 'st_admin_cal_expired',
        label: {
          zh: '插入过期标准件',
          en: 'Expired standard blocked',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_cal_expired',
        to: 'st_admin_cal_std',
        label: {
          zh: '换有效件重插',
          en: 'Retry valid standard',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_cal_std',
        to: 'st_admin_cal_mine',
        label: {
          zh: '双点采样(矿方)',
          en: 'Compare (Mine Ops)',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_cal_std',
        to: 'st_admin_cal_vendor',
        label: {
          zh: '双点采样(厂家)',
          en: 'Compare (Vendor)',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_cal_mine',
        to: 'st_admin_cal_drift',
        label: {
          zh: '漂移超 ±8%',
          en: 'Drift > ±8%',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_cal_vendor',
        to: 'st_admin_cal_drift',
        label: {
          zh: '漂移/微调超 ±8%',
          en: 'Drift > ±8%',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_cal_mine',
        to: 'st_admin_cal_verify',
        label: {
          zh: '应用校准并复测',
          en: 'Apply & verify',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_cal_vendor',
        to: 'st_admin_cal_verify',
        label: {
          zh: '微调/采用并复测',
          en: 'Apply override & verify',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_cal_drift',
        to: 'st_admin_wb',
        label: {
          zh: '矿方报修/放弃',
          en: 'Escalate or abort',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_cal_drift',
        to: 'st_admin_cal_verify',
        label: {
          zh: '厂家强审计采用',
          en: 'Vendor force apply',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_cal_verify',
        to: 'st_admin_cal_done',
        label: {
          zh: 'S-120 复测通过',
          en: 'Verify passed',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_cal_done',
        to: 'st_admin_wb',
        label: {
          zh: '完成返回工作台',
          en: 'Done to workbench',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_fault_steps',
        to: 'st_admin_fault_verify',
        label: {
          zh: '关门复位验证',
          en: 'Close & auto-verify',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_fault_steps',
        to: 'st_admin_wb',
        label: {
          zh: '处理不了报修滤盾',
          en: 'Escalate ticket',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_fault_steps',
        to: 'st_door_open_guard',
        label: {
          zh: '门未关强退',
          en: 'Exit while door open',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_fault_verify',
        to: 'st_admin_fault_ok',
        label: {
          zh: '验证通过',
          en: 'Verified OK',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_fault_verify',
        to: 'st_admin_fault_fail',
        label: {
          zh: '验证未通过',
          en: 'Verify failed',
        },
        path: 'exception',
      },
      {
        from: 'st_admin_fault_fail',
        to: 'st_admin_fault_steps',
        label: {
          zh: '再试一次',
          en: 'Retry steps',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_fault_fail',
        to: 'st_admin_wb',
        label: {
          zh: '报修给滤盾',
          en: 'Create ticket',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_fault_ok',
        to: 'st_admin_wb',
        label: {
          zh: '完成恢复服务',
          en: 'Resume service',
        },
        path: 'primary',
      },
      {
        from: 'st_admin_parts',
        to: 'st_admin_wb',
        label: {
          zh: '返回工作台',
          en: 'Back to workbench',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_system',
        to: 'st_admin_system_vendor',
        label: {
          zh: '厂家身份扩展区',
          en: 'Vendor section',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_system_vendor',
        to: 'st_sys_upgrading',
        label: {
          zh: '检查升级后空闲安装',
          en: 'Idle auto-upgrade',
        },
        path: 'branch',
      },
      {
        from: 'st_admin_system',
        to: 'st_admin_wb',
        label: {
          zh: '返回工作台',
          en: 'Back to workbench',
        },
        path: 'loop',
      },
      {
        from: 'st_admin_system_vendor',
        to: 'st_sys_offline_queue',
        label: {
          zh: '离线/联网切换',
          en: 'Offline/online toggle',
        },
        path: 'branch',
      },
      {
        from: 'st_public',
        to: 'st_sys_booting',
        label: {
          zh: '任意时刻断电重启',
          en: 'Power cut & reboot',
        },
        path: 'exception',
      },
      {
        from: 'st_sys_upgrading',
        to: 'st_sys_booting',
        label: {
          zh: '5s 安装完成重启',
          en: 'Install done reboot',
        },
        path: 'primary',
      },
      {
        from: 'st_sys_booting',
        to: 'st_public',
        label: {
          zh: '3.5s 自检通过恢复',
          en: 'POST passed',
        },
        path: 'primary',
      },
      {
        from: 'st_sys_offline_queue',
        to: 'st_rule_ledger_sync',
        label: {
          zh: '联网拉取规则与流水',
          en: 'Pull rules & ledger',
        },
        path: 'primary',
      },
      {
        from: 'st_rule_ledger_sync',
        to: 'st_home_normal',
        label: {
          zh: '规则变更提示重算余量',
          en: 'Rule note on home',
        },
        path: 'branch',
      },
      {
        from: 'st_sys_training',
        to: 'st_admin_pin_exit_train',
        label: {
          zh: '点击顶栏「退出培训」',
          en: 'Tap Exit Training',
        },
        path: 'primary',
      },
      {
        from: 'st_sys_training',
        to: 'st_wake_card',
        label: {
          zh: '虚拟学员甲/乙演练',
          en: 'Virtual trainee drill',
        },
        path: 'branch',
      },
    ],
    title: {
      zh: '服务站终端 · 完整 User Flow',
      en: 'Station HMI · Complete User Flow',
    },
    caption: {
      zh: '服务站终端完整业务流 · 96 个业务页面与异常态（滚轮缩放、拖拽浏览，右上角全屏展开）',
      en: 'Station HMI complete user flow · 96 business pages & exception states (scroll to zoom, drag to pan, expand top-right)',
    },
  },
  console: {
    id: 'console',
    width: 3976,
    height: 2168,
    lanes: [
      {
        id: 'console_lane_0',
        label: {
          zh: '入口与认证',
          en: 'Entry & Auth',
        },
        x: 40,
        y: 40,
        w: 872,
        h: 246,
        count: 4,
      },
      {
        id: 'console_lane_1',
        label: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        x: 952,
        y: 40,
        w: 2072,
        h: 246,
        count: 9,
      },
      {
        id: 'console_lane_2',
        label: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        x: 3064,
        y: 40,
        w: 872,
        h: 246,
        count: 6,
      },
      {
        id: 'console_lane_3',
        label: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        x: 40,
        y: 322,
        w: 1472,
        h: 450,
        count: 13,
      },
      {
        id: 'console_lane_4',
        label: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        x: 1552,
        y: 322,
        w: 1172,
        h: 450,
        count: 8,
      },
      {
        id: 'console_lane_5',
        label: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        x: 40,
        y: 808,
        w: 1772,
        h: 450,
        count: 16,
      },
      {
        id: 'console_lane_6',
        label: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        x: 1852,
        y: 808,
        w: 2072,
        h: 450,
        count: 9,
      },
      {
        id: 'console_lane_7',
        label: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        x: 40,
        y: 1294,
        w: 1472,
        h: 450,
        count: 12,
      },
      {
        id: 'console_lane_8',
        label: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        x: 1552,
        y: 1294,
        w: 2072,
        h: 450,
        count: 17,
      },
      {
        id: 'console_lane_9',
        label: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        x: 40,
        y: 1780,
        w: 2072,
        h: 348,
        count: 11,
      },
    ],
    nodes: [
      {
        id: 'co_login',
        title: {
          zh: '控制台登录页',
          en: 'Console Login View',
        },
        group: {
          zh: '入口与认证',
          en: 'Entry & Auth',
        },
        kind: 'entry',
        summary:
          'login-02 双栏登录，支持手机号密码、企业微信一键登录、演示账号快捷填入与双击直登。',
        x: 64,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_login_err',
        title: {
          zh: '登录校验拦截与重置提示',
          en: 'Login Error & Password Notice',
        },
        group: {
          zh: '入口与认证',
          en: 'Entry & Auth',
        },
        kind: 'exception',
        summary:
          '拦截空手机号/密码、未注册手机号与已停用账号登录；忘记密码仅弹出联系主管理员提示。',
        x: 364,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_role_gate',
        title: {
          zh: '角色权限与开通态路由门禁',
          en: 'Role & Provisioning Gate',
        },
        group: {
          zh: '入口与认证',
          en: 'Entry & Auth',
        },
        kind: 'decision',
        summary:
          '依据 3+1 角色与 site.provisioned 动态裁决可见导航与默认落地页，越权访问自动重定向。',
        x: 364,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_account_dialog',
        title: {
          zh: '当前账户与授权只读弹窗',
          en: 'Current Account Dialog',
        },
        group: {
          zh: '入口与认证',
          en: 'Entry & Auth',
        },
        kind: 'modal',
        summary:
          '查看登录人头像、脱敏手机、管辖范围、企微绑定与站端刷卡运维权状态，可跳审计日志或退出登录。',
        x: 664,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_cmdk',
        title: {
          zh: '⌘K 全局检索命令面板',
          en: 'Global Command Palette',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'modal',
        summary:
          '按角色范围检索人员、管理账号、服务站与滤盒 UID，并提供快捷跳转、建档与重置入口。',
        x: 3088,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_s1',
        title: {
          zh: 'Day 0 第 1 步：场地建档与主管理员',
          en: 'Onboarding Step 1: Site & Admin',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'entry',
        summary:
          '白纸开矿由原厂建立租户/场地编码、服务期与首位矿方主管理员，并初始化应急值守链。',
        x: 976,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_s2',
        title: {
          zh: 'Day 0 第 2 步：原厂硬件交付包',
          en: 'Onboarding Step 2: Hardware Kit',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'page',
        summary:
          '原厂一次性登记首台服务站并验收上线、创建高低阻 RFID 标准件与发运首批滤盒批次。',
        x: 1276,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_handoff',
        title: {
          zh: 'Day 0 交接棒：切换矿方主管理员',
          en: 'Onboarding Handoff to Mine',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'decision',
        summary:
          '原厂交付完成后一键切换为矿方主管理员接棒开矿；矿方若提前进入第 2 步可切回原厂。',
        x: 1576,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_s3',
        title: {
          zh: 'Day 0 第 3 步：站端密钥与值守确认',
          en: 'Onboarding Step 3: Station Keys',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'page',
        summary:
          '矿方为主管理员签发管理卡与 4 位维护 PIN、确认默认应急兜底链，并可选顺手创建库管运维账号。',
        x: 1876,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_s4',
        title: {
          zh: 'Day 0 第 4 步：判废规则与首批上柜',
          en: 'Onboarding Step 4: Rule v1 & Load',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'page',
        summary:
          '矿方核准国标推荐判废规则 v1 生效，确认首批滤盒收货并自动建空置料盒装入服务站货道。',
        x: 2176,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_s5',
        title: {
          zh: 'Day 0 第 5 步：首批区队与在岗矿工',
          en: 'Onboarding Step 5: Org & First Worker',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'page',
        summary:
          '建立首批区队/班组、登记首名在岗矿工绑卡并发放面罩 Kit，自动解锁 +2 首领配给额度。',
        x: 2476,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_ready',
        title: {
          zh: 'Day 0 就绪完成：正式开矿投运',
          en: 'Onboarding Complete Launch',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'substate',
        summary:
          '展示全部 6 项基建就绪确认卡片，点击正式投运解锁完整控制台菜单并进入运营工作台。',
        x: 2776,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_card',
        title: {
          zh: 'Day 0 开矿投运就绪清单卡',
          en: 'Day 0 Readiness Card',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'substate',
        summary:
          '未满 6/6 时展开引导跳转，原厂遇矿方专属步骤显示隐私锁；6/6 后自动折叠为单行状态条。',
        x: 976,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_day0_err',
        title: {
          zh: '向导表单校验与角色拦截',
          en: 'Onboarding Validation Error',
        },
        group: {
          zh: '开矿向导',
          en: 'Day-0 Onboarding',
        },
        kind: 'exception',
        summary:
          '拦截编码/手机号/4 位 PIN/批次数量等必填校验失败，以及非原厂人员停留在硬件交付步骤。',
        x: 2776,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_wb_mine',
        title: {
          zh: '运营工作台（矿方/库房运维）',
          en: 'Mine & Ops Workbench',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'page',
        summary:
          '展示在岗达标率、今日换新、运行中服务站、待处理闭环指标带，分组待办流、站点脉冲与运行流水。',
        x: 3088,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_wb_team',
        title: {
          zh: '区队防护工作台',
          en: 'Team Admin Workbench',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'page',
        summary:
          '仅展示所辖区队达标率、本队待审批/复核队列、超 7 天未测与待建 Kit 班前会点名列表。',
        x: 3388,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_wb_vendor',
        title: {
          zh: '原厂工程师工作台',
          en: 'Vendor Engineer Workbench',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'page',
        summary:
          '隐私隔离下聚合待处理报修单、告警抄送、VMI 待履约、批次质量回流与召回冻结、OTA 状态及在网设备卡片。',
        x: 3388,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_wb_empty',
        title: {
          zh: '工作台待办清零与空站点态',
          en: 'Workbench Empty States',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'substate',
        summary:
          '待办清零（示范矿支持重生成演练待办）、无运行服务站及原厂无待办/无入网设备空态提示。',
        x: 3688,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'co_wb_todo_drawer',
        title: {
          zh: '待办连续处置侧滑抽屉',
          en: 'Workbench Todo Drawer',
        },
        group: {
          zh: '工作台与全局',
          en: 'Workbench & Global',
        },
        kind: 'modal',
        summary:
          '原地处置告警、报修（含解锁复位）、审批、对账、补货四步与高水位清运，支持队列前后翻页及跳转完整页。',
        x: 3688,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_approvals',
        title: {
          zh: '异常审批与对账工作区',
          en: 'Approvals & Reconciliation Workspace',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'page',
        summary:
          '合并例外审批与离线透支对账的 Master-Detail 队列，按角色裁剪（库管仅看对账，区队长仅看本队审批）。',
        x: 64,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_ap_detail',
        title: {
          zh: '例外审批与事后复核详情',
          en: 'Approval Detail & Post-Review',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'substate',
        summary:
          '展示 90 天个人/区队均值对比、投入口破损抓拍证据与 4 分类裁决，通过后原子写入额度账本与报失锁态。',
        x: 364,
        y: 370,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_recon_detail',
        title: {
          zh: '跨站离线对账裁决详情',
          en: 'Offline Reconciliation Detail',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'substate',
        summary:
          '对比离线发盒侧与并发冲突侧，主管理员三选一裁决（记欠额/追回入库/合理冲正），库管执行扫码追回核销。',
        x: 364,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_ap_new',
        title: {
          zh: '代录入例外申请弹窗',
          en: 'Submit Exception Approval Modal',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'modal',
        summary:
          '按 MECE 四分类（破损报损/无实物报失/特殊备用/超时遗留）代录或模拟企微手机端提交申请。',
        x: 364,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_offline_drill',
        title: {
          zh: '2/3 号站断网离线演练弹窗',
          en: 'Offline Station Drill Modal',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'modal',
        summary:
          '三步演练：模拟断网→选员工离线领取 2 只（限 1 次）→恢复联网自动生成跨站透支对账异常单。',
        x: 364,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_ap_empty',
        title: {
          zh: '审批与对账空态',
          en: 'Approvals Empty State',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'substate',
        summary: '待处理全部清零或暂无已办结记录时的引导空态。',
        x: 664,
        y: 370,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_ap_err',
        title: {
          zh: '审批与离线对账硬拦截',
          en: 'Approval & Recon Hard Blocks',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'exception',
        summary:
          '拦截原厂/库管越权审批、区队长跨队操作、终态重复裁决、离职员工提交及同一断网会话二次透支刷领。',
        x: 964,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_visitor',
        title: {
          zh: '访客与活动领用台账',
          en: 'Visitor & Event Issues Page',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'page',
        summary:
          '独立统计口径（不计入员工额度与达标率分母），按中心库房/站端临领筛选，支持空态引导。',
        x: 664,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_visitor_sheet',
        title: {
          zh: '中心库房专项出库抽屉',
          en: 'Warehouse Visitor Issue Sheet',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'modal',
        summary:
          '登记面罩与滤盒专项出库，按 FEFO 自动推荐可用批次，召回冻结批次置灰不可选。',
        x: 964,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_visitor_err',
        title: {
          zh: '专项出库校验与冻结拦截',
          en: 'Visitor Issue Validation Error',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'exception',
        summary:
          '拦截无权限角色、缺事由、面罩与滤盒同为 0、无可用批次、召回冻结批次及余量不足。',
        x: 1264,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_filters',
        title: {
          zh: '滤盒一物一码追溯表',
          en: 'Filter Unit Traceability Table',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'page',
        summary:
          '按 8 态阶段与关键词检索分页；原厂视角自动脱敏持有人为区队代号，区队视角限本队人员。',
        x: 64,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ledger_global',
        title: {
          zh: '只追加额度账本流水',
          en: 'Global Append-Only Ledger',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'page',
        summary:
          '展示全矿或本区队配给/挣得/消耗不可篡改流水与入账/消耗/净变动汇总指标，支持空态与筛选重置。',
        x: 664,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_filter_drawer',
        title: {
          zh: '滤盒 7 阶段详情与余量曲线抽屉',
          en: 'Filter Unit Detail Drawer',
        },
        group: {
          zh: '滤盒与审批',
          en: 'Cartridges & Approvals',
        },
        kind: 'modal',
        summary:
          '展示 7 阶段进度、召回冻结警示、通气余量衰减 SVG 曲线与只追加履历（原厂脱敏持有人）。',
        x: 664,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_replenish',
        title: {
          zh: '补货与清运工作页',
          en: 'Replenish & Clearing Page',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'page',
        summary:
          '汇总运行站低水位货道与红外回收仓水位卡片、补货任务主从队列与红外清运单流水（原厂只读）。',
        x: 1576,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_rp_steps',
        title: {
          zh: '补货四步闭环状态机',
          en: '4-Step Replenish Lifecycle',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'substate',
        summary:
          '待装盒（FEFO 选盒批）→在途（含模拟红灯停用/旧盒余量）→已装柜→已闭环（三方核对平账）。',
        x: 1876,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_rp_new',
        title: {
          zh: '手工发起补货任务弹窗',
          en: 'New Replenish Task Modal',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'modal',
        summary:
          '选择运行中服务站与正常货道生成待装盒任务，红灯停用待修货道自动锁定不可选。',
        x: 1876,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_clear_exec',
        title: {
          zh: '红外判空清运与 EPC 展开',
          en: 'Infrared Clearing Execution',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'system',
        summary:
          '零称重红外判空归零回收仓，生成清运单并支持展开落仓精确 EPC 列表点击直达滤盒抽屉。',
        x: 2176,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_rp_err',
        title: {
          zh: '补货召回拦截与红灯自动报修',
          en: 'Replenish Recall Block & Auto Ticket',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'exception',
        summary:
          '装盒测试/执行硬拦截召回冻结批次、料盒不足或重复分配；到站模拟红灯停用自动派生 E21 报修工单。',
        x: 2476,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_vmi',
        title: {
          zh: 'VMI 采购与履约协同',
          en: 'VMI Procurement Page',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'page',
        summary:
          '显示中心仓可用天数与冻结剔除水位；矿方推单、原厂确认 3/5/7 天交期并发运转在途批次、矿方验收收货。',
        x: 1576,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_vmi_new',
        title: {
          zh: '推送 VMI 采购单弹窗',
          en: 'Create VMI Order Modal',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'modal',
        summary:
          '仅矿方主管理员/库房运维可选择滤盾自有型号并按建议整盒倍数下单推给原厂。',
        x: 2176,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_supply_vmi_err',
        title: {
          zh: 'VMI 越权与数量校验拦截',
          en: 'VMI Validation Error',
        },
        group: {
          zh: '站库补给',
          en: 'Supply & Restock',
        },
        kind: 'exception',
        summary:
          '拦截数量超出 30～3000、重复确认交期、未确认交期即发运及跨角色越权操作。',
        x: 2476,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_alerts',
        title: {
          zh: '三级告警中心',
          en: '3-Tier Alerts Center',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'page',
        summary:
          '按紧急/重要/提示与含已恢复筛选（原厂屏蔽矿方内部告警），展示硬锁标识、实时标识与接手/恢复按钮。',
        x: 64,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_alert_drawer',
        title: {
          zh: '告警详情与通知送达链抽屉',
          en: 'Alert Detail & Escalation Chain Drawer',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '动态解析第 2 块值守链展示一线响应、30m 超时矿方兜底与原厂抄送人，及缺失预警与关联工单跳转。',
        x: 364,
        y: 907,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_alert_cfg',
        title: {
          zh: '告警防抖与阈值策略弹窗',
          en: 'Alert Rule Config Modal',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '配置离线/柜门观察期、超期未测天数、异常倍数、回收仓水位线与校准提醒天数（非主管理员只读）。',
        x: 364,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_tickets',
        title: {
          zh: '硬件报修工单台',
          en: 'Repair Tickets Table',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'page',
        summary:
          '按全部/未闭环/已解决筛选，高亮活跃硬件故障锁图标，支持快捷模拟复位或标记解决。',
        x: 964,
        y: 856,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_ticket_drawer',
        title: {
          zh: '报修工单详情与远程协助抽屉',
          en: 'Repair Ticket Detail Drawer',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '展示现象与硬锁提示；原厂接单、发起需现场屏端同意的远程诊断协助，模拟现场硬件复位自动双闭环。',
        x: 1264,
        y: 856,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_ticket_new',
        title: {
          zh: '新建现场报修单弹窗',
          en: 'New Repair Ticket Modal',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '选择服务站与预设故障码创建工单，默认锁定硬件故障信号并联动 10 维部件状态与告警。',
        x: 1264,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_fake_close_err',
        title: {
          zh: '防假闭环硬锁拦截',
          en: 'Anti-Fake-Close Hard Lock',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'exception',
        summary:
          'hardwareFaultActive 为 true 时硬锁禁用人工关闭工单与关联告警，须复位验证通过后自动双闭环。',
        x: 1564,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_health',
        title: {
          zh: '设备健康 10 维部件矩阵',
          en: '10-Part Device Health Matrix',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'page',
        summary:
          '呈现 30 天矿方自愈率、同部件重复故障与分流估算，正常项静默灰字，点击行进入单站诊断抽屉。',
        x: 64,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_diag_drawer',
        title: {
          zh: '服务站诊断与 7 天遥测抽屉',
          en: 'Station Diagnostics & Telemetry Drawer',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '严禁远程开门/出货红线；支持导出日志/NTP 校时/原厂查升级与远程协助，展示 2×2 遥测曲线与夜间 03:00 红外自检。',
        x: 364,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_cal',
        title: {
          zh: '90 天校准台账与强审计',
          en: '90-Day Calibration & Audit Page',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'page',
        summary:
          '追踪双口校准剩余天数，支持标准件双点校准重置 90 天，独立展示底层覆写与越权拦截强审计表。',
        x: 664,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_cal_drawer',
        title: {
          zh: '校准审计完整快照抽屉',
          en: 'Calibration Audit Snapshot Drawer',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '只读展示常规校准、原厂覆写或越权拦截的系数 k/b 前后对比、关联标准件与审计原因。',
        x: 964,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_cal_override',
        title: {
          zh: '底层系数覆写与越权测试弹窗',
          en: 'Calibration Override Modal',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'modal',
        summary:
          '原厂可输入安全范围内 k/b 与原因落强审计；矿方视角提交将触发硬拦截并写越权强审计。',
        x: 964,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_cal_err',
        title: {
          zh: '越权覆写拦截与参数越界',
          en: 'Calibration Override Hard Block',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'exception',
        summary:
          '拦截矿方修改底层校准系数并永久记录「越权覆写拦截」，或拦截 k/b 超物理范围及缺原因。',
        x: 1264,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_ota',
        title: {
          zh: 'OTA 灰度发布控制台',
          en: 'OTA Canary Release Page',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'page',
        summary:
          '原厂独占，展示版本发行说明、A/B 双分区回滚保护、各运行站版本表；非原厂进入显示访问限制提示。',
        x: 664,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_ota_flow',
        title: {
          zh: 'OTA 5 步灰度推进状态',
          en: 'OTA 5-Step Flow State',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'substate',
        summary:
          '未发布→灰度 1 号站→自动安装中→灰度观察→推广全矿→已完成（支持完成后重置演示态）。',
        x: 964,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ops_ota_rollback',
        title: {
          zh: 'OTA 异常自动回滚与无站拦截',
          en: 'OTA Rollback & Guardrail',
        },
        group: {
          zh: '告警与运维',
          en: 'Alerts & Maintenance',
        },
        kind: 'exception',
        summary:
          '模拟重启自检失败触发 30s 自动回滚至基线版本并计数 rollbackCount；无运行站时禁发起。',
        x: 1264,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_prot',
        title: {
          zh: '防护概况报表（安监北极星）',
          en: 'Protection Compliance Report',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'page',
        summary:
          '严格在岗分母（剔除请假/停用/离职），含 12 周趋势图、按区队/班组排行与 CSV 导出；原厂不可见。',
        x: 1876,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_cons',
        title: {
          zh: '消耗分析与异常高频核查',
          en: 'Consumption & Abnormal Report',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'page',
        summary:
          '含 6 月堆叠柱图、区队拆解、访客独立口径尾注与 90 天异常高频人员表（原厂脱敏且隐藏异常名单）。',
        x: 2176,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_life',
        title: {
          zh: '寿命分析与批次质量回流',
          en: 'Life & Batch Quality Report',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'page',
        summary:
          '天/折合班次双口径、P25 分位、寿命分布柱图与批次相对寿命表；原厂置顶质量回流处置台。',
        x: 2476,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_life_info',
        title: {
          zh: '寿命双口径与防请假污染说明',
          en: 'Life Methodology Info Modal',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'modal',
        summary:
          '说明通气余量物理锚点、1.5 班/天折算与 P25 保守分位方法论及定位系统对接演进。',
        x: 2776,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_drill_drawer',
        title: {
          zh: '报表统一明细下钻抽屉',
          en: 'Analytics Drilldown Drawer',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'modal',
        summary:
          '展示下钻人员或前 60 条检测记录（原厂脱敏），支持导出全量 CSV 及点击滤盒 UID 打开追溯抽屉。',
        x: 2776,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_fb_mine',
        title: {
          zh: '矿方反馈异常批次弹窗',
          en: 'Mine Batch Feedback Modal',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'modal',
        summary:
          '矿方主管理员对相对寿命 <85% 的偏短批次填报井下工况说明并提交至原厂处置台。',
        x: 3076,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_fb_vendor',
        title: {
          zh: '原厂处置与召回冻结弹窗',
          en: 'Vendor Feedback Action Modal',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'modal',
        summary:
          '原厂受理留样复检、归因工况差异结案，或一键触发第 3 块批次「召回冻结」全矿装盒硬拦截。',
        x: 3376,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_fb_drawer',
        title: {
          zh: '质量回流单详情与处置抽屉',
          en: 'Quality Feedback Detail Drawer',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'modal',
        summary:
          '查看批次寿命指标、矿方反馈与原厂结论；原厂可直接在底栏受理复检、结案或触发召回。',
        x: 3076,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'co_ana_fb_err',
        title: {
          zh: '质量回流重复/缺结论拦截',
          en: 'Batch Feedback Validation Error',
        },
        group: {
          zh: '报表与质量',
          en: 'Reports & Quality',
        },
        kind: 'exception',
        summary:
          '拦截同批次重复提交受理中回流单、空说明/结论、未找到批次及跨角色越权提交或处置。',
        x: 3676,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_page',
        title: {
          zh: '组织与人员主从工作区',
          en: 'Org & People Workspace',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'page',
        summary:
          '左区队/班组树（可显隐停用）+ 右 TanStack 人员表（状态页签/快捷筛/搜索/列显隐/分页），含空档案与无匹配重置空态。',
        x: 64,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_tree_modals',
        title: {
          zh: '新建/编辑区队与班组弹窗',
          en: 'Team & Crew Form Modals',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '维护区队编号/粉尘工况档位及子班组；HR 同步组织编号与名称锁定只读。',
        x: 364,
        y: 1342,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_disable_modal',
        title: {
          zh: '停用组织前强制迁移弹窗',
          en: 'Disable Org Migration Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '严禁物理删除组织；停用前若存在在岗/请假人员，强制选择启用目标区队/班组批量调离留痕。',
        x: 364,
        y: 1444,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_batch_bar',
        title: {
          zh: '人员批量勾选操作条',
          en: 'Bulk Selection Toolbar',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'substate',
        summary:
          '勾选非离职员工后出现，支持批量改状态（在岗/请假/停用）及发起批量调区队。',
        x: 364,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_batch_transfer',
        title: {
          zh: '批量组织调动弹窗',
          en: 'Batch Transfer Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '闭合旧 MembershipPeriod 并新建生效段，确保历史检测与消耗永远锁定原区队不漂移。',
        x: 964,
        y: 1393,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_person_new',
        title: {
          zh: '新增单人档案弹窗',
          en: 'Create Person Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '建档并自动生成 6 位应急 PIN，可选模拟贴卡绑定定位卡，建后待发面罩 Kit。',
        x: 364,
        y: 1648,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_bulk_roster',
        title: {
          zh: '批量导入花名册 CSV 弹窗',
          en: 'Bulk Roster CSV Import Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '支持模板下载/文件上传/样表与错行演练，逐行预校验工号与双卡池冲突、可选自动建队建班并生成回执。',
        x: 664,
        y: 1393,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_bulk_face',
        title: {
          zh: '批量导入人脸证件照弹窗',
          en: 'Bulk Face Photo Import Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '按文件名工号匹配档案、质量评分与状态拦截，须勾选知情授权书后加密下发特征并输出回执。',
        x: 664,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_person_drawer',
        title: {
          zh: '人员完整档案抽屉',
          en: 'Person Detail Drawer',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '3 页签：档案与凭证（基础资料/定位卡/人脸/6位PIN/站点同步）、面罩与额度（Kit+账本）、历史留痕（调动/面罩/凭证）。',
        x: 664,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_person_modals',
        title: {
          zh: '人员凭证与面罩操作弹窗组',
          en: 'Person Credential & Kit Modals',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '含单人调动、绑/换卡（挂失）、单人采集人脸与撤回物理删除确认、重置 6 位 PIN、首次发面罩（+2）或换领（防重复赠额）。',
        x: 964,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_resign_modal',
        title: {
          zh: '离职 4 项强制清退核对单',
          en: 'Resignation Clearance Modal',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'modal',
        summary:
          '核对物资归还、自动吊销卡与 PIN、全端清除人脸、联动第 2 块人离账停护栏核查与永久归档确认。',
        x: 964,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'co_org_err',
        title: {
          zh: '组织与人员硬拦截集合',
          en: 'Org & People Hard Blocks',
        },
        group: {
          zh: '组织与人员',
          en: 'Org & Personnel',
        },
        kind: 'exception',
        summary:
          '拦截工号/双卡池撞号、停用区队无承接目标、未建队先建人、未勾选授权书录脸、拒脸/离职禁入库、已离职只读及离职护栏 1/2 阻断。',
        x: 1264,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_catalog',
        title: {
          zh: '产品目录页（面罩与滤盒）',
          en: 'Product Catalog Tab',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'page',
        summary:
          '展示基建准备度条、目录分区导航及面罩/滤盒型号表（原厂管自有，矿方主管理管第三方兼容贴码）。',
        x: 1876,
        y: 1444,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_if_drawer',
        title: {
          zh: '物理接口规格侧滑抽屉',
          en: 'Interface Specs Drawer',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '查看定义接口及关联面罩/滤盒/标准件数量，原厂可入口新增物理接口规格。',
        x: 2176,
        y: 1342,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_catalog_modals',
        title: {
          zh: '目录维护弹窗组',
          en: 'Catalog CRUD Modals',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '含新增接口规格、新增/编辑面罩型号、新增/编辑滤盒型号及删除面罩确认 AlertDialog。',
        x: 2176,
        y: 1444,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_rules',
        title: {
          zh: '版本化判废规则页',
          en: 'Judgment Rules Tab',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'page',
        summary:
          '按滤盒型号管理生效版本、待批草稿审阅与只读历史版本；无规则支持主管理员一键初始化 v1。',
        x: 2176,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_rule_draft',
        title: {
          zh: '起草判废规则 vN+1 弹窗',
          en: 'Draft Rule vN+1 Modal',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '调整流量/初始/阈值/成对规则并内嵌 30 天真实检测样本直方图重判影响预估与翻转样本明细。',
        x: 2776,
        y: 1393,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_rule_drawer',
        title: {
          zh: '规则版本快照与驳回弹窗',
          en: 'Rule Snapshot Drawer & Reject Modal',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '只读核查规则参数快照与审计依据，支持主管理员填写原因驳回草稿或提前生效待生效规则。',
        x: 2776,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_standards',
        title: {
          zh: 'RFID 校准标准件资产台账',
          en: 'Calibration Standards Tab',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'page',
        summary:
          '汇总高低阻在用与 30 天临期/过期件数，追踪检定周期、校准包与现场保管人。',
        x: 2176,
        y: 1648,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_std_modals',
        title: {
          zh: '标准件登记/分配/报废弹窗组',
          en: 'Standard Lifecycle Modals',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '原厂登记高低阻标准件入场与停用报废（全站同步拒收）；矿方主管理员分配校准包与保管人。',
        x: 2776,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_stations',
        title: {
          zh: '服务站与拓扑卡片页',
          en: 'Stations & Topology Page',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'page',
        summary:
          '按状态筛选展示服务站 SN、货道水位网格与红外回收仓条；空态引导原厂注册首台服务站。',
        x: 1576,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_station_drawer',
        title: {
          zh: '服务站拓扑与货道配置抽屉',
          en: 'Station Topology Drawer',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '原厂验收上线/维护停用/增删 4 货道模块；查看左右检测口、清运归零、标故障/恢复与跳转上柜。',
        x: 1876,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_station_modals',
        title: {
          zh: '服务站入网与配置弹窗组',
          en: 'Station Registration & Config Modals',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '含原厂注册新站入网、矿方修改点位/低水位阈值、原厂修改检测口快换适配器/通信/容量。',
        x: 2476,
        y: 1393,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_decom_modal',
        title: {
          zh: '服务站撤场注销护栏核对弹窗',
          en: 'Station Decommission Guardrail Modal',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '强校验「货道余量=0 且 红外回收仓=0」，未抽空支持快捷登记现场抽盒退仓后再不可逆归档。',
        x: 2476,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_supply',
        title: {
          zh: '货源批次、料盒与基建流水页',
          en: 'Supply Batches, Cassettes & Logs',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'page',
        summary:
          '三下划线页签：批次台账（收货/召回）、周转料盒（一盒一批次/抽出退仓）、不可篡改基建流水（分类搜索）。',
        x: 2476,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_batch_drawer',
        title: {
          zh: '批次详情与受影响在柜料盒抽屉',
          en: 'Batch Detail Drawer',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '查看批次 RFID 码段、余量、保质期与入库留痕；召回冻结批次高亮列出受影响在柜料盒。',
        x: 3076,
        y: 1393,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_supply_modals',
        title: {
          zh: '货源与料盒维护弹窗组',
          en: 'Supply CRUD & Recall Modals',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '含原厂出厂发货、矿方补录/第三方贴码入库、原厂召回冻结/解冻、批量新建空置周转料盒。',
        x: 3076,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_load_wizard',
        title: {
          zh: '4 步装盒上柜向导弹窗',
          en: 'FEFO Load Cassette Wizard',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'modal',
        summary:
          '选运行站货道（可换柜）→配空置料盒→按 FEFO 选批次（召回冻结硬锁）→原子扣减仓存上柜。',
        x: 3076,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'co_infra_err',
        title: {
          zh: '设备与货源硬拦截集合',
          en: 'Infra Hard Blocks',
        },
        group: {
          zh: '设备与货源',
          en: 'Infra & Supply Chain',
        },
        kind: 'exception',
        summary:
          '拦截佩戴中删面罩、仅留 1 款禁停用、规则低于初始+60Pa/超 350Pa 未勾选确认、撤场余量非 0、已报废/过期标件分配、召回冻结禁收货与装盒、型号错配及模块非空禁拆。',
        x: 3376,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_day0_form',
        title: {
          zh: '未开通态：场地开通表单',
          en: 'Unprovisioned Site Setup Form',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'entry',
        summary:
          'site.provisioned 为 false 时渲染的 Day 0 开通表单，建立租户场地与首位主管理员并写入审计。',
        x: 64,
        y: 1930,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_site',
        title: {
          zh: '场地档案页',
          en: 'Site Profile Page',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'page',
        summary:
          '展示服务期剩余与对接人，原厂可改商业合同与运行状态，矿方主管理员仅改地址与现场联系人，库管只读，含原厂移交横幅。',
        x: 364,
        y: 1930,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_accounts',
        title: {
          zh: '账号与站端权限及值守链页',
          en: 'Accounts, Station Keys & Escalation',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'page',
        summary:
          '账号台账（全部/已开通密钥/待关注筛选与空态）及 4 级应急值守与 30 分钟超时兜底链配置。',
        x: 664,
        y: 1930,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_account_modal',
        title: {
          zh: '新建/编辑管理账号弹窗',
          en: 'Account Form Modal',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary:
          '配置 3+1 角色、企微绑定、可选关联一线员工（一卡两用）、区队/班组范围与新建同步签发站端密钥。',
        x: 1564,
        y: 1828,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_key_drawer',
        title: {
          zh: '站端物理运维密钥详情抽屉',
          en: 'Station Auth Key Drawer',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary:
          '展示管理卡、4 位维护 PIN 显隐（跨方脱敏隔离）、同步站数、值守职责；原厂支持 7/30/90 天续期与模拟到期拦截。',
        x: 964,
        y: 1879,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_key_modals',
        title: {
          zh: '站端密钥签发/重置 PIN/吊销弹窗组',
          en: 'Station Key Action Modals',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary:
          'StationAuthDialog 统一卡池校验并绑定适用站点；独立重置 4 位维护 PIN 及确认吊销站端维护权。',
        x: 1564,
        y: 1930,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_role_guide',
        title: {
          zh: '角色边界与双轨授权说明抽屉',
          en: 'Role & Track Guide Drawer',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary:
          '只读解释 3+1 预置角色隔离边界及轨道 A 矿方长期/轨道 B 原厂限时双轨站端密钥。',
        x: 964,
        y: 1981,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_disable_modal',
        title: {
          zh: '账号停用与护栏核查弹窗',
          en: 'Disable Account Guardrail Modal',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary:
          '停用前校验护栏 1（唯一主管理员）与护栏 2（唯一响应/兜底/抄送），触发拦截引导新增接替或前往值守链移交。',
        x: 1264,
        y: 1879,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_audit',
        title: {
          zh: '安全审计日志页',
          en: 'Security Audit Logs Page',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'page',
        summary:
          '按 6 分类与关键词检索不可篡改 Append-Only 审计流水，含无匹配空态。',
        x: 1264,
        y: 1981,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_audit_drawer',
        title: {
          zh: '安全审计日志快照抽屉',
          en: 'Audit Log Snapshot Drawer',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'modal',
        summary: '只读查看事件归属、变更前后快照（删除线对比）与操作明细说明。',
        x: 1564,
        y: 2032,
        w: 224,
        h: 72,
      },
      {
        id: 'co_access_err',
        title: {
          zh: '权限隔离与安全护栏拦截',
          en: 'Access & Guardrail Hard Blocks',
        },
        group: {
          zh: '场地与权限',
          en: 'Site & Access Control',
        },
        kind: 'exception',
        summary:
          '拦截跨方增改/停用/吊销账号与密钥、护栏 1/2 断链、统一卡池撞号、原厂密钥未设限时/已到期阻断、关联离职员工禁恢复账号。',
        x: 1864,
        y: 1930,
        w: 224,
        h: 72,
      },
    ],
    edges: [
      {
        from: 'co_login',
        to: 'co_login_err',
        label: {
          zh: '账号异常或忘记密码',
          en: 'Invalid/Disabled/Forgot',
        },
        path: 'exception',
      },
      {
        from: 'co_login',
        to: 'co_role_gate',
        label: {
          zh: '手机号或企微登录成功',
          en: 'Sign In OK',
        },
        path: 'primary',
      },
      {
        from: 'co_role_gate',
        to: 'co_access_day0_form',
        label: {
          zh: '未开通且非向导模式',
          en: 'Unprovisioned Direct',
        },
        path: 'branch',
      },
      {
        from: 'co_role_gate',
        to: 'co_day0_s1',
        label: {
          zh: '白纸开矿模式未投运',
          en: 'Blank Mode Setup',
        },
        path: 'branch',
      },
      {
        from: 'co_role_gate',
        to: 'co_wb_mine',
        label: {
          zh: '矿方主管理或库房运维',
          en: 'Mine/Ops Role',
        },
        path: 'primary',
      },
      {
        from: 'co_role_gate',
        to: 'co_wb_team',
        label: {
          zh: '区队管理员',
          en: 'Team Admin Role',
        },
        path: 'branch',
      },
      {
        from: 'co_role_gate',
        to: 'co_wb_vendor',
        label: {
          zh: '滤盾原厂工程师',
          en: 'Vendor Role',
        },
        path: 'branch',
      },
      {
        from: 'co_account_dialog',
        to: 'co_access_audit',
        label: {
          zh: '查看安全审计日志',
          en: 'Open Audit Log',
        },
        path: 'branch',
      },
      {
        from: 'co_account_dialog',
        to: 'co_login',
        label: {
          zh: '退出当前登录会话',
          en: 'Sign Out',
        },
        path: 'loop',
      },
      {
        from: 'co_cmdk',
        to: 'co_org_person_drawer',
        label: {
          zh: '检索直达人员档案',
          en: 'Jump to Person',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_filter_drawer',
        label: {
          zh: '检索直达滤盒 UID',
          en: 'Jump to Filter UID',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_infra_stations',
        label: {
          zh: '检索直达服务站',
          en: 'Jump to Station',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_access_accounts',
        label: {
          zh: '检索直达管理账号',
          en: 'Jump to Account',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_org_person_new',
        label: {
          zh: '快捷新建单人档案',
          en: 'Quick New Person',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_org_bulk_roster',
        label: {
          zh: '快捷批量导入花名册',
          en: 'Quick Bulk Roster',
        },
        path: 'branch',
      },
      {
        from: 'co_cmdk',
        to: 'co_org_bulk_face',
        label: {
          zh: '快捷批量导入人脸',
          en: 'Quick Bulk Face',
        },
        path: 'branch',
      },
      {
        from: 'co_day0_s1',
        to: 'co_day0_s2',
        label: {
          zh: '开通并建首位主管理员',
          en: 'Site Provisioned',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s1',
        to: 'co_day0_err',
        label: {
          zh: '必填校验失败',
          en: 'Validation Error',
        },
        path: 'exception',
      },
      {
        from: 'co_day0_s2',
        to: 'co_day0_handoff',
        label: {
          zh: '首站上线+标件+首批发货',
          en: 'Hardware Kit Ready',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s2',
        to: 'co_day0_err',
        label: {
          zh: '非原厂或字段缺失',
          en: 'Role/Field Error',
        },
        path: 'exception',
      },
      {
        from: 'co_day0_handoff',
        to: 'co_day0_s3',
        label: {
          zh: '一键切换矿方主管理员',
          en: 'Switch to Mine Admin',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s3',
        to: 'co_day0_s4',
        label: {
          zh: '签发维护钥匙与值守链',
          en: 'Keys & Escalation Ready',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s3',
        to: 'co_day0_err',
        label: {
          zh: 'PIN 格式或建库管失败',
          en: 'Key/Ops Error',
        },
        path: 'exception',
      },
      {
        from: 'co_day0_s4',
        to: 'co_day0_s5',
        label: {
          zh: '批准 v1 并收货上柜',
          en: 'Rule & Supply Ready',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s4',
        to: 'co_day0_err',
        label: {
          zh: '未确认国标或装盒失败',
          en: 'Rule/Load Error',
        },
        path: 'exception',
      },
      {
        from: 'co_day0_s5',
        to: 'co_day0_ready',
        label: {
          zh: '建首队首人并发面罩 +2',
          en: 'First Kit Issued',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_s5',
        to: 'co_day0_err',
        label: {
          zh: '卡号撞号或必填缺失',
          en: 'Create/Kit Error',
        },
        path: 'exception',
      },
      {
        from: 'co_day0_ready',
        to: 'co_wb_mine',
        label: {
          zh: '正式开矿解锁全菜单',
          en: 'Launch Console',
        },
        path: 'primary',
      },
      {
        from: 'co_day0_card',
        to: 'co_access_accounts',
        label: {
          zh: '跳转配置密钥与值守',
          en: 'Go Auth Config',
        },
        path: 'branch',
      },
      {
        from: 'co_day0_card',
        to: 'co_infra_stations',
        label: {
          zh: '跳转设备与规则货源',
          en: 'Go Infra Setup',
        },
        path: 'branch',
      },
      {
        from: 'co_day0_card',
        to: 'co_org_page',
        label: {
          zh: '跳转建立区队与员工',
          en: 'Go Org Setup',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_mine',
        to: 'co_wb_todo_drawer',
        label: {
          zh: '点击待办或连续处置',
          en: 'Open Todo Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_wb_mine',
        to: 'co_wb_empty',
        label: {
          zh: '待办清零或无运行站',
          en: 'Empty State',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_mine',
        to: 'co_day0_card',
        label: {
          zh: '未满 6/6 显示筹建卡',
          en: 'Day 0 Pending',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_mine',
        to: 'co_ana_prot',
        label: {
          zh: '点击达标率指标',
          en: 'Drill Compliance',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_mine',
        to: 'co_ledger_filters',
        label: {
          zh: '点击今日换新指标',
          en: 'Open Filter Ledger',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_mine',
        to: 'co_supply_replenish',
        label: {
          zh: '点击运行站指标',
          en: 'Open Replenish',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_team',
        to: 'co_wb_todo_drawer',
        label: {
          zh: '裁决本队待审批单',
          en: 'Decide Team Approval',
        },
        path: 'primary',
      },
      {
        from: 'co_wb_team',
        to: 'co_filter_drawer',
        label: {
          zh: '班前会点名查滤盒',
          en: 'Inspect Filter UID',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_team',
        to: 'co_ana_prot',
        label: {
          zh: '查看本队防护报表',
          en: 'Open Team Report',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_team',
        to: 'co_org_page',
        label: {
          zh: '查看本队花名册',
          en: 'Open Team Roster',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_wb_todo_drawer',
        label: {
          zh: '处置报修单或告警抄送',
          en: 'Handle Ticket/Alert',
        },
        path: 'primary',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_supply_vmi',
        label: {
          zh: '前往 VMI 履约台',
          en: 'Open VMI',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_ana_life',
        label: {
          zh: '前往质量回流台',
          en: 'Open Quality Feedback',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_ops_ota',
        label: {
          zh: '点击 OTA 灰度指标',
          en: 'Open OTA',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_infra_stations',
        label: {
          zh: '点击设备拓扑',
          en: 'Open Station Assets',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_ledger_filters',
        label: {
          zh: '点击脱敏追溯',
          en: 'Open Masked Trace',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_vendor',
        to: 'co_wb_empty',
        label: {
          zh: '无待办或无入网设备',
          en: 'Empty State',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_todo_drawer',
        to: 'co_ledger_approvals',
        label: {
          zh: '在完整审批/对账页打开',
          en: 'Expand to Approvals',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_todo_drawer',
        to: 'co_supply_replenish',
        label: {
          zh: '在完整补货/清运页打开',
          en: 'Expand to Supply',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_todo_drawer',
        to: 'co_ops_tickets',
        label: {
          zh: '在完整报修台打开',
          en: 'Expand to Tickets',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_todo_drawer',
        to: 'co_ops_alerts',
        label: {
          zh: '在完整告警中心打开',
          en: 'Expand to Alerts',
        },
        path: 'branch',
      },
      {
        from: 'co_wb_todo_drawer',
        to: 'co_ops_fake_close_err',
        label: {
          zh: '硬锁工单/告警禁人工关闭',
          en: 'Blocked Fake Close',
        },
        path: 'exception',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_ap_detail',
        label: {
          zh: '选中审批或复核单',
          en: 'Select Approval',
        },
        path: 'primary',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_recon_detail',
        label: {
          zh: '选中离线对账单',
          en: 'Select Recon',
        },
        path: 'primary',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_ap_new',
        label: {
          zh: '点击代录入申请',
          en: 'New Exception Request',
        },
        path: 'branch',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_offline_drill',
        label: {
          zh: '点击断网演练',
          en: 'Open Offline Drill',
        },
        path: 'branch',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_ap_empty',
        label: {
          zh: '当前队列无单据',
          en: 'Queue Empty',
        },
        path: 'branch',
      },
      {
        from: 'co_ledger_ap_detail',
        to: 'co_ledger_global',
        label: {
          zh: '批准后自动写入个人账本',
          en: 'Append Ledger Entry',
        },
        path: 'loop',
      },
      {
        from: 'co_ledger_ap_detail',
        to: 'co_ledger_ap_err',
        label: {
          zh: '越权或重复审批拦截',
          en: 'Approval Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ledger_ap_new',
        to: 'co_ledger_ap_detail',
        label: {
          zh: '提交进入待审批队列',
          en: 'Submit Request',
        },
        path: 'loop',
      },
      {
        from: 'co_ledger_ap_new',
        to: 'co_ledger_ap_err',
        label: {
          zh: '空事由或离职人员拦截',
          en: 'Submit Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ledger_offline_drill',
        to: 'co_ledger_recon_detail',
        label: {
          zh: '恢复联网检出跨站透支',
          en: 'Restore Creates Recon',
        },
        path: 'loop',
      },
      {
        from: 'co_ledger_offline_drill',
        to: 'co_ledger_ap_err',
        label: {
          zh: '同一断网二次透支拦截',
          en: 'Duplicate Offline Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ledger_recon_detail',
        to: 'co_ledger_global',
        label: {
          zh: '欠额/冲正/追回核销入账',
          en: 'Reconcile Ledger',
        },
        path: 'loop',
      },
      {
        from: 'co_ledger_visitor',
        to: 'co_ledger_visitor_sheet',
        label: {
          zh: '点击登记库房出库',
          en: 'Open Issue Sheet',
        },
        path: 'primary',
      },
      {
        from: 'co_ledger_visitor_sheet',
        to: 'co_ledger_visitor_err',
        label: {
          zh: '召回冻结或库存不足拦截',
          en: 'Issue Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ledger_visitor_sheet',
        to: 'co_ledger_visitor',
        label: {
          zh: 'FEFO 出库生成台账单',
          en: 'Issue Recorded',
        },
        path: 'loop',
      },
      {
        from: 'co_ledger_filters',
        to: 'co_ledger_global',
        label: {
          zh: '切换至额度账本视图',
          en: 'Switch to Ledger',
        },
        path: 'branch',
      },
      {
        from: 'co_ledger_filters',
        to: 'co_filter_drawer',
        label: {
          zh: '点击滤盒行查 7 阶段',
          en: 'Open Unit Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_ledger_global',
        to: 'co_ledger_filters',
        label: {
          zh: '切换至一物一码视图',
          en: 'Switch to Units',
        },
        path: 'branch',
      },
      {
        from: 'co_supply_replenish',
        to: 'co_supply_rp_steps',
        label: {
          zh: '推进补货任务四步闭环',
          en: 'Advance Replenish Task',
        },
        path: 'primary',
      },
      {
        from: 'co_supply_replenish',
        to: 'co_supply_rp_new',
        label: {
          zh: '点击手工发起补货',
          en: 'New Replenish Task',
        },
        path: 'branch',
      },
      {
        from: 'co_supply_replenish',
        to: 'co_supply_clear_exec',
        label: {
          zh: '点击站点红外清运',
          en: 'Run Infrared Clearing',
        },
        path: 'primary',
      },
      {
        from: 'co_supply_replenish',
        to: 'co_infra_supply',
        label: {
          zh: '跳转货源与料盒',
          en: 'Go Infra Supply',
        },
        path: 'branch',
      },
      {
        from: 'co_supply_rp_steps',
        to: 'co_supply_rp_err',
        label: {
          zh: '召回批次硬拦截/红灯转报修',
          en: 'Recall Block / Red Lane',
        },
        path: 'exception',
      },
      {
        from: 'co_supply_rp_steps',
        to: 'co_ops_tickets',
        label: {
          zh: '红灯停用自动派生 E21 工单',
          en: 'Auto Create E21 Ticket',
        },
        path: 'exception',
      },
      {
        from: 'co_supply_clear_exec',
        to: 'co_filter_drawer',
        label: {
          zh: '展开 EPC 点击直达滤盒',
          en: 'Inspect Cleared EPC',
        },
        path: 'branch',
      },
      {
        from: 'co_supply_vmi',
        to: 'co_supply_vmi_new',
        label: {
          zh: '矿方推送 VMI 采购单',
          en: 'Create VMI Order',
        },
        path: 'primary',
      },
      {
        from: 'co_supply_vmi_new',
        to: 'co_supply_vmi_err',
        label: {
          zh: '越权或数量超限拦截',
          en: 'VMI Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_supply_vmi',
        to: 'co_infra_supply',
        label: {
          zh: '原厂发运转在途批次/跳台账',
          en: 'Dispatch to Batch',
        },
        path: 'loop',
      },
      {
        from: 'co_ops_alerts',
        to: 'co_ops_alert_drawer',
        label: {
          zh: '点击告警行查通知链',
          en: 'Open Alert Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_ops_alerts',
        to: 'co_ops_alert_cfg',
        label: {
          zh: '点击防抖策略',
          en: 'Open Alert Config',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_alerts',
        to: 'co_ops_tickets',
        label: {
          zh: '切换至硬件报修工单',
          en: 'Switch to Tickets',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_alerts',
        to: 'co_ops_fake_close_err',
        label: {
          zh: '关单被活跃硬件故障锁拦截',
          en: 'Locked by Ticket',
        },
        path: 'exception',
      },
      {
        from: 'co_ops_alert_drawer',
        to: 'co_access_accounts',
        label: {
          zh: '跳转值守链配置',
          en: 'Configure Escalation',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_alert_drawer',
        to: 'co_ops_tickets',
        label: {
          zh: '前往关联报修工单',
          en: 'Go Linked Ticket',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_tickets',
        to: 'co_ops_ticket_drawer',
        label: {
          zh: '点击工单行处置',
          en: 'Open Ticket Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_ops_tickets',
        to: 'co_ops_ticket_new',
        label: {
          zh: '点击新建现场报修',
          en: 'New Repair Ticket',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_ticket_drawer',
        to: 'co_ops_fake_close_err',
        label: {
          zh: '硬件未复位禁人工结单',
          en: 'Hard Lock Active',
        },
        path: 'exception',
      },
      {
        from: 'co_ops_ticket_drawer',
        to: 'co_ops_alerts',
        label: {
          zh: '复位自检通过自动双闭环',
          en: 'Reset Auto-Closes Alert',
        },
        path: 'loop',
      },
      {
        from: 'co_ops_health',
        to: 'co_ops_diag_drawer',
        label: {
          zh: '点击站点行进入诊断',
          en: 'Open Diagnostics',
        },
        path: 'primary',
      },
      {
        from: 'co_ops_health',
        to: 'co_ops_cal',
        label: {
          zh: '切换 90 天校准审计',
          en: 'Switch to Cal Audit',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_health',
        to: 'co_ops_ota',
        label: {
          zh: '原厂切换 OTA 灰度发布',
          en: 'Switch to OTA',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_cal',
        to: 'co_ops_cal_drawer',
        label: {
          zh: '点击审计行查系数快照',
          en: 'Open Cal Snapshot',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_cal',
        to: 'co_ops_cal_override',
        label: {
          zh: '点击底层覆写/覆写测试',
          en: 'Open Override Modal',
        },
        path: 'branch',
      },
      {
        from: 'co_ops_cal_override',
        to: 'co_ops_cal_err',
        label: {
          zh: '矿方越权覆写/系数越界',
          en: 'Override Denied/Invalid',
        },
        path: 'exception',
      },
      {
        from: 'co_ops_ota',
        to: 'co_ops_ota_flow',
        label: {
          zh: '原厂分步推进灰度发布',
          en: 'Advance OTA Step',
        },
        path: 'primary',
      },
      {
        from: 'co_ops_ota_flow',
        to: 'co_ops_ota_rollback',
        label: {
          zh: '模拟自检异常自动回滚',
          en: 'Auto Rollback Drill',
        },
        path: 'exception',
      },
      {
        from: 'co_ops_ota_rollback',
        to: 'co_ops_ota_flow',
        label: {
          zh: '回滚基线后可重推或重置',
          en: 'Retry or Reset Demo',
        },
        path: 'loop',
      },
      {
        from: 'co_ana_prot',
        to: 'co_ana_drill_drawer',
        label: {
          zh: '点击指标/排行下钻人员',
          en: 'Drill People List',
        },
        path: 'primary',
      },
      {
        from: 'co_ana_cons',
        to: 'co_ana_drill_drawer',
        label: {
          zh: '点击指标/区队/异常行下钻',
          en: 'Drill Test Records',
        },
        path: 'primary',
      },
      {
        from: 'co_ana_life',
        to: 'co_ana_drill_drawer',
        label: {
          zh: '点击样本/寿命柱图下钻',
          en: 'Drill Life Samples',
        },
        path: 'primary',
      },
      {
        from: 'co_ana_life',
        to: 'co_ana_life_info',
        label: {
          zh: '点击口径说明',
          en: 'Open Methodology Info',
        },
        path: 'branch',
      },
      {
        from: 'co_ana_life',
        to: 'co_ana_fb_mine',
        label: {
          zh: '矿方主管理反馈偏短批次',
          en: 'Mine Report Short Life',
        },
        path: 'branch',
      },
      {
        from: 'co_ana_life',
        to: 'co_ana_fb_drawer',
        label: {
          zh: '点击回流单查详情/处置',
          en: 'Open Feedback Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_ana_life',
        to: 'co_infra_supply',
        label: {
          zh: '跳转货源批次台账',
          en: 'Go Infra Supply',
        },
        path: 'branch',
      },
      {
        from: 'co_ana_fb_mine',
        to: 'co_ana_fb_err',
        label: {
          zh: '重复提交或空说明拦截',
          en: 'Feedback Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ana_fb_drawer',
        to: 'co_ana_fb_vendor',
        label: {
          zh: '原厂受理/结案/触发召回',
          en: 'Vendor Handle Action',
        },
        path: 'primary',
      },
      {
        from: 'co_ana_fb_vendor',
        to: 'co_infra_supply',
        label: {
          zh: '触发第 3 块批次召回冻结',
          en: 'Freeze Batch in Supply',
        },
        path: 'loop',
      },
      {
        from: 'co_ana_fb_vendor',
        to: 'co_ana_fb_err',
        label: {
          zh: '缺结论或无批次拦截',
          en: 'Handle Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_ana_drill_drawer',
        to: 'co_filter_drawer',
        label: {
          zh: '点击 UID 追溯滤盒履历',
          en: 'Trace Filter UID',
        },
        path: 'branch',
      },
      {
        from: 'co_org_page',
        to: 'co_org_tree_modals',
        label: {
          zh: '新建/编辑区队或班组',
          en: 'Create/Edit Org',
        },
        path: 'branch',
      },
      {
        from: 'co_org_page',
        to: 'co_org_disable_modal',
        label: {
          zh: '停用区队或班组',
          en: 'Disable Org',
        },
        path: 'branch',
      },
      {
        from: 'co_org_page',
        to: 'co_org_batch_bar',
        label: {
          zh: '勾选多名非离职人员',
          en: 'Select People Rows',
        },
        path: 'branch',
      },
      {
        from: 'co_org_batch_bar',
        to: 'co_org_batch_transfer',
        label: {
          zh: '点击批量调区队',
          en: 'Batch Transfer',
        },
        path: 'primary',
      },
      {
        from: 'co_org_page',
        to: 'co_org_person_new',
        label: {
          zh: '点击新增人员',
          en: 'New Person',
        },
        path: 'primary',
      },
      {
        from: 'co_org_page',
        to: 'co_org_bulk_roster',
        label: {
          zh: '批量导入花名册 CSV',
          en: 'Bulk Roster CSV',
        },
        path: 'branch',
      },
      {
        from: 'co_org_page',
        to: 'co_org_bulk_face',
        label: {
          zh: '批量导入人脸证件照',
          en: 'Bulk Face Import',
        },
        path: 'branch',
      },
      {
        from: 'co_org_page',
        to: 'co_org_person_drawer',
        label: {
          zh: '点击人员行或发面罩',
          en: 'Open Person Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_org_person_new',
        to: 'co_org_person_drawer',
        label: {
          zh: '建档成功打开详情待发面罩',
          en: 'Created Opens Drawer',
        },
        path: 'loop',
      },
      {
        from: 'co_org_person_drawer',
        to: 'co_org_person_modals',
        label: {
          zh: '调动/绑换卡/录删脸/PIN/面罩',
          en: 'Manage Cred & Kit',
        },
        path: 'primary',
      },
      {
        from: 'co_org_person_drawer',
        to: 'co_org_resign_modal',
        label: {
          zh: '办理离职 4 项清退',
          en: 'Start Resignation',
        },
        path: 'branch',
      },
      {
        from: 'co_org_resign_modal',
        to: 'co_access_accounts',
        label: {
          zh: '护栏拦截跳转移交账号值守',
          en: 'Handoff Linked Account',
        },
        path: 'exception',
      },
      {
        from: 'co_org_resign_modal',
        to: 'co_org_err',
        label: {
          zh: '未交回缺备注或护栏拦截',
          en: 'Resign Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_org_person_modals',
        to: 'co_org_err',
        label: {
          zh: '撞号/未授权/已离职只读拦截',
          en: 'Cred/Kit Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_org_tree_modals',
        to: 'co_org_err',
        label: {
          zh: '编号重名或 HR 只读拦截',
          en: 'Org Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_org_disable_modal',
        to: 'co_org_err',
        label: {
          zh: '无承接启用区队拦截',
          en: 'Migration Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_org_bulk_roster',
        to: 'co_org_err',
        label: {
          zh: '预校验全失败或工号卡号撞号',
          en: 'Roster Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_org_bulk_face',
        to: 'co_org_err',
        label: {
          zh: '未签授权或工号不匹配拦截',
          en: 'Face Batch Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_catalog',
        to: 'co_infra_if_drawer',
        label: {
          zh: '查看物理接口规格',
          en: 'Open Interface Specs',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_catalog',
        to: 'co_infra_catalog_modals',
        label: {
          zh: '新增编辑型号或删除面罩',
          en: 'CRUD Catalog Model',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_catalog',
        to: 'co_infra_rules',
        label: {
          zh: '切至判废规则分区',
          en: 'Switch to Rules',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_catalog',
        to: 'co_infra_standards',
        label: {
          zh: '切至校准标准件分区',
          en: 'Switch to Standards',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_catalog_modals',
        to: 'co_infra_err',
        label: {
          zh: '佩戴中禁删/阈值边界/跨方拦截',
          en: 'Catalog Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_rules',
        to: 'co_infra_rule_draft',
        label: {
          zh: '起草新版本 vN+1',
          en: 'Draft Next Rule',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_rules',
        to: 'co_infra_rule_drawer',
        label: {
          zh: '查看版本快照或驳回草稿',
          en: 'Inspect/Reject Rule',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_rule_draft',
        to: 'co_infra_err',
        label: {
          zh: '阈值<初始+60 或 >350 未勾选',
          en: 'Rule Safety Block',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_standards',
        to: 'co_infra_std_modals',
        label: {
          zh: '登记/分配保管/停用报废',
          en: 'Manage Standards',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_std_modals',
        to: 'co_infra_err',
        label: {
          zh: '过期/报废标件禁重新投入',
          en: 'Standard Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_stations',
        to: 'co_infra_station_drawer',
        label: {
          zh: '点击服务站卡查拓扑',
          en: 'Open Station Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_stations',
        to: 'co_infra_station_modals',
        label: {
          zh: '原厂注册新站入网',
          en: 'Register Station',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_station_drawer',
        to: 'co_infra_station_modals',
        label: {
          zh: '编辑部署阈值或硬件拓扑',
          en: 'Edit Station Config',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_station_drawer',
        to: 'co_infra_decom_modal',
        label: {
          zh: '发起撤场注销核验',
          en: 'Decommission Station',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_station_drawer',
        to: 'co_infra_supply',
        label: {
          zh: '空货道跳转上柜',
          en: 'Go Load Cassette',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_decom_modal',
        to: 'co_infra_err',
        label: {
          zh: '货道或回收仓余量非 0 拦截',
          en: 'Decom Guardrail Block',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_supply',
        to: 'co_infra_batch_drawer',
        label: {
          zh: '点击批次行查受影响料盒',
          en: 'Open Batch Drawer',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_supply',
        to: 'co_infra_supply_modals',
        label: {
          zh: '发货/补录/召回/建料盒',
          en: 'Supply & Recall Ops',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_supply',
        to: 'co_infra_load_wizard',
        label: {
          zh: '点击装盒上柜 (FEFO)',
          en: 'Open Load Wizard',
        },
        path: 'primary',
      },
      {
        from: 'co_infra_load_wizard',
        to: 'co_infra_err',
        label: {
          zh: '点击召回冻结批次硬拦截',
          en: 'Recall Batch Hard Block',
        },
        path: 'exception',
      },
      {
        from: 'co_infra_supply_modals',
        to: 'co_infra_err',
        label: {
          zh: '召回禁收货/编号重复/型号错配',
          en: 'Supply Op Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_access_day0_form',
        to: 'co_access_site',
        label: {
          zh: '开通场地并建主管理员',
          en: 'Provisioned Site',
        },
        path: 'primary',
      },
      {
        from: 'co_access_day0_form',
        to: 'co_access_err',
        label: {
          zh: '越权或必填校验失败',
          en: 'Provision Blocked',
        },
        path: 'exception',
      },
      {
        from: 'co_access_site',
        to: 'co_access_accounts',
        label: {
          zh: '移交矿方或点击指标卡',
          en: 'Go Accounts Tab',
        },
        path: 'primary',
      },
      {
        from: 'co_access_site',
        to: 'co_day0_card',
        label: {
          zh: '展示 Day 0 就绪进度',
          en: 'Show Day 0 Card',
        },
        path: 'branch',
      },
      {
        from: 'co_access_accounts',
        to: 'co_access_account_modal',
        label: {
          zh: '新建或编辑管理账号',
          en: 'Create/Edit Account',
        },
        path: 'primary',
      },
      {
        from: 'co_access_accounts',
        to: 'co_access_key_drawer',
        label: {
          zh: '点击账号行查看站端密钥',
          en: 'Open Key Drawer',
        },
        path: 'primary',
      },
      {
        from: 'co_access_accounts',
        to: 'co_access_role_guide',
        label: {
          zh: '点击权限说明',
          en: 'Open Role Guide',
        },
        path: 'branch',
      },
      {
        from: 'co_access_accounts',
        to: 'co_access_disable_modal',
        label: {
          zh: '菜单发起停用账号',
          en: 'Disable Account',
        },
        path: 'branch',
      },
      {
        from: 'co_access_key_drawer',
        to: 'co_access_key_modals',
        label: {
          zh: '签发/变更/重置PIN/吊销',
          en: 'Manage Station Key',
        },
        path: 'primary',
      },
      {
        from: 'co_access_key_drawer',
        to: 'co_access_err',
        label: {
          zh: '原厂授权模拟到期阻断',
          en: 'Vendor Key Expired',
        },
        path: 'exception',
      },
      {
        from: 'co_access_key_modals',
        to: 'co_access_err',
        label: {
          zh: '统一卡池撞号或跨方隔离',
          en: 'Key Guardrail Block',
        },
        path: 'exception',
      },
      {
        from: 'co_access_disable_modal',
        to: 'co_access_account_modal',
        label: {
          zh: '护栏 1 拦截去新增接替主管理',
          en: 'Add Replacement Admin',
        },
        path: 'exception',
      },
      {
        from: 'co_access_disable_modal',
        to: 'co_access_err',
        label: {
          zh: '护栏 2 唯一兜底/抄送拦截',
          en: 'Guardrail 2 Block',
        },
        path: 'exception',
      },
      {
        from: 'co_access_audit',
        to: 'co_access_audit_drawer',
        label: {
          zh: '点击审计行查前后快照',
          en: 'Open Audit Snapshot',
        },
        path: 'primary',
      },
      {
        from: 'co_role_gate',
        to: 'co_account_dialog',
        label: {
          zh: '点击侧栏底部账户',
          en: 'Open Account Dialog',
        },
        path: 'branch',
      },
      {
        from: 'co_role_gate',
        to: 'co_cmdk',
        label: {
          zh: '⌘K 全局检索命令面板',
          en: 'Open Command Palette',
        },
        path: 'branch',
      },
      {
        from: 'co_ledger_approvals',
        to: 'co_ledger_visitor',
        label: {
          zh: '切「访客与活动领用」页签',
          en: 'Tab: Visitor Issues',
        },
        path: 'branch',
      },
      {
        from: 'co_ana_prot',
        to: 'co_ana_cons',
        label: {
          zh: '切「消耗分析与预估」页签',
          en: 'Tab: Consumption',
        },
        path: 'branch',
      },
      {
        from: 'co_ana_cons',
        to: 'co_ana_life',
        label: {
          zh: '切「寿命与质量回流」页签',
          en: 'Tab: Life & Quality',
        },
        path: 'branch',
      },
      {
        from: 'co_supply_replenish',
        to: 'co_ops_health',
        label: {
          zh: '切「设备健康与校准」页签',
          en: 'Tab: Device Health',
        },
        path: 'branch',
      },
      {
        from: 'co_infra_stations',
        to: 'co_infra_catalog',
        label: {
          zh: '切「产品与判废标准」页签',
          en: 'Tab: Catalog & Rules',
        },
        path: 'branch',
      },
      {
        from: 'co_access_accounts',
        to: 'co_access_audit',
        label: {
          zh: '切「安全审计日志」页签',
          en: 'Tab: Audit Logs',
        },
        path: 'branch',
      },
    ],
    title: {
      zh: '管理控制台 · 完整 User Flow',
      en: 'Ops Console · Complete User Flow',
    },
    caption: {
      zh: '管理控制台完整业务流 · 105 个业务页面、抽屉与硬护栏异常态（滚轮缩放、拖拽浏览，右上角全屏展开）',
      en: 'Ops Console complete user flow · 105 business views, drawers & hard-guardrail exceptions (scroll to zoom, drag to pan)',
    },
  },
  mobile: {
    id: 'mobile',
    width: 2776,
    height: 1784,
    lanes: [
      {
        id: 'mobile_lane_0',
        label: {
          zh: '入口与开通门禁',
          en: 'Entry & Provisioning',
        },
        x: 40,
        y: 40,
        w: 872,
        h: 348,
        count: 3,
      },
      {
        id: 'mobile_lane_1',
        label: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        x: 952,
        y: 40,
        w: 1172,
        h: 348,
        count: 8,
      },
      {
        id: 'mobile_lane_2',
        label: {
          zh: '全局通知',
          en: 'Global Alerts & Push',
        },
        x: 2164,
        y: 40,
        w: 572,
        h: 348,
        count: 3,
      },
      {
        id: 'mobile_lane_3',
        label: {
          zh: '工人端',
          en: 'Worker View',
        },
        x: 40,
        y: 424,
        w: 1472,
        h: 450,
        count: 12,
      },
      {
        id: 'mobile_lane_4',
        label: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        x: 1552,
        y: 424,
        w: 872,
        h: 450,
        count: 7,
      },
      {
        id: 'mobile_lane_5',
        label: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        x: 40,
        y: 910,
        w: 1772,
        h: 450,
        count: 15,
      },
      {
        id: 'mobile_lane_6',
        label: {
          zh: '滤盒溯源',
          en: 'RFID Lookup',
        },
        x: 1852,
        y: 910,
        w: 872,
        h: 450,
        count: 4,
      },
      {
        id: 'mobile_lane_7',
        label: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        x: 40,
        y: 1396,
        w: 1772,
        h: 348,
        count: 10,
      },
      {
        id: 'mobile_lane_8',
        label: {
          zh: '个人中心',
          en: 'Profile',
        },
        x: 1852,
        y: 1396,
        w: 572,
        h: 348,
        count: 2,
      },
    ],
    nodes: [
      {
        id: 'mo_entry',
        title: {
          zh: '企微小程序入口',
          en: 'WeCom Mini-App Entry',
        },
        group: {
          zh: '入口与开通门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'entry',
        summary:
          '矿工与管理员通过企业微信工作台进入滤盾小程序，校验场地开通与会话状态。',
        x: 64,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_gate_provisioned',
        title: {
          zh: '开矿与会话双校验',
          en: 'Provision & Auth Gate',
        },
        group: {
          zh: '入口与开通门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'decision',
        summary:
          '先校验 state.site.provisioned，未开矿进入白纸空态；已开矿再校验 isLoggedIn 决定进登录页还是角色工作台。',
        x: 364,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_blank_site',
        title: {
          zh: '白纸开矿空态',
          en: 'Unprovisioned Empty State',
        },
        group: {
          zh: '入口与开通门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'exception',
        summary:
          "未完成开矿配置时展示空态，提供「加载示范矿样板数据」按钮触发 switchMode('demo')。",
        x: 664,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_wecom',
        title: {
          zh: '微信/企微一键登录页',
          en: 'WeCom/WeChat Auth',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'page',
        summary:
          '默认登录视图，显示当前预绑定身份槽与一键登录主按钮（文案随 wecomBound 区分企微/微信），支持切至手机号登录或打开免登说明。',
        x: 976,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_picker',
        title: {
          zh: '切换预绑定账号抽屉',
          en: 'Account Picker Sheet',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'modal',
        summary:
          '列出全部启用状态管理账号与 activeWorkers[0] 供切换待登录档案。',
        x: 1276,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_sms',
        title: {
          zh: '手机号验证码登录页',
          en: 'SMS Login View',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'page',
        summary:
          '预填选中身份手机号，支持获取 60 秒倒计时演示验证码 842916 并输入校验登录，或返回一键登录。',
        x: 1276,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_verifying',
        title: {
          zh: '登录核验中过渡态',
          en: 'Auth Verifying State',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'substate',
        summary:
          '按钮进入 320ms 加载核验态，成功后持久化 filtra.mobile.session.v2 并弹出绑定成功 Toast 进入角色首页。',
        x: 1576,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_notice',
        title: {
          zh: '异常重登原因横幅',
          en: 'Session Logout Banner',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'exception',
        summary:
          '在登录页顶部单行显示退出/失效原因：manual、revoked、auth-expired、idle-expired、device-kicked 或后台停用 customRevokeMessage。',
        x: 976,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_auth_sms_err',
        title: {
          zh: '登录校验与建档异常',
          en: 'Auth Validation Error',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'exception',
        summary:
          '一键登录无建档账号弹 Toast；手机号登录行内提示 11 位格式错误、验证码不足 4 位、账号已停用或未在矿区建档。',
        x: 1576,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_rules_sheet',
        title: {
          zh: '免登与重登规则抽屉',
          en: 'Relogin Rules Sheet',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'modal',
        summary:
          '三处共用抽屉，用时间轴说明 5 类重登触发规则（离职停用、权限/授权到期、换号解绑、新设备互踢、30 天未活跃）。',
        x: 1576,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_role_router',
        title: {
          zh: '登录后角色分流路由',
          en: 'Role Tab Router',
        },
        group: {
          zh: '登录与会话',
          en: 'Auth & Session',
        },
        kind: 'decision',
        summary:
          '按 personaMode 与 activeAccount.role 分发至矿工端、区队管理员端、原厂工程师端或主管理/运维端，全角色共享个人中心 Tab。',
        x: 1876,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_push_revoke',
        title: {
          zh: '后台停用/离职实时强踢',
          en: 'Realtime Account Revoke',
        },
        group: {
          zh: '全局通知',
          en: 'Global Alerts & Push',
        },
        kind: 'exception',
        summary:
          "非 preview 的 account 模式下监听 activeAccount.status !== '启用'，秒清免登凭证、关闭菜单并携 disabledReason 强踢回登录页。",
        x: 2188,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_push_alert',
        title: {
          zh: '企微顶部推送条：新增告警',
          en: 'Push Banner: New Alert',
        },
        group: {
          zh: '全局通知',
          en: 'Global Alerts & Push',
        },
        kind: 'system',
        summary:
          "跨标签页新增未恢复告警时弹出 5.5s 通知条（紧急红/普通蓝）；点击原厂切报修 Tab，其余管理账号切 opsTab='todo' 告警（区队长未切回自身视图）。",
        x: 2188,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_push_approval',
        title: {
          zh: '企微顶部推送条：新增审批',
          en: 'Push Banner: New Approval',
        },
        group: {
          zh: '全局通知',
          en: 'Global Alerts & Push',
        },
        kind: 'system',
        summary:
          '跨标签页新增待审批/待复核申请时向非原厂管理账号弹出弹条；点击区队切审批 Tab，主管理/运维切待办审批分类。',
        x: 2488,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_guard_empty',
        title: {
          zh: '矿工档案缺失空态',
          en: 'Worker Profile Missing',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'exception',
        summary:
          'state.people 无匹配矿工档案时提示先在管理后台「组织与人员」建档。',
        x: 64,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_home',
        title: {
          zh: '矿工·防护首页',
          en: 'Worker Protection Home',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'page',
        summary:
          '展示在用双滤盒通气余量游标尺（25% 警戒线）、面罩规格、可领额度、折叠动态码入口、近期 6 条检测记录与井上使用安全提示。',
        x: 64,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_units_empty',
        title: {
          zh: '暂无在用滤盒空态',
          en: 'No Active Filters Empty',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'substate',
        summary:
          '无在用滤盒时依据是否已领面罩 Kit 区分提示「服务站领取」或「先至库房领面罩」。',
        x: 364,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_quota_zero',
        title: {
          zh: '可领额度归零跳转引导',
          en: 'Zero Quota Redirect',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'decision',
        summary:
          'quotaBalance <= 0 时「可领额度」变为可点击行并显示「去申请」，直跳申请 Tab。',
        x: 364,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_code_panel',
        title: {
          zh: '60秒服务站辅助动态码',
          en: '60s Aux Dynamic Code',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'substate',
        summary:
          '默认折叠；展开显示基于工号哈希的 6 位动态码与倒计时游标尺（≤10 秒转警告色），供忘带卡/人脸遮挡核验。',
        x: 364,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_tests_empty',
        title: {
          zh: '近期检测记录空态',
          en: 'No Test History Empty',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'substate',
        summary: '近 90 天无站端检测记录时展示空态。',
        x: 664,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_unit_sheet',
        title: {
          zh: '矿工·单盒详情抽屉',
          en: 'Worker Filter Detail Sheet',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'modal',
        summary:
          '展示滤盒状态微标、型号、批次、领取时间及最近通气余量游标尺（空值显示「全新未测」）。',
        x: 664,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_apply',
        title: {
          zh: '矿工·补发申请页',
          en: 'Worker Apply Tab',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'page',
        summary:
          '提供报失/破损/备用三段切换、快捷事由点选、补充说明文本域、提交审批按钮与近期 8 条申请记录列表。',
        x: 964,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_photo_toggle',
        title: {
          zh: '破损实拍证据开关',
          en: 'Damage Photo Toggle',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'substate',
        summary:
          '仅选「实物破损报损」时呈现，默认已附，点击切换已附/未拍并关联首只在用滤盒 UID。',
        x: 1264,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_apply_err',
        title: {
          zh: '申请校验与提交失败',
          en: 'Apply Validation Error',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'exception',
        summary:
          '事由为空时触发行内 FieldError 并弹错误 Toast；submitApproval 返回 !ok 时弹错误 Toast。',
        x: 1264,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_approvals_empty',
        title: {
          zh: '申请记录空态',
          en: 'No Apply Records Empty',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'substate',
        summary: '当前矿工尚无任何历史申请记录时展示空态。',
        x: 1264,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_wk_approval_sheet',
        title: {
          zh: '矿工·申请详情抽屉',
          en: 'Worker Approval Detail',
        },
        group: {
          zh: '工人端',
          en: 'Worker View',
        },
        kind: 'modal',
        summary:
          '展示当前审批状态微标、审批人/时间/意见、申请事由以及破损实拍证据卡片（若有）。',
        x: 1264,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_approvals',
        title: {
          zh: '区队长·本队审批页',
          en: 'Team Admin Approvals',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'page',
        summary:
          '严格按所辖范围筛选，顶置「待我审批/已处理」分类轨；待审高亮「含实拍」「高频 X.X×」或「复核」标记。',
        x: 1576,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_approvals_empty',
        title: {
          zh: '区队审批列表空态',
          en: 'Team Approvals Empty',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'substate',
        summary: '待审批或已处理列表为空时显示对应 EmptyState。',
        x: 1876,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_approval_sheet',
        title: {
          zh: '区队长·审批详情抽屉',
          en: 'Team Approval Sheet',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'modal',
        summary:
          '展示状态、工号、90天换新/同队均值/本月报损、事由、破损实拍证据与 ApprovalRatioGauge；待审态含固定备注「驳回/批准通过」（无自由文本理由框）。',
        x: 1876,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_decide_err',
        title: {
          zh: '区队审批提交失败',
          en: 'Team Decide Error Toast',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'exception',
        summary: 'decideApproval 返回 !ok 时弹错误 Toast 并保留当前审批抽屉。',
        x: 2176,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_team',
        title: {
          zh: '区队长·本队防护页',
          en: 'Team Protection Tab',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'page',
        summary:
          '含本队防护概况卡（注剔除请假与停用人数）、班前会超期未测点名清单及全员在岗/请假快切列表（停用隐藏按钮）。',
        x: 1876,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_overdue_empty',
        title: {
          zh: '本队全员按期检测空态',
          en: 'No Team Overdue Empty',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'substate',
        summary: '在岗已建档人员近 7 日均已检测时显示「全员已按期检测」。',
        x: 2176,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_tm_attendance_err',
        title: {
          zh: '考勤快切失败提示',
          en: 'Attendance Toggle Error',
        },
        group: {
          zh: '区队管理员端',
          en: 'Team Admin View',
        },
        kind: 'exception',
        summary: 'changePersonStatus 切换在岗与请假休班失败时弹出错误 Toast。',
        x: 2176,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_todo',
        title: {
          zh: '主管/运维·待办流首页',
          en: 'Ops/Admin Todo Stream',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'page',
        summary:
          '顶置待处理/告警/审批(按权限显隐)/补货分类轨，按停服紧急→审批对账/补货清运→重要异常→可折叠常规提醒分层呈现。',
        x: 64,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_todo_empty',
        title: {
          zh: '待办清零/分类空态',
          en: 'Ops Todo Empty State',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'substate',
        summary: '所有待办已闭环或当前所选分类无事项时展示对应 EmptyState。',
        x: 364,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_low_alerts',
        title: {
          zh: '常规提醒折叠/展开',
          en: 'Low Alert Accordion',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'substate',
        summary:
          '「待处理」中低优「提示」级告警默认折叠为单行按钮；切至「告警」分类时自动展开。',
        x: 364,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_alert_sheet',
        title: {
          zh: '待办·告警详情与升级链',
          en: 'Ops Alert Detail Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '展示级别、状态、触发时间、超时升级标与三级值守通知链时间轴（一线/矿方+30m/原厂+30m）；无静默/静音操作。',
        x: 964,
        y: 958,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_alert_lock',
        title: {
          zh: '硬件故障闭环锁定判断',
          en: 'Alert Hardware Lock Gate',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'decision',
        summary:
          '存在同站点同故障码活跃硬件工单时隐藏「确认恢复」并显示锁定警示，仅「触发中」可点「我来处理」。',
        x: 1264,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_approval_sheet',
        title: {
          zh: '待办·异常审批抽屉',
          en: 'Ops Approval Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '仅矿方主管理员可见待审项；展示区队、提交渠道、90天换新、同队均值与均值游标尺，固定备注「驳回/批准通过」。',
        x: 364,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_recon_sheet',
        title: {
          zh: '待办·离线对账抽屉',
          en: 'Ops Reconciliation Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '待裁决且主管理员显示「追回入库/合理冲正」；待追回入库状态显示「确认实物追回归仓」冲正负额。',
        x: 364,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_task_sheet',
        title: {
          zh: '待办·补货任务抽屉',
          en: 'Ops Replenish Task Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '展示 4 阶段时间轴（待装盒→在途→已装柜→已闭环），按状态切「按 FEFO 装盒出库」「模拟现场换装上柜」「确认旧盒归仓闭环」。',
        x: 664,
        y: 1009,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_pack_err',
        title: {
          zh: '补货/处置操作失败提示',
          en: 'Ops Action Error Toast',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'exception',
        summary:
          'FEFO 装盒遇无可用批次（召回冻结自动拦截）或空闲料盒不足，以及接手/恢复/审批/对账/清运/报修失败时弹错误 Toast。',
        x: 1564,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_bin_sheet',
        title: {
          zh: '待办·高水位回收仓清运',
          en: 'Ops Bin Clearing Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '展示红外满度游标尺（≥95% 转红）及高水位阈值、当前存量与容量，提供「执行红外判空清运」。',
        x: 664,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_stations',
        title: {
          zh: '主管·概况 / 运维·站点页',
          en: 'Ops Stations Overview',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'page',
        summary:
          '主管理员顶部附全矿防护概况卡；列表展示运行中站点新盒比、回收仓满度、低库存与停服/断网离线状态。',
        x: 664,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_overdue_expand',
        title: {
          zh: '全矿超期未测展开清单',
          en: 'Mine Overdue Expansion',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'substate',
        summary:
          '仅矿方主管理员点击概况卡「超期未测」展开，显示超期人员及区队天数或全员达标提示。',
        x: 964,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_stations_empty',
        title: {
          zh: '无运行中服务站空态',
          en: 'No Running Stations',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'substate',
        summary: '暂无运行中服务站时提示前往管理后台完成入网验收。',
        x: 964,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_station_sheet',
        title: {
          zh: '服务站详情与现场处置抽屉',
          en: 'Station Detail Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '展示 SN/位置/在线或断网离线态/新盒总量/回收仓游标尺与各货道水位，含「发起补货」「红外清运(空仓禁用)」「现场一键报修」。',
        x: 964,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_op_repair_sheet',
        title: {
          zh: '现场一键报修表单抽屉',
          en: 'Field Repair Sheet',
        },
        group: {
          zh: '主管理与运维端',
          en: 'Mine Ops View',
        },
        kind: 'modal',
        summary:
          '选择故障预设码（E31/E11/E21-L1/BIN-IR）、填写现象标题与现场说明，提交生成报修单并通知原厂。',
        x: 1264,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_lk_page',
        title: {
          zh: '查盒·一物一码 RFID 溯源',
          en: 'Filter RFID Lookup',
        },
        group: {
          zh: '滤盒溯源',
          en: 'RFID Lookup',
        },
        kind: 'page',
        summary:
          '仅主管理/运维端可访问；按 UID/批次/持有人搜索或清空、最近 5 枚快捷胶囊、通气余量游标尺与全生命周期流转轨迹。',
        x: 1876,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_lk_scan',
        title: {
          zh: '模拟扫码读取滤盒',
          en: 'Simulated RFID Scan',
        },
        group: {
          zh: '滤盒溯源',
          en: 'RFID Lookup',
        },
        kind: 'substate',
        summary:
          '点击「扫码」循环切换前 8 枚滤盒；命中召回冻结批次弹警告 Toast，正常盒弹成功 Toast。',
        x: 2176,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_lk_recalled',
        title: {
          zh: '召回冻结滤盒警示态',
          en: 'Recalled Filter Warning',
        },
        group: {
          zh: '滤盒溯源',
          en: 'RFID Lookup',
        },
        kind: 'exception',
        summary:
          '快捷胶囊标红点，主卡顶部显示红色禁令条「所属批次已被原厂召回冻结，禁止装柜与继续下发」。',
        x: 2476,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_lk_empty',
        title: {
          zh: '未找到匹配滤盒空态',
          en: 'No Matching Filter Empty',
        },
        group: {
          zh: '滤盒溯源',
          en: 'RFID Lookup',
        },
        kind: 'substate',
        summary: '搜索无匹配结果或滤盒数据为空时展示 EmptyState。',
        x: 2176,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_ops',
        title: {
          zh: '原厂·报修与设备告警页',
          en: 'Vendor Repair & Alerts',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'page',
        summary:
          '列出未闭环硬件报修单（标记「协助中」）与设备域活跃告警；不含校准、OTA 或告警静默入口。',
        x: 64,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_ops_empty',
        title: {
          zh: '报修/设备告警空态',
          en: 'Vendor Ops Empty States',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'substate',
        summary: '无待处理报修单或无活跃设备告警时各自展示 EmptyState。',
        x: 364,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_ticket_sheet',
        title: {
          zh: '原厂·报修工单处置抽屉',
          en: 'Vendor Ticket Sheet',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'modal',
        summary:
          '展示状态/编号/故障码/远程协助态/说明；条件按钮含原厂接单、远程协助、模拟现场同意，硬件故障活跃时禁假闭环仅允「模拟硬件复位验证通过」。',
        x: 364,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_alert_sheet',
        title: {
          zh: '原厂·设备告警详情抽屉',
          en: 'Vendor Alert Sheet',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'modal',
        summary:
          '展示级别、状态、触发时间、超时抄送原厂标记与说明；「触发中」状态提供「确认知悉」。',
        x: 664,
        y: 1495,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_supply',
        title: {
          zh: '原厂·履约与质量回流页',
          en: 'Vendor VMI & Quality',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'page',
        summary:
          '上区呈现 VMI 采购履约单（待确认/待发运/在途/已冻结/已入库），下区呈现批次质量回流工单（相对寿命 <80% 标红）。',
        x: 664,
        y: 1597,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_supply_empty',
        title: {
          zh: 'VMI/质量回流空态',
          en: 'Vendor Supply Empty',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'substate',
        summary: '无 VMI 采购单或无质量回流工单时各自展示 EmptyState。',
        x: 964,
        y: 1444,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_vmi_sheet',
        title: {
          zh: '原厂·VMI 采购单处置抽屉',
          en: 'Vendor VMI Sheet',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'modal',
        summary:
          '「已推送滤盾」选 3/5/7 天承诺交期接单；「滤盾已确认交期」确认发运生成在途批次；已转批次且在途显示待验收提示。',
        x: 964,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_fb_sheet',
        title: {
          zh: '原厂·质量回流处置抽屉',
          en: 'Vendor Quality Sheet',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'modal',
        summary:
          '展示相对寿命 20 格游标尺（80% 警戒线）与矿方说明；未结案提供「受理复检」「工况结案」及「触发全矿召回冻结」。',
        x: 964,
        y: 1648,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_recall_confirm',
        title: {
          zh: '召回冻结内联二次确认',
          en: 'Recall Freeze Confirmation',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'modal',
        summary:
          '提示全矿冻结后立即禁止装盒与下发，提供「取消」或「确认召回冻结」执行 trigger-recall。',
        x: 1264,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_vn_action_err',
        title: {
          zh: '原厂操作失败提示',
          en: 'Vendor Action Error Toast',
        },
        group: {
          zh: '原厂工程师端',
          en: 'Vendor Engineer View',
        },
        kind: 'exception',
        summary:
          'VMI 接单/发运、受理复检/工况结案/召回、报修接单/远程协助/复位验证及告警知悉任一失败时弹错误 Toast。',
        x: 1564,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_pf_page',
        title: {
          zh: '个人中心（全角色我的 Tab）',
          en: 'Mobile Profile Page',
        },
        group: {
          zh: '个人中心',
          en: 'Profile',
        },
        kind: 'page',
        summary:
          '展示头像、角色、场地、管辖范围、矿工工号/面罩或账号手机/企微/站端授权、主题切换、免登凭证入口、最近核验与退出登录按钮。',
        x: 1876,
        y: 1546,
        w: 224,
        h: 72,
      },
      {
        id: 'mo_pf_logout_confirm',
        title: {
          zh: '退出登录二次确认抽屉',
          en: 'Logout Confirm Sheet',
        },
        group: {
          zh: '个人中心',
          en: 'Profile',
        },
        kind: 'modal',
        summary:
          '展示当前账号与场地，确认退出后清除本机免登凭证并携 manual 原因返回登录页。',
        x: 2176,
        y: 1546,
        w: 224,
        h: 72,
      },
    ],
    edges: [
      {
        from: 'mo_entry',
        to: 'mo_gate_provisioned',
        label: {
          zh: '启动校验',
          en: 'Startup Check',
        },
        path: 'primary',
      },
      {
        from: 'mo_gate_provisioned',
        to: 'mo_blank_site',
        label: {
          zh: '未开矿配置',
          en: 'Not Provisioned',
        },
        path: 'exception',
      },
      {
        from: 'mo_gate_provisioned',
        to: 'mo_auth_wecom',
        label: {
          zh: '未登录',
          en: 'Logged Out',
        },
        path: 'branch',
      },
      {
        from: 'mo_gate_provisioned',
        to: 'mo_role_router',
        label: {
          zh: '已免登',
          en: 'Authenticated',
        },
        path: 'primary',
      },
      {
        from: 'mo_blank_site',
        to: 'mo_gate_provisioned',
        label: {
          zh: '加载示范矿数据',
          en: 'Load Demo Mode',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_notice',
        to: 'mo_auth_wecom',
        label: {
          zh: '展示原因后重登',
          en: 'Re-auth Prompt',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_wecom',
        to: 'mo_auth_picker',
        label: {
          zh: '点身份槽切换',
          en: 'Open Account Picker',
        },
        path: 'branch',
      },
      {
        from: 'mo_auth_picker',
        to: 'mo_auth_wecom',
        label: {
          zh: '选定档案关闭',
          en: 'Select Profile',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_wecom',
        to: 'mo_auth_sms',
        label: {
          zh: '使用手机号登录',
          en: 'Use SMS Login',
        },
        path: 'branch',
      },
      {
        from: 'mo_auth_sms',
        to: 'mo_auth_wecom',
        label: {
          zh: '返回一键登录',
          en: 'Back to One-Tap',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_wecom',
        to: 'mo_rules_sheet',
        label: {
          zh: '点免登说明',
          en: 'Open Rules Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_auth_sms',
        to: 'mo_rules_sheet',
        label: {
          zh: '点免登说明',
          en: 'Open Rules Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_auth_wecom',
        to: 'mo_auth_verifying',
        label: {
          zh: '一键授权登录',
          en: 'WeCom/WeChat Sign In',
        },
        path: 'primary',
      },
      {
        from: 'mo_auth_wecom',
        to: 'mo_auth_sms_err',
        label: {
          zh: '无已建档账号',
          en: 'No Profile Error',
        },
        path: 'exception',
      },
      {
        from: 'mo_auth_sms',
        to: 'mo_auth_verifying',
        label: {
          zh: '验证码校验通过',
          en: 'SMS Verified',
        },
        path: 'primary',
      },
      {
        from: 'mo_auth_sms',
        to: 'mo_auth_sms_err',
        label: {
          zh: '格式/停用/未建档',
          en: 'SMS Validation Error',
        },
        path: 'exception',
      },
      {
        from: 'mo_auth_sms_err',
        to: 'mo_auth_sms',
        label: {
          zh: '修改重输',
          en: 'Fix & Retry',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_sms_err',
        to: 'mo_auth_wecom',
        label: {
          zh: '回一键登录',
          en: 'Back to WeCom',
        },
        path: 'loop',
      },
      {
        from: 'mo_auth_verifying',
        to: 'mo_role_router',
        label: {
          zh: '写入免登会话',
          en: 'Persist Session',
        },
        path: 'primary',
      },
      {
        from: 'mo_rules_sheet',
        to: 'mo_auth_wecom',
        label: {
          zh: '关闭返回',
          en: 'Close Sheet',
        },
        path: 'loop',
      },
      {
        from: 'mo_rules_sheet',
        to: 'mo_pf_page',
        label: {
          zh: '关闭返回个人中心',
          en: 'Close to Profile',
        },
        path: 'loop',
      },
      {
        from: 'mo_role_router',
        to: 'mo_wk_guard_empty',
        label: {
          zh: '矿工无档案',
          en: 'Worker Missing',
        },
        path: 'exception',
      },
      {
        from: 'mo_role_router',
        to: 'mo_wk_home',
        label: {
          zh: '矿工角色进入',
          en: 'Route: Worker',
        },
        path: 'primary',
      },
      {
        from: 'mo_role_router',
        to: 'mo_tm_approvals',
        label: {
          zh: '区队管理员进入',
          en: 'Route: Team Admin',
        },
        path: 'primary',
      },
      {
        from: 'mo_role_router',
        to: 'mo_op_todo',
        label: {
          zh: '主管理/运维进入',
          en: 'Route: Admin / Ops',
        },
        path: 'primary',
      },
      {
        from: 'mo_role_router',
        to: 'mo_vn_ops',
        label: {
          zh: '原厂工程师进入',
          en: 'Route: Vendor',
        },
        path: 'primary',
      },
      {
        from: 'mo_role_router',
        to: 'mo_pf_page',
        label: {
          zh: '切我的 Tab',
          en: 'Route: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_role_router',
        to: 'mo_push_revoke',
        label: {
          zh: '后台停用账号',
          en: 'Account Disabled',
        },
        path: 'exception',
      },
      {
        from: 'mo_role_router',
        to: 'mo_push_alert',
        label: {
          zh: '跨端新增告警',
          en: 'Cross-tab Alert',
        },
        path: 'branch',
      },
      {
        from: 'mo_role_router',
        to: 'mo_push_approval',
        label: {
          zh: '跨端新增审批',
          en: 'Cross-tab Approval',
        },
        path: 'branch',
      },
      {
        from: 'mo_push_revoke',
        to: 'mo_auth_notice',
        label: {
          zh: '实时强踢登出',
          en: 'Force Kick Logout',
        },
        path: 'exception',
      },
      {
        from: 'mo_push_alert',
        to: 'mo_vn_ops',
        label: {
          zh: '原厂点击跳转',
          en: 'Vendor Tap Alert',
        },
        path: 'branch',
      },
      {
        from: 'mo_push_alert',
        to: 'mo_op_todo',
        label: {
          zh: '管理/运维点击跳转',
          en: 'Ops Tap Alert',
        },
        path: 'branch',
      },
      {
        from: 'mo_push_approval',
        to: 'mo_tm_approvals',
        label: {
          zh: '区队长点击跳转',
          en: 'Team Tap Approval',
        },
        path: 'branch',
      },
      {
        from: 'mo_push_approval',
        to: 'mo_op_todo',
        label: {
          zh: '主管理点击跳转',
          en: 'Admin Tap Approval',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_guard_empty',
        to: 'mo_pf_page',
        label: {
          zh: '切我的 Tab',
          en: 'Go Profile Tab',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_units_empty',
        label: {
          zh: '无在用滤盒',
          en: 'No Active Units',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_unit_sheet',
        label: {
          zh: '点击滤盒行',
          en: 'Open Unit Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_unit_sheet',
        to: 'mo_wk_home',
        label: {
          zh: '关闭抽屉',
          en: 'Close Sheet',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_quota_zero',
        label: {
          zh: '可领额度 ≤ 0',
          en: 'Quota Depleted',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_quota_zero',
        to: 'mo_wk_apply',
        label: {
          zh: '点去申请',
          en: 'Tap Go Apply',
        },
        path: 'primary',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_code_panel',
        label: {
          zh: '展开辅助动态码',
          en: 'Expand Aux Code',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_code_panel',
        to: 'mo_wk_home',
        label: {
          zh: '收起动态码',
          en: 'Collapse Aux Code',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_tests_empty',
        label: {
          zh: '无检测记录',
          en: 'No Test Records',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_wk_apply',
        label: {
          zh: '底栏切申请',
          en: 'Tab: Apply',
        },
        path: 'primary',
      },
      {
        from: 'mo_wk_home',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_wk_photo_toggle',
        label: {
          zh: '切破损报损',
          en: 'Select Damage Kind',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_photo_toggle',
        to: 'mo_wk_apply',
        label: {
          zh: '切换已拍/未拍',
          en: 'Toggle Evidence',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_wk_apply_err',
        label: {
          zh: '事由为空/提交失败',
          en: 'Validation / API Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_wk_apply_err',
        to: 'mo_wk_apply',
        label: {
          zh: '补填后重试',
          en: 'Fix & Retry',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_wk_approvals_empty',
        label: {
          zh: '无申请记录',
          en: 'No Records',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_wk_approval_sheet',
        label: {
          zh: '点申请记录行',
          en: 'Open Record Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_wk_approval_sheet',
        to: 'mo_wk_apply',
        label: {
          zh: '关闭抽屉',
          en: 'Close Sheet',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_wk_home',
        label: {
          zh: '底栏切防护',
          en: 'Tab: Home',
        },
        path: 'loop',
      },
      {
        from: 'mo_wk_apply',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_tm_approvals',
        to: 'mo_tm_approvals_empty',
        label: {
          zh: '当前分类为空',
          en: 'Empty List',
        },
        path: 'branch',
      },
      {
        from: 'mo_tm_approvals',
        to: 'mo_tm_approval_sheet',
        label: {
          zh: '点审批记录行',
          en: 'Open Approval Sheet',
        },
        path: 'primary',
      },
      {
        from: 'mo_tm_approval_sheet',
        to: 'mo_tm_decide_err',
        label: {
          zh: '审批接口失败',
          en: 'Decision Failed',
        },
        path: 'exception',
      },
      {
        from: 'mo_tm_decide_err',
        to: 'mo_tm_approval_sheet',
        label: {
          zh: '重试审批',
          en: 'Retry Decision',
        },
        path: 'loop',
      },
      {
        from: 'mo_tm_approval_sheet',
        to: 'mo_tm_approvals',
        label: {
          zh: '批准/驳回/关闭',
          en: 'Decide / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_tm_approvals',
        to: 'mo_tm_team',
        label: {
          zh: '底栏切本队',
          en: 'Tab: Team',
        },
        path: 'primary',
      },
      {
        from: 'mo_tm_approvals',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_tm_team',
        to: 'mo_tm_overdue_empty',
        label: {
          zh: '0人超期未测',
          en: 'All Compliant',
        },
        path: 'branch',
      },
      {
        from: 'mo_tm_team',
        to: 'mo_tm_attendance_err',
        label: {
          zh: '考勤切换失败',
          en: 'Status Change Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_tm_attendance_err',
        to: 'mo_tm_team',
        label: {
          zh: '保留列表态',
          en: 'Back to Team',
        },
        path: 'loop',
      },
      {
        from: 'mo_tm_team',
        to: 'mo_tm_approvals',
        label: {
          zh: '底栏切审批',
          en: 'Tab: Approvals',
        },
        path: 'loop',
      },
      {
        from: 'mo_tm_team',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_todo_empty',
        label: {
          zh: '清零/分类为空',
          en: 'Todo Empty',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_low_alerts',
        label: {
          zh: '展开常规提醒',
          en: 'Expand Low Alerts',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_low_alerts',
        to: 'mo_op_alert_sheet',
        label: {
          zh: '点常规告警行',
          en: 'Open Low Alert',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_alert_sheet',
        label: {
          zh: '点紧急/重要告警',
          en: 'Open Alert Sheet',
        },
        path: 'primary',
      },
      {
        from: 'mo_op_alert_sheet',
        to: 'mo_op_alert_lock',
        label: {
          zh: '检查硬件锁定',
          en: 'Check Hardware Lock',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_alert_lock',
        to: 'mo_op_alert_sheet',
        label: {
          zh: '锁定禁恢复/可接手',
          en: 'Lock or Allow Ack',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_alert_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '接手/恢复失败',
          en: 'Alert Action Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_alert_sheet',
        to: 'mo_op_todo',
        label: {
          zh: '处理完成关闭',
          en: 'Resolved / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_approval_sheet',
        label: {
          zh: '点待审批行',
          en: 'Open Approval',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_approval_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '批准/驳回失败',
          en: 'Decide Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_approval_sheet',
        to: 'mo_op_todo',
        label: {
          zh: '审批完成关闭',
          en: 'Decided / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_recon_sheet',
        label: {
          zh: '点离线对账行',
          en: 'Open Recon Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_recon_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '裁决/归仓失败',
          en: 'Recon Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_recon_sheet',
        to: 'mo_op_todo',
        label: {
          zh: '裁决/冲正关闭',
          en: 'Resolved / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_task_sheet',
        label: {
          zh: '点补货任务行',
          en: 'Open Replenish Task',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_task_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '无可用批/料盒不足',
          en: 'Pack/Arrive Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_task_sheet',
        to: 'mo_op_todo',
        label: {
          zh: '闭环/关闭',
          en: 'Closed / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_bin_sheet',
        label: {
          zh: '点高水位清运行',
          en: 'Open Bin Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_bin_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '清运失败',
          en: 'Clearing Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_bin_sheet',
        to: 'mo_op_todo',
        label: {
          zh: '判空完成关闭',
          en: 'Cleared / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_pack_err',
        to: 'mo_op_todo',
        label: {
          zh: 'Toast 提示返回',
          en: 'Stay on Todo',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_op_stations',
        label: {
          zh: '底栏切概况/站点',
          en: 'Tab: Stations',
        },
        path: 'primary',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_lk_page',
        label: {
          zh: '底栏切查盒',
          en: 'Tab: Lookup',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_todo',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_op_overdue_expand',
        label: {
          zh: '点超期未测展开',
          en: 'Toggle Overdue List',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_op_stations_empty',
        label: {
          zh: '无运行中站点',
          en: 'No Running Stations',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_op_station_sheet',
        label: {
          zh: '点站点行',
          en: 'Open Station Sheet',
        },
        path: 'primary',
      },
      {
        from: 'mo_op_station_sheet',
        to: 'mo_op_repair_sheet',
        label: {
          zh: '点现场一键报修',
          en: 'Open Repair Form',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_station_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '补货/清运失败',
          en: 'Station Action Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_station_sheet',
        to: 'mo_op_stations',
        label: {
          zh: '关闭抽屉',
          en: 'Close Sheet',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_repair_sheet',
        to: 'mo_op_pack_err',
        label: {
          zh: '提报失败',
          en: 'Repair Submit Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_op_repair_sheet',
        to: 'mo_op_stations',
        label: {
          zh: '提报成功/取消',
          en: 'Submitted / Cancel',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_op_todo',
        label: {
          zh: '底栏切待办',
          en: 'Tab: Todo',
        },
        path: 'loop',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_lk_page',
        label: {
          zh: '底栏切查盒',
          en: 'Tab: Lookup',
        },
        path: 'branch',
      },
      {
        from: 'mo_op_stations',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_lk_scan',
        label: {
          zh: '点扫码按钮',
          en: 'Simulate Scan',
        },
        path: 'branch',
      },
      {
        from: 'mo_lk_scan',
        to: 'mo_lk_recalled',
        label: {
          zh: '扫到召回批次',
          en: 'Hit Recalled Batch',
        },
        path: 'exception',
      },
      {
        from: 'mo_lk_scan',
        to: 'mo_lk_page',
        label: {
          zh: '更新展示滤盒',
          en: 'Load Scanned Unit',
        },
        path: 'loop',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_lk_recalled',
        label: {
          zh: '选中召回批次盒',
          en: 'Select Recalled Unit',
        },
        path: 'exception',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_lk_empty',
        label: {
          zh: '搜索无匹配',
          en: 'No Match Found',
        },
        path: 'branch',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_op_todo',
        label: {
          zh: '底栏切待办',
          en: 'Tab: Todo',
        },
        path: 'loop',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_op_stations',
        label: {
          zh: '底栏切概况/站点',
          en: 'Tab: Stations',
        },
        path: 'loop',
      },
      {
        from: 'mo_lk_page',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_ops',
        to: 'mo_vn_ops_empty',
        label: {
          zh: '无报修/无告警',
          en: 'Empty Tickets/Alerts',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_ops',
        to: 'mo_vn_ticket_sheet',
        label: {
          zh: '点报修工单行',
          en: 'Open Ticket Sheet',
        },
        path: 'primary',
      },
      {
        from: 'mo_vn_ticket_sheet',
        to: 'mo_vn_action_err',
        label: {
          zh: '接单/协助/复位失败',
          en: 'Ticket Action Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_ticket_sheet',
        to: 'mo_vn_ops',
        label: {
          zh: '复位双闭环/关闭',
          en: 'Reset Pass / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_ops',
        to: 'mo_vn_alert_sheet',
        label: {
          zh: '点设备告警行',
          en: 'Open Vendor Alert',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_alert_sheet',
        to: 'mo_vn_action_err',
        label: {
          zh: '知悉失败',
          en: 'Ack Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_alert_sheet',
        to: 'mo_vn_ops',
        label: {
          zh: '确认知悉/关闭',
          en: 'Acked / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_ops',
        to: 'mo_vn_supply',
        label: {
          zh: '底栏切履约',
          en: 'Tab: Supply',
        },
        path: 'primary',
      },
      {
        from: 'mo_vn_ops',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_supply',
        to: 'mo_vn_supply_empty',
        label: {
          zh: '无 VMI/无回流',
          en: 'Empty VMI/Feedback',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_supply',
        to: 'mo_vn_vmi_sheet',
        label: {
          zh: '点 VMI 采购单',
          en: 'Open VMI Sheet',
        },
        path: 'primary',
      },
      {
        from: 'mo_vn_vmi_sheet',
        to: 'mo_vn_action_err',
        label: {
          zh: '确认交期/发运失败',
          en: 'VMI Action Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_vmi_sheet',
        to: 'mo_vn_supply',
        label: {
          zh: '接单/发运/关闭',
          en: 'Confirmed / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_supply',
        to: 'mo_vn_fb_sheet',
        label: {
          zh: '点质量回流工单',
          en: 'Open Quality Sheet',
        },
        path: 'branch',
      },
      {
        from: 'mo_vn_fb_sheet',
        to: 'mo_vn_recall_confirm',
        label: {
          zh: '点触发召回冻结',
          en: 'Request Recall Freeze',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_recall_confirm',
        to: 'mo_vn_fb_sheet',
        label: {
          zh: '取消二次确认',
          en: 'Cancel Recall',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_recall_confirm',
        to: 'mo_vn_action_err',
        label: {
          zh: '召回提交失败',
          en: 'Recall Failed',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_recall_confirm',
        to: 'mo_vn_supply',
        label: {
          zh: '确认全矿冻结',
          en: 'Freeze Batch',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_fb_sheet',
        to: 'mo_vn_action_err',
        label: {
          zh: '受理/结案失败',
          en: 'Feedback Action Fail',
        },
        path: 'exception',
      },
      {
        from: 'mo_vn_fb_sheet',
        to: 'mo_vn_supply',
        label: {
          zh: '受理/结案/关闭',
          en: 'Done / Close',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_action_err',
        to: 'mo_vn_ops',
        label: {
          zh: '保留报修页',
          en: 'Stay on Ops',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_action_err',
        to: 'mo_vn_supply',
        label: {
          zh: '保留履约页',
          en: 'Stay on Supply',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_supply',
        to: 'mo_vn_ops',
        label: {
          zh: '底栏切报修',
          en: 'Tab: Ops',
        },
        path: 'loop',
      },
      {
        from: 'mo_vn_supply',
        to: 'mo_pf_page',
        label: {
          zh: '底栏切我的',
          en: 'Tab: Profile',
        },
        path: 'branch',
      },
      {
        from: 'mo_pf_page',
        to: 'mo_rules_sheet',
        label: {
          zh: '点免登凭证',
          en: 'View Relogin Rules',
        },
        path: 'branch',
      },
      {
        from: 'mo_pf_page',
        to: 'mo_pf_logout_confirm',
        label: {
          zh: '点退出登录',
          en: 'Tap Logout',
        },
        path: 'exception',
      },
      {
        from: 'mo_pf_logout_confirm',
        to: 'mo_pf_page',
        label: {
          zh: '点取消',
          en: 'Cancel Logout',
        },
        path: 'loop',
      },
      {
        from: 'mo_pf_logout_confirm',
        to: 'mo_auth_notice',
        label: {
          zh: '确认退出清除凭证',
          en: 'Confirm Logout',
        },
        path: 'exception',
      },
      {
        from: 'mo_pf_page',
        to: 'mo_role_router',
        label: {
          zh: '切回业务 Tab',
          en: 'Return to Role Tabs',
        },
        path: 'loop',
      },
    ],
    title: {
      zh: '企微移动端 · 完整 User Flow',
      en: 'WeCom Mobile · Complete User Flow',
    },
    caption: {
      zh: '企微移动端完整业务流 · 64 个多角色页面、推送与异常态（滚轮缩放、拖拽浏览，右上角全屏展开）',
      en: 'WeCom Mobile complete user flow · 64 multi-role views, push flows & exceptions (scroll to zoom, drag to pan)',
    },
  },
  screen: {
    id: 'screen',
    width: 2776,
    height: 1400,
    lanes: [
      {
        id: 'screen_lane_0',
        label: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        x: 40,
        y: 40,
        w: 1172,
        h: 348,
        count: 5,
      },
      {
        id: 'screen_lane_1',
        label: {
          zh: '消耗趋势与统计图表',
          en: 'Consumption Trends',
        },
        x: 1252,
        y: 40,
        w: 272,
        h: 348,
        count: 2,
      },
      {
        id: 'screen_lane_2',
        label: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        x: 1564,
        y: 40,
        w: 1172,
        h: 348,
        count: 6,
      },
      {
        id: 'screen_lane_3',
        label: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        x: 40,
        y: 424,
        w: 1472,
        h: 552,
        count: 18,
      },
      {
        id: 'screen_lane_4',
        label: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        x: 40,
        y: 1012,
        w: 1172,
        h: 348,
        count: 9,
      },
      {
        id: 'screen_lane_5',
        label: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        x: 1252,
        y: 1012,
        w: 1472,
        h: 348,
        count: 11,
      },
    ],
    nodes: [
      {
        id: 'sc_entry',
        title: {
          zh: '调度大屏入口',
          en: 'Wallboard Entry',
        },
        group: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'entry',
        summary:
          '调度室只读监控大屏入口，加载全矿运行态并持续消费服务站实时事件。',
        x: 64,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_ingest_events',
        title: {
          zh: '外部硬件告警与事件注入',
          en: 'External Event & Alert Ingest',
        },
        group: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'system',
        summary:
          '消费 1 号站快照更新货道/回收仓、liveStationFeed、报修单及 E31/E11/LOW-STOCK/OFFLINE/BIN-FULL/BIN-HIGH/E21 告警与自动恢复。',
        x: 64,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_provision_gate',
        title: {
          zh: '场地开通状态判定',
          en: 'Site Provisioned Gate',
        },
        group: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'decision',
        summary:
          '依据 state.site.provisioned 决定显示开矿空态页或完整调度监控大屏。',
        x: 364,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_empty_unprovisioned',
        title: {
          zh: '白纸开矿空态页',
          en: 'Unprovisioned Empty State',
        },
        group: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'exception',
        summary:
          '场地尚未完成开矿投运时居中展示 EmptyState，提示加载示范矿或前往管理后台。',
        x: 664,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_nav_console',
        title: {
          zh: '前往管理后台',
          en: 'Go to Admin Console',
        },
        group: {
          zh: '入口与开矿门禁',
          en: 'Entry & Provisioning',
        },
        kind: 'system',
        summary: '通过原生锚点 #/console 跳转管理控制台完成场地开通与建档。',
        x: 964,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_dashboard',
        title: {
          zh: '监控大屏主画板',
          en: 'Wallboard Main Overview',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'page',
        summary:
          '以全矿主管理员口径只读渲染 5 格 KPI、服务站水位、消耗趋势、区队达标、滤盒寿命与井口动态。',
        x: 64,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_compliance_gate',
        title: {
          zh: '全矿达标率 90% 标线判定',
          en: 'Compliance 90% Gate',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'decision',
        summary:
          '判定 prot.compliance.compliancePct >= 90，控制 KPI 1 提示语与微折线色调。',
        x: 364,
        y: 472,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_compliance_ok',
        title: {
          zh: '达标率正常（≥90%）',
          en: 'Compliance On Target',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary:
          '显示绿色「已达 90% 标线」与 ok 微折线（取近 8 周 trend12w）。',
        x: 664,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_compliance_warn',
        title: {
          zh: '达标率偏低（<90%）',
          en: 'Compliance Below Target',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary: '显示琥珀「低于 90% 标线」与 warn 微折线。',
        x: 664,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_coverage_gate',
        title: {
          zh: '覆检超期人数判定',
          en: 'Inspection Overdue Gate',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'decision',
        summary:
          '判定 prot.compliance.overdue7dPeople.length 是否大于 0（标题天数动态取 alertRuleConfig.uncheckedDaysThreshold）。',
        x: 364,
        y: 574,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_coverage_ok',
        title: {
          zh: '覆检全员按期',
          en: 'All Tested On Time',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary: '超期为 0 时显示灰字「全员按期」及 ok 上升锚定微折线。',
        x: 664,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_coverage_warn',
        title: {
          zh: '覆检存在超期人员',
          en: 'Overdue Inspections',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary: '超期 >0 时显示琥珀「超期 X 人」及 warn 下降锚定微折线。',
        x: 664,
        y: 829,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_consumption',
        title: {
          zh: '本月滤盒消耗与下月预测',
          en: 'Monthly Filter Consumption KPI',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary:
          '展示本月判废成对发放总数、人均月耗、下月预测及近 6 月 muted 微折线。',
        x: 364,
        y: 676,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_warehouse_gate',
        title: {
          zh: '中心仓可用天数与冻结判定',
          en: 'Warehouse Cover & Freeze Gate',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'decision',
        summary:
          '按硬编码 dailyBurn=18 计算可撑天数（<21 低库存）并独立检测召回冻结数量。',
        x: 364,
        y: 778,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_warehouse_ok',
        title: {
          zh: '中心仓库存充足（≥21天）',
          en: 'Warehouse Stock Healthy',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary: '可用天数 ≥21 时显示绿色「可撑 X 天」与 muted 锚定微折线。',
        x: 964,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_warehouse_low',
        title: {
          zh: '中心仓库存偏低（<21天）',
          en: 'Warehouse Stock Low',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary: '可用天数 <21 时显示琥珀「可撑 X 天」与 warn 陡降锚定微折线。',
        x: 964,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_warehouse_frozen',
        title: {
          zh: '中心仓存在召回冻结批次',
          en: 'Recalled Frozen Stock',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary:
          'recalledQty>0 时将副文案「冻结 X」独立高亮为 destructive 红色。',
        x: 964,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_gate',
        title: {
          zh: '全站运行与告警汇总判定',
          en: 'Fleet Status & Alert Gate',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'decision',
        summary:
          '按 停服(紧急告警) > 离线(stationNetSim) > 非停服活跃告警 > 待闭环报修 > 全站正常 优先级汇总。',
        x: 364,
        y: 880,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_ok',
        title: {
          zh: '全站正常在线',
          en: 'All Stations Serving',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary:
          '无停服/离线/活跃告警且无未闭环报修时显示绿色「全站正常」与「全站在线服务中」。',
        x: 964,
        y: 829,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_tickets',
        title: {
          zh: '无告警但有待闭环报修',
          en: 'Open Repair Tickets Only',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'substate',
        summary:
          '无停服/离线时若 openTicketsCount>0，副文案显示「待闭环报修 X 单」。',
        x: 1264,
        y: 523,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_alert',
        title: {
          zh: '服务站有非停服告警',
          en: 'Active Non-Outage Alerts',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary:
          '无停服/离线但 activeAlerts>0（含真实站端断网产生的 OFFLINE 重要告警）时显示琥珀「告警 X 条」与 warn 趋势。',
        x: 1264,
        y: 625,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_offline',
        title: {
          zh: '服务站离线（模拟离线）',
          en: 'Station Offline (NetSim)',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary:
          '仅由 state.stationNetSim 触发且无紧急停服时显示红色「离线 X 处」、副文案站点名及 bad 趋势。',
        x: 1264,
        y: 727,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_kpi_station_stopped',
        title: {
          zh: '服务站紧急停服',
          en: 'Station Stopped (Urgent Alert)',
        },
        group: {
          zh: '总览主画板与北极星KPI',
          en: 'Overview & North Star KPIs',
        },
        kind: 'exception',
        summary:
          '运行中站点命中紧急未恢复告警时显示红色「停服 X 处」、汇总错误码（单一或逐站）及 bad 趋势。',
        x: 1264,
        y: 829,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_panel_waterlevel',
        title: {
          zh: '服务站实时水位面板',
          en: 'Station Waterlevel Panel',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'substate',
        summary:
          '展示前 3 台运行中服务站的新盒余量与红外回收仓双轨 24 段游标刻度尺（>3 台自动截断）。',
        x: 64,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_empty_grid',
        title: {
          zh: '无运行中服务站空网格',
          en: 'No Running Stations',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary:
          "已投运但无 status==='运行中' 站点时渲染空三行网格，无专属 EmptyState 兜底。",
        x: 364,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_status_gate',
        title: {
          zh: '单站状态与水位阈值判定',
          en: 'Per-Station Status & Bars Gate',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'decision',
        summary:
          '逐站评估紧急告警、stationNetSim、正常货道低库存阈值与回收仓 binHighPct/95% 阈值。',
        x: 364,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_running',
        title: {
          zh: '单站运行正常',
          en: 'Station Running Normal',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'substate',
        summary:
          '无紧急告警且无 stationNetSim 时显示绿色「运行正常」与灰阶双轨水位条。',
        x: 664,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_offline',
        title: {
          zh: '单站离线标识',
          en: 'Station Offline Badge',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary: 'stationNetSim 命中且无紧急告警时显示红底「离线」标签。',
        x: 664,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_stopped',
        title: {
          zh: '单站停服错误码标识',
          en: 'Station Stopped Badge',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary: '命中紧急告警时优先显示红底「停服 {code}」标签。',
        x: 664,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_low_stock',
        title: {
          zh: '货道偏低预警游标条',
          en: 'Low Stock Lanes Warning',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary:
          '存在正常状态且库存占比≤lowStockThresholdPct 的货道时标注「· X 条货道偏低」并将新盒条置琥珀。',
        x: 964,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_bin_high',
        title: {
          zh: '回收仓高水位预警',
          en: 'Recycle Bin High Warning',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary:
          '回收仓占比≥alertRuleConfig.binHighPct 且 <95% 时将数值、刻线与游标条置琥珀 warning。',
        x: 964,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_station_bin_full',
        title: {
          zh: '回收仓接近满仓告警',
          en: 'Recycle Bin Critical Full',
        },
        group: {
          zh: '服务站实时水位',
          en: 'Live Station Levels',
        },
        kind: 'exception',
        summary:
          '回收仓占比≥95% 时将数值与游标条置红色 destructive（刻线仍按 isBinHigh 置琥珀）。',
        x: 964,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_panel_consumption',
        title: {
          zh: '近6个月消耗趋势面板',
          en: '6-Month Consumption Panel',
        },
        group: {
          zh: '消耗趋势与统计图表',
          en: 'Consumption Trends',
        },
        kind: 'substate',
        summary:
          '固定 viewBox SVG 按区队灰阶堆叠渲染近 6 月实绩柱与 45° 斜纹虚线「下月预测」柱及图例（无交互）。',
        x: 1276,
        y: 139,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_sparkline_fallback',
        title: {
          zh: '微折线不足2点兜底态',
          en: 'Sparkline Fallback Series',
        },
        group: {
          zh: '消耗趋势与统计图表',
          en: 'Consumption Trends',
        },
        kind: 'substate',
        summary:
          '任一 KPI 微折线输入点数 <2 时自动回退为 [0,0] 平线防止绘制异常。',
        x: 1276,
        y: 241,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_panel_team_compliance',
        title: {
          zh: '各区队防护达标率面板',
          en: 'Team Compliance Panel',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'substate',
        summary:
          '2×2 十字分割网格展示前 4 个区队的 20 段环形游标刻度仪表（90% 径向刻针）及明细。',
        x: 1276,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_team_gate',
        title: {
          zh: '区队达标与超期判定',
          en: 'Team Pass & Overdue Gate',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'decision',
        summary:
          '分别按 compliancePct>=90 判定环图颜色，按 overdueCount>0 判定超期提示文案。',
        x: 1576,
        y: 1111,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_team_pass',
        title: {
          zh: '区队达标环图（≥90%）',
          en: 'Team Gauge Pass',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'substate',
        summary:
          '达标区队环形激活刻度使用沉静哑光灰（foreground opacity 0.5）。',
        x: 1876,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_team_warn',
        title: {
          zh: '区队未达标环图（<90%）',
          en: 'Team Gauge Warning',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'exception',
        summary: '未达标区队环形激活刻度使用琥珀 warning 满不透明度。',
        x: 1876,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_team_ontime',
        title: {
          zh: '区队全员按期',
          en: 'Team All On Time',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'substate',
        summary: 'row.overdueCount===0 时展示弱灰「全员按期」。',
        x: 1876,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_team_overdue',
        title: {
          zh: '区队存在超期未测人员',
          en: 'Team Overdue Alert',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'exception',
        summary: 'row.overdueCount>0 时展示琥珀「超期未测 X 人」。',
        x: 2176,
        y: 1060,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_panel_life',
        title: {
          zh: '区队滤盒寿命实测面板',
          en: 'Team Filter Life Panel',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'substate',
        summary:
          '展示均值/P25、0 天至动态量程上限标尺、均值虚线及前 4 个区队的测微偏差点位尺。',
        x: 1276,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_life_sample_gate',
        title: {
          zh: '区队样本有无与均值对比判定',
          en: 'Life Sample & Mean Gate',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'decision',
        summary:
          '按 sampleCount>0 区分空虚线轨道，有样本时按 avgDays < life.avgDays 区分偏短预警与达均值。',
        x: 1576,
        y: 1213,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_life_no_sample',
        title: {
          zh: '区队暂无寿命样本',
          en: 'No Life Samples',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'exception',
        summary: 'sampleCount===0 时显示「暂无样本」与虚线占位轨道。',
        x: 2176,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_life_below_mean',
        title: {
          zh: '寿命低于全矿均值',
          en: 'Life Below Mine Mean',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'exception',
        summary:
          'avgDays 低于全矿均值时以琥珀 warning 渲染偏差连线与光环圆点。',
        x: 2176,
        y: 1264,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_life_at_above_mean',
        title: {
          zh: '寿命不低于全矿均值',
          en: 'Life At/Above Mine Mean',
        },
        group: {
          zh: '区队达标与滤盒寿命',
          en: 'Team Compliance & Lifetime',
        },
        kind: 'substate',
        summary:
          'avgDays 大于等于全矿均值时以主色 primary 渲染偏差连线与光环圆点。',
        x: 2476,
        y: 1162,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_panel_feed',
        title: {
          zh: '井口实时动态面板',
          en: 'Live Station Feed Panel',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'substate',
        summary:
          '消费最新 12 条 liveStationFeed，执行姓名脱敏、YYYY- 截断与 mapStationFeedMeta 事件色调映射。',
        x: 1588,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_feed_gate',
        title: {
          zh: '动态条数与滚动态判定',
          en: 'Feed Count & Scroll Gate',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'decision',
        summary:
          '0 条显示空态，1 条或预览态静态展示，!preview 且 ≥2 条启用无缝循环滚动。',
        x: 1888,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_feed_empty',
        title: {
          zh: '等待实时事件接入空态',
          en: 'Feed Empty State',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'exception',
        summary: 'liveStationFeed 为空时渲染 EmptyState「等待实时事件接入」。',
        x: 2188,
        y: 88,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_feed_static',
        title: {
          zh: '单条或预览静态列表',
          en: 'Static Feed List',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'substate',
        summary: '无上下渐隐遮罩、不复制副本、不挂 marquee 动画类。',
        x: 2188,
        y: 190,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_feed_marquee',
        title: {
          zh: '无缝向上滚动脱敏队列',
          en: 'Marquee Scrolling Feed',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'substate',
        summary:
          '复制 a-/b- 两份列表并按 max(14, len*4)s 线性无限上滚，上下边缘渐隐。',
        x: 2188,
        y: 292,
        w: 224,
        h: 72,
      },
      {
        id: 'sc_feed_paused',
        title: {
          zh: '悬停或减少动效暂停滚动',
          en: 'Feed Scroll Paused',
        },
        group: {
          zh: '井口实时动态',
          en: 'Live Pithead Feed',
        },
        kind: 'substate',
        summary:
          '鼠标悬停触发 animation-play-state:paused，prefers-reduced-motion 下关闭动画。',
        x: 2488,
        y: 190,
        w: 224,
        h: 72,
      },
    ],
    edges: [
      {
        from: 'sc_ingest_events',
        to: 'sc_kpi_station_gate',
        label: {
          zh: '写入/恢复告警与报修',
          en: 'Sync alerts & tickets',
        },
        path: 'loop',
      },
      {
        from: 'sc_ingest_events',
        to: 'sc_station_status_gate',
        label: {
          zh: '更新货道/回收仓/告警',
          en: 'Update lanes/bin/alerts',
        },
        path: 'loop',
      },
      {
        from: 'sc_ingest_events',
        to: 'sc_feed_gate',
        label: {
          zh: '追加非培训事件',
          en: 'Append live feed event',
        },
        path: 'loop',
      },
      {
        from: 'sc_provision_gate',
        to: 'sc_empty_unprovisioned',
        label: {
          zh: 'provisioned=false',
          en: 'Not provisioned',
        },
        path: 'exception',
      },
      {
        from: 'sc_empty_unprovisioned',
        to: 'sc_nav_console',
        label: {
          zh: '点击「前往管理后台」',
          en: 'Click Go to Console',
        },
        path: 'branch',
      },
      {
        from: 'sc_provision_gate',
        to: 'sc_dashboard',
        label: {
          zh: 'provisioned=true',
          en: 'Provisioned',
        },
        path: 'primary',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_kpi_compliance_gate',
        label: {
          zh: '渲染 KPI 1',
          en: 'Render KPI 1',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_compliance_gate',
        to: 'sc_kpi_compliance_ok',
        label: {
          zh: '达标率≥90%',
          en: '>=90%',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_compliance_gate',
        to: 'sc_kpi_compliance_warn',
        label: {
          zh: '达标率<90%',
          en: '<90%',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_kpi_coverage_gate',
        label: {
          zh: '渲染 KPI 2',
          en: 'Render KPI 2',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_coverage_gate',
        to: 'sc_kpi_coverage_ok',
        label: {
          zh: '超期=0',
          en: 'overdue=0',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_coverage_gate',
        to: 'sc_kpi_coverage_warn',
        label: {
          zh: '超期>0',
          en: 'overdue>0',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_kpi_consumption',
        label: {
          zh: '渲染 KPI 3',
          en: 'Render KPI 3',
        },
        path: 'primary',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_kpi_warehouse_gate',
        label: {
          zh: '渲染 KPI 4',
          en: 'Render KPI 4',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_warehouse_gate',
        to: 'sc_kpi_warehouse_ok',
        label: {
          zh: '可撑≥21天',
          en: 'coverDays>=21',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_warehouse_gate',
        to: 'sc_kpi_warehouse_low',
        label: {
          zh: '可撑<21天',
          en: 'coverDays<21',
        },
        path: 'exception',
      },
      {
        from: 'sc_kpi_warehouse_gate',
        to: 'sc_kpi_warehouse_frozen',
        label: {
          zh: 'recalledQty>0',
          en: 'Has frozen batch',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_kpi_station_gate',
        label: {
          zh: '渲染 KPI 5',
          en: 'Render KPI 5',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_station_gate',
        to: 'sc_kpi_station_ok',
        label: {
          zh: '无异常无待闭环单',
          en: 'All normal',
        },
        path: 'primary',
      },
      {
        from: 'sc_kpi_station_gate',
        to: 'sc_kpi_station_tickets',
        label: {
          zh: '无停服但有未闭环报修',
          en: 'Open tickets>0',
        },
        path: 'branch',
      },
      {
        from: 'sc_kpi_station_gate',
        to: 'sc_kpi_station_alert',
        label: {
          zh: '无停服但 activeAlerts>0',
          en: 'Active alerts>0',
        },
        path: 'exception',
      },
      {
        from: 'sc_kpi_station_gate',
        to: 'sc_kpi_station_offline',
        label: {
          zh: 'stationNetSim 离线',
          en: 'NetSim offline',
        },
        path: 'exception',
      },
      {
        from: 'sc_kpi_station_gate',
        to: 'sc_kpi_station_stopped',
        label: {
          zh: '存在紧急告警停服',
          en: 'Urgent alert outage',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_sparkline_fallback',
        label: {
          zh: '序列点数<2 时兜底',
          en: 'Values<2 fallback',
        },
        path: 'branch',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_panel_waterlevel',
        label: {
          zh: '渲染面板 2',
          en: 'Render Panel 2',
        },
        path: 'primary',
      },
      {
        from: 'sc_panel_waterlevel',
        to: 'sc_station_empty_grid',
        label: {
          zh: '运行中站点数=0',
          en: '0 running stations',
        },
        path: 'exception',
      },
      {
        from: 'sc_panel_waterlevel',
        to: 'sc_station_status_gate',
        label: {
          zh: '取前 3 台运行站',
          en: 'Slice top 3 stations',
        },
        path: 'primary',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_running',
        label: {
          zh: '无停服且在线',
          en: 'Normal',
        },
        path: 'primary',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_offline',
        label: {
          zh: 'stationNetSim 命中',
          en: 'Offline',
        },
        path: 'exception',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_stopped',
        label: {
          zh: '命中紧急告警',
          en: 'Stopped with code',
        },
        path: 'exception',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_low_stock',
        label: {
          zh: '正常货道≤低库存阈值',
          en: 'Low stock lanes',
        },
        path: 'exception',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_bin_high',
        label: {
          zh: '回收仓≥binHighPct',
          en: 'Bin high',
        },
        path: 'exception',
      },
      {
        from: 'sc_station_status_gate',
        to: 'sc_station_bin_full',
        label: {
          zh: '回收仓≥95%',
          en: 'Bin>=95%',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_panel_consumption',
        label: {
          zh: '渲染面板 3',
          en: 'Render Panel 3',
        },
        path: 'primary',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_panel_team_compliance',
        label: {
          zh: '渲染面板 4',
          en: 'Render Panel 4',
        },
        path: 'primary',
      },
      {
        from: 'sc_panel_team_compliance',
        to: 'sc_team_gate',
        label: {
          zh: '取前 4 个区队',
          en: 'Slice top 4 teams',
        },
        path: 'primary',
      },
      {
        from: 'sc_team_gate',
        to: 'sc_team_pass',
        label: {
          zh: '达标率≥90%',
          en: '>=90%',
        },
        path: 'primary',
      },
      {
        from: 'sc_team_gate',
        to: 'sc_team_warn',
        label: {
          zh: '达标率<90%',
          en: '<90%',
        },
        path: 'exception',
      },
      {
        from: 'sc_team_gate',
        to: 'sc_team_ontime',
        label: {
          zh: '超期=0',
          en: 'overdue=0',
        },
        path: 'branch',
      },
      {
        from: 'sc_team_gate',
        to: 'sc_team_overdue',
        label: {
          zh: '超期>0',
          en: 'overdue>0',
        },
        path: 'exception',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_panel_life',
        label: {
          zh: '渲染面板 5',
          en: 'Render Panel 5',
        },
        path: 'primary',
      },
      {
        from: 'sc_panel_life',
        to: 'sc_life_sample_gate',
        label: {
          zh: '取前 4 个区队',
          en: 'Slice top 4 teams',
        },
        path: 'primary',
      },
      {
        from: 'sc_life_sample_gate',
        to: 'sc_life_no_sample',
        label: {
          zh: 'sampleCount=0',
          en: 'No sample',
        },
        path: 'exception',
      },
      {
        from: 'sc_life_sample_gate',
        to: 'sc_life_below_mean',
        label: {
          zh: 'avgDays<均值',
          en: 'Below mean',
        },
        path: 'exception',
      },
      {
        from: 'sc_life_sample_gate',
        to: 'sc_life_at_above_mean',
        label: {
          zh: 'avgDays≥均值',
          en: 'At/above mean',
        },
        path: 'primary',
      },
      {
        from: 'sc_dashboard',
        to: 'sc_panel_feed',
        label: {
          zh: '渲染面板 6',
          en: 'Render Panel 6',
        },
        path: 'primary',
      },
      {
        from: 'sc_panel_feed',
        to: 'sc_feed_gate',
        label: {
          zh: '评估动态条数与预览态',
          en: 'Check count & preview',
        },
        path: 'primary',
      },
      {
        from: 'sc_feed_gate',
        to: 'sc_feed_empty',
        label: {
          zh: '0 条事件',
          en: 'Empty feed',
        },
        path: 'exception',
      },
      {
        from: 'sc_feed_gate',
        to: 'sc_feed_static',
        label: {
          zh: '1 条或 preview',
          en: '1 item or preview',
        },
        path: 'branch',
      },
      {
        from: 'sc_feed_gate',
        to: 'sc_feed_marquee',
        label: {
          zh: '!preview 且≥2 条',
          en: '>=2 items & live',
        },
        path: 'primary',
      },
      {
        from: 'sc_feed_marquee',
        to: 'sc_feed_paused',
        label: {
          zh: '悬停 / 减少动效',
          en: 'Hover / reduced-motion',
        },
        path: 'branch',
      },
      {
        from: 'sc_feed_paused',
        to: 'sc_feed_marquee',
        label: {
          zh: '移出悬停恢复',
          en: 'Unhover resume',
        },
        path: 'loop',
      },
      {
        from: 'sc_entry',
        to: 'sc_provision_gate',
        label: {
          zh: '校验开矿状态',
          en: 'Check provisioning',
        },
        path: 'primary',
      },
      {
        from: 'sc_entry',
        to: 'sc_ingest_events',
        label: {
          zh: '接入井口事件流',
          en: 'Ingest live events',
        },
        path: 'loop',
      },
    ],
    title: {
      zh: '调度大屏 · 完整 User Flow',
      en: 'Control-Room Wallboard · Complete User Flow',
    },
    caption: {
      zh: '调度大屏完整信息状态流 · 51 个只读指标面板与告警异常态（滚轮缩放、拖拽浏览，右上角全屏展开）',
      en: 'Wallboard complete state flow · 51 read-only KPI panels & alert states (scroll to zoom, drag to pan)',
    },
  },
};
