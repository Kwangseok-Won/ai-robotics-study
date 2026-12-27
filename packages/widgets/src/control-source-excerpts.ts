import torqueLoop from "./control-source-assets/control-source-torqueLoop.png"
import tracking from "./control-source-assets/control-source-tracking.png"
import pidLoop from "./control-source-assets/control-source-pidLoop.png"
import stabilityRoots from "./control-source-assets/control-source-stabilityRoots.png"
import twist from "./control-source-assets/control-source-twist.png"
import car from "./control-source-assets/control-source-car.png"
import arm from "./control-source-assets/control-source-arm.png"
import torques from "./control-source-assets/control-source-torques.png"
import forces from "./control-source-assets/control-source-forces.png"
import motor from "./control-source-assets/control-source-motor.png"
import friction from "./control-source-assets/control-source-friction.png"
import loops from "./control-source-assets/control-source-loops.png"
import settling from "./control-source-assets/control-source-settling.png"
import spring from "./control-source-assets/control-source-spring.png"
import decay from "./control-source-assets/control-source-decay.png"
import damping from "./control-source-assets/control-source-damping.png"
import gravity from "./control-source-assets/control-source-gravity.png"
import pid from "./control-source-assets/control-source-pid.png"
import computed from "./control-source-assets/control-source-computed.png"
import tracer from "./control-source-assets/control-source-tracer.png"
import drifters from "./control-source-assets/control-source-drifters.png"
import smoke from "./control-source-assets/control-source-smoke.png"
import pressure from "./control-source-assets/control-source-pressure.png"
import legendre from "./control-source-assets/control-source-legendre.png"
import risk from "./control-source-assets/control-source-risk.png"
import rover from "./control-source-assets/control-source-rover.png"
import winds from "./control-source-assets/control-source-winds.png"
import horizon from "./control-source-assets/control-source-horizon.png"

const ocw = {
  name: "CC BY-NC-SA 4.0",
  href: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
}
const sources = {
  book: {
    title:
      "Kevin M. Lynch, Frank C. Park, Modern Robotics, Cambridge University Press, 2017년 5월 공개본",
    pdf: "https://hades.mech.northwestern.edu/images/7/7f/MR.pdf",
    license: null,
  },
  price: {
    title:
      "James F. Price, Lagrangian and Eulerian Representations of Fluid Flow, Part 1, MIT OCW RES.12-001 (2024)",
    pdf: "https://ocw.mit.edu/courses/res-12-001-topics-in-fluid-dynamics-fall-2024/mitres_12_001_f24_essay1_pt1.pdf",
    license: ocw,
  },
  lines: {
    title: "Mark Drela, Fluids – Lecture 8 Notes, MIT OCW 16.01 (2005)",
    pdf: "https://ocw.mit.edu/courses/16-01-unified-engineering-i-ii-iii-iv-fall-2005-spring-2006/c37f038e7f899163071e1b9914a66f8d_f08_new_fall.pdf",
    license: ocw,
  },
  sensors: {
    title: "Mark Drela, Fluids – Lecture 10 Notes, MIT OCW 16.01 (2005)",
    pdf: "https://ocw.mit.edu/courses/16-01-unified-engineering-i-ii-iii-iv-fall-2005-spring-2006/4151de0738c5f37b728c261a04fe743c_f10_fall.pdf",
    license: ocw,
  },
  tangent: {
    title:
      "Matthew Evans 강의, Hamiltonian Dynamics, MIT OCW 8.223 (2017) 15강",
    pdf: "https://ocw.mit.edu/courses/8-223-classical-mechanics-ii-january-iap-2017/09ab68ae8e7987debc025892e00c0f1f_MIT8_223IAP17_Lec15.pdf",
    license: ocw,
  },
  jin: {
    title:
      "Wanting Jin 외, Mapping the Wind to Find the Source, arXiv:2611.25067v1",
    pdf: "https://arxiv.org/pdf/2611.25067v1",
    license: {
      name: "CC BY 4.0",
      href: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
  how: {
    title:
      "Jonathan P. How, Model Predictive Control, MIT OCW 16.323 (2008), Bo Wahlberg의 설명을 바탕으로 MIT OpenCourseWare가 제작",
    pdf: "https://ocw.mit.edu/courses/16-323-principles-of-optimal-control-spring-2008/d8ed0f43c8fbb7a6ee462942cd1fc511_lec16.pdf",
    license: ocw,
  },
  sampling: {
    title:
      "Taylor Howell 외, Predictive Sampling, arXiv:2212.00541v2 (© 2022 DeepMind)",
    pdf: "https://arxiv.org/pdf/2212.00541v2",
    license: {
      name: "CC BY 4.0",
      href: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
}
// Original illustrations only. Dimensions are the actual PNG sizes at 288 dpi.
export const controlExcerpts = {
  torqueLoop: {
    image: torqueLoop,
    width: 1428,
    height: 996,
    source: sources.book,
    page: 449,
    label: "431쪽, 그림 11.20",
    alt: "반복문 안에서 목표 가속도와 오차 보정을 먼저 더하고 추정 관성과 나머지 힘을 이용해 토크를 계산합니다.",
    note: "qddotd는 목표 가속도입니다. 보정값을 더한 뒤 추정 관성을 곱합니다. 앞의 그림 11.18에서 합과 곱이 나오는 순서를 이 줄과 맞춰 보세요.",
  },
  tracking: {
    image: tracking,
    width: 1428,
    height: 404,
    source: sources.book,
    page: 448,
    label: "430쪽, 그림 11.19",
    alt: "왼쪽은 모델이 불완전한 한 링크 팔, 가운데는 각도 추종, 오른쪽은 제어 토크 제곱의 누적값입니다.",
    note: "가운데에서 목표 각도와 가장 가까운 ff+fb 곡선을 찾으세요. 오른쪽에서 같은 이름의 선은 토크 제곱을 누적한 값입니다. 이 예에서 피드백만 쓴 fb보다 작습니다.",
  },
  pidLoop: {
    image: pidLoop,
    width: 1428,
    height: 992,
    source: sources.book,
    page: 445,
    label: "427쪽, 그림 11.15",
    alt: "이전 각도와 측정 각도로 속도를 추정하고 누적 오차를 갱신한 다음 토크를 보내는 PID 반복문입니다.",
    note: "eint는 누적 오차입니다. 중간의 eint = eint + e*dt가 tau를 계산하는 줄보다 위에 있어 이번 오차가 곧바로 토크에 들어갑니다.",
  },
  stabilityRoots: {
    image: stabilityRoots,
    width: 860,
    height: 816,
    source: sources.book,
    page: 444,
    label: "426쪽, 그림 11.14",
    alt: "실수축의 두 근은 만나서 위아래로 갈라지고, 허수축을 지나 오른쪽으로 이동합니다. 나머지 한 근은 왼쪽으로 갑니다.",
    note: "이 그림에서는 가로축이 시간과 무관합니다. 오른쪽 반평면으로 넘어간 근이 있으면 시간이 지날수록 오차가 커집니다. 가로축은 근의 실수부, 세로축은 허수부입니다.",
  },
  twist: {
    image: twist,
    width: 1220,
    height: 792,
    source: sources.book,
    page: 116,
    label: "98쪽, 그림 3.17",
    alt: "강체의 두 위치가 실선과 점선으로 겹쳐 있고 월드 원점과 물체 원점에 서로 다른 속도 화살표가 있습니다.",
    note: "월드 원점을 지나는 물체의 점에서 vₛ를 읽습니다. 오른쪽 물체 좌표계 원점의 속도와 비교해 보세요.",
  },
  car: {
    image: car,
    width: 800,
    height: 452,
    source: sources.book,
    page: 120,
    label: "102쪽, 그림 3.18",
    alt: "세 바퀴 자동차와 고정 좌표계 사이의 점 r에서 두 원점으로 점선이 이어집니다.",
    note: "두 점선은 회전 반지름입니다. 각 원점의 속도는 그 점선에 수직이고, 두 화살표의 성분을 읽을 때는 각 좌표축의 방향까지 확인합니다.",
  },
  arm: {
    image: arm,
    width: 1036,
    height: 448,
    source: sources.book,
    page: 291,
    label: "273쪽, 그림 8.1",
    alt: "왼쪽 팔은 두 번째 각도를 첫 링크의 연장선부터 재고, 오른쪽 팔은 팔꿈치가 직각입니다.",
    note: "오른쪽이 실습의 처음 자세입니다. 교재의 중력 화살표는 팔을 수직으로 세운 경우에 해당합니다.",
  },
  torques: {
    image: torques,
    width: 1396,
    height: 1128,
    source: sources.book,
    page: 298,
    label: "280쪽, 그림 8.3",
    alt: "팔꿈치가 90도일 때 가늘고 긴 토크 타원이 150도에서는 둥글어집니다.",
    note: "왼쪽 굵은 원에서 각가속도를 골라 M을 곱하면 오른쪽 굵은 타원 위의 토크가 됩니다. 점선은 토크 크기를 고정하고 반대로 계산한 결과입니다.",
  },
  forces: {
    image: forces,
    width: 1344,
    height: 1000,
    source: sources.book,
    page: 300,
    label: "282쪽, 그림 8.4",
    alt: "End-effector에서 힘과 가속도의 관계를 그린 타원입니다. 아래쪽 150도 자세에서는 타원의 긴 축이 왼쪽 위로 기울어집니다.",
    note: "오른쪽 굵은 타원의 긴 축은 링크 2와 나란합니다. 아래쪽 두 ×표를 비교하면 오른쪽으로만 힘을 주어도 가속도는 오른쪽 위를 향합니다.",
  },
  motor: {
    image: motor,
    width: 1248,
    height: 960,
    source: sources.book,
    page: 327,
    label: "309쪽, 그림 8.10",
    alt: "가로축은 토크, 세로축은 각속도입니다. 작동 영역 중앙에는 두 세로 점선으로 둘러싸인 진한 띠가 있습니다.",
    note: "짧은 순간에는 띠 밖의 연한 부분까지 쓸 수 있습니다. 2017년판 그림 설명에서 명암이 바뀌었습니다. 정오표대로 진한 부분을 연속 운전 영역으로 읽습니다.",
  },
  friction: {
    image: friction,
    width: 1344,
    height: 324,
    source: sources.book,
    page: 332,
    label: "314쪽, 그림 8.13",
    alt: "가로축에 각속도, 세로축에 마찰을 이기는 토크를 놓은 여섯 모형입니다. 첫 모형만 원점을 지나는 직선 하나입니다.",
    note: "속도에 비례하는 항만 넣으면 맨 왼쪽 (a)입니다. (b)에서는 멈춘 상태에서도 일정 범위의 토크를 버틸 수 있습니다.",
  },
  loops: {
    image: loops,
    width: 1432,
    height: 1036,
    source: sources.book,
    page: 423,
    label: "405쪽, 그림 11.1",
    alt: "위 그림에는 증폭기와 구동기 사이의 짧은 되먹임 경로와 센서를 거치는 긴 경로가 있습니다. 아래 그림에는 긴 경로만 있습니다.",
    note: "짧은 경로가 요구한 토크를 빠르게 맞춘다고 가정하면 아래처럼 단순화할 수 있습니다. 위치 센서에서 왼쪽으로 돌아가는 긴 선이 다음 명령에 쓰일 측정값을 보냅니다.",
  },
  settling: {
    image: settling,
    width: 1364,
    height: 884,
    source: sources.book,
    page: 425,
    label: "407쪽, 그림 11.2",
    alt: "처음에 1인 오차가 마지막 값 아래까지 내려갔다가 진동하며 좁은 띠 안에 머뭅니다.",
    note: "교재의 세로축은 목표에서 실제 각도를 뺀 오차입니다. 팔이 목표를 지나치면 오차는 아래로 내려갑니다. 여기서는 마지막 오차가 조금 남지만 실습에서는 0입니다.",
  },
  spring: {
    image: spring,
    width: 596,
    height: 284,
    source: sources.book,
    page: 427,
    label: "409쪽, 그림 11.3",
    alt: "벽과 물체 m 사이에 스프링 k와 댐퍼 b가 나란히 연결되어 있습니다.",
    note: "물체가 오른쪽으로 움직이면 댐퍼가 운동을 방해합니다. 팔에서는 질량 대신 관성, 직선 변위 대신 각도를 씁니다.",
  },
  decay: {
    image: decay,
    width: 608,
    height: 452,
    source: sources.book,
    page: 428,
    label: "410쪽, 그림 11.4",
    alt: "처음 오차가 1인 세 곡선이 서로 다른 속도로 0에 가까워집니다.",
    note: "목표가 고정되고 이득이 일정한 양수이면 오차의 크기가 지수적으로 줄어듭니다. 이득이 클수록 시정수가 짧아져 더 가파른 곡선을 따릅니다.",
  },
  damping: {
    image: damping,
    width: 1324,
    height: 1052,
    source: sources.book,
    page: 430,
    label: "412쪽, 그림 11.5",
    alt: "세 경우의 근과 오차 곡선입니다. 서로 다른 음의 실근, 겹친 음의 실근, 위아래로 갈라진 켤레복소근 순입니다.",
    note: "맨 위를 왼쪽부터 과감쇠, 임계감쇠, 부족감쇠 순으로 읽습니다. 오른쪽처럼 근에 허수부가 있으면 아래 오차 곡선이 0을 오가며 흔들립니다.",
  },
  gravity: {
    image: gravity,
    width: 644,
    height: 428,
    source: sources.book,
    page: 440,
    label: "422쪽, 그림 11.11",
    alt: "회전축에서 거리 r만큼 떨어진 질량 중심에 중력이 아래로 작용하고, 각도는 수평선부터 잽니다.",
    note: "중력의 작용선과 회전축 사이의 수평거리를 보세요. 링크가 수직일 때는 이 거리가 0입니다. 이 수업은 가장 아래인 자세에서 각도를 잽니다.",
  },
  pid: {
    image: pid,
    width: 1332,
    height: 600,
    source: sources.book,
    page: 441,
    label: "423쪽, 그림 11.12",
    alt: "목표와 측정 각도의 차이가 비례, 적분, 미분 세 경로를 지나고 각 출력의 합이 토크로 들어갑니다.",
    note: "가운데 적분 경로의 이득을 0으로 놓으면 PD 제어입니다. 위 경로는 위치 오차를, 아래 경로는 오차의 변화율을 읽습니다.",
  },
  computed: {
    image: computed,
    width: 1412,
    height: 464,
    source: sources.book,
    page: 448,
    label: "430쪽, 그림 11.18",
    alt: "목표 가속도와 PID 보정이 합쳐진 뒤 추정 관성행렬을 곱하고 나머지 토크를 더해 로봇 팔에 보냅니다.",
    note: "왼쪽부터 덧셈을 따라가세요. 먼저 목표와 측정의 차이를 구하고, 다음에는 가속도를 더하고, 마지막에는 토크를 더합니다.",
  },
  tracer: {
    image: tracer,
    width: 2300,
    height: 1292,
    source: sources.price,
    page: 10,
    label: "10쪽, 그림 3",
    alt: "초록색 점 49개가 왼쪽 아래에서 오른쪽 위로 이동합니다. 파란 점선 상자 안의 점 개수는 늘었다가 다시 0이 됩니다.",
    note: "초록 테두리는 같은 입자들을 따라갑니다. 테두리가 넓어져도 안에 있는 점 수는 그대로입니다. 고정된 파란 상자에서는 점이 들어오고 나갑니다.",
  },
  drifters: {
    image: drifters,
    width: 2316,
    height: 904,
    source: sources.price,
    page: 31,
    label: "31쪽, 그림 10",
    alt: "북대서양에서 부표가 이동한 자취를 붉은 점으로, 위치별 평균 해류를 파란 화살표로 표시한 두 지도입니다.",
    note: "왼쪽은 2021년 6월의 부표 위치를 이틀 간격으로 표시합니다. 오른쪽은 30년 자료로 추정한 평균 표층 해류입니다. 측정 기간도 서로 다릅니다.",
  },
  smoke: {
    image: smoke,
    width: 1740,
    height: 620,
    source: sources.lines,
    page: 3,
    label: "3쪽, 유선과 연기",
    alt: "점 P에서 나온 연기 띠가 구불구불하고, 순간의 바람을 나타내는 곧은 화살표와 한 덩어리 A의 점선 궤적이 겹칩니다.",
    note: "화살표를 이으면 유선입니다. A가 지나온 점선은 유적선이고, 지금 P에서 이어져 보이는 연기 띠 하나가 유맥선입니다.",
  },
  pressure: {
    image: pressure,
    width: 1752,
    height: 504,
    source: sources.sensors,
    page: 1,
    label: "1쪽, 두 압력 센서",
    alt: "비행기에 단 압력계의 수평선과 지상 압력계의 곡선이 시각 t₀에서 교차합니다.",
    note: "교차점에서 두 기기가 읽는 압력은 같습니다. 비행기 위 센서의 값은 일정하지만 지상 센서의 값은 증가하고 있으므로 변화율은 다릅니다.",
  },
  legendre: {
    image: legendre,
    width: 1364,
    height: 1400,
    source: sources.tangent,
    page: 5,
    label: "5쪽, Legendre Transform",
    alt: "볼록한 함수에 기울기 s인 직선이 접합니다. 직선이 세로축과 만나는 점은 원점보다 G만큼 아래입니다.",
    note: "강의 노트의 x, F, s를 각각 각속도, 라그랑지안, 운동량으로 바꾸어 보세요. 접선의 세로축 절편은 −G입니다. 부호를 바꾸면 해밀토니안이 됩니다.",
  },
  risk: {
    image: risk,
    width: 848,
    height: 824,
    source: sources.sampling,
    page: 4,
    label: "4쪽, 그림 1",
    alt: "가로축의 기본 비용을 위험 민감도에 따라 변환합니다. R이 양수인 두 곡선은 검은 대각선 위, 음수인 두 곡선은 아래에 있습니다.",
    note: "같은 기본 비용에서 위로 올라가 보세요. 공식 설정에서는 R이 1인 붉은 곡선을 읽고, 수업에서는 R이 0인 검은 직선을 읽습니다.",
  },
  rover: {
    image: rover,
    width: 1016,
    height: 568,
    source: sources.jin,
    page: 16,
    label: "16쪽, 그림 11",
    alt: "실내에 송풍기와 장애물, 가스가 나오는 곳이 있고 이동 로봇에 풍속계와 가스 센서가 달려 있습니다.",
    note: "로봇과 함께 풍속계도 움직입니다. 따라서 센서로 읽은 바람과 로봇의 속도를 같은 좌표계에서 더해야 합니다.",
  },
  winds: {
    image: winds,
    width: 1040,
    height: 456,
    source: sources.jin,
    page: 11,
    label: "11쪽, 그림 5",
    alt: "장애물이 없는 경우, 하나인 경우, 여럿인 경우와 바람이 여러 방향에서 들어오는 경우의 네 가지 모의 풍속장입니다.",
    note: "위 두 칸을 비교해 보세요. 왼쪽에서 나란한 화살표가 오른쪽에서는 장애물 뒤를 맴돕니다. 그 안의 바람만 거슬러 가면 가스가 새는 곳까지 갈 수 없습니다.",
  },
  horizon: {
    image: horizon,
    width: 1144,
    height: 848,
    source: sources.how,
    page: 3,
    label: "3쪽, MPC, 16-1쪽 아래 그림",
    alt: "현재를 나타내는 수직선 오른쪽에 조작할 때와 그대로 둘 때의 미래 입력과 예상 출력이 나뉩니다.",
    note: "오른쪽 아래의 실선 계단은 입력 계획이고, 위의 실선은 예상 출력입니다. 아래 계단 첫 칸만 실행하고 새 출력이 들어오면 현재를 나타내는 선도 한 칸 옮깁니다.",
  },
} as const
