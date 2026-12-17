import figure29 from "./modern-robotics/figure-2-9.webp"
import table22 from "./modern-robotics/table-2-2.webp"
import figure213 from "./modern-robotics/figure-2-13.webp"
import figure311 from "./modern-robotics/figure-3-11.webp"
import figure312 from "./modern-robotics/figure-3-12.webp"
import figure316 from "./modern-robotics/figure-3-16.webp"
import figure320 from "./modern-robotics/figure-3-20.webp"
import figure41 from "./modern-robotics/figure-4-1.webp"
import figure412 from "./modern-robotics/figure-4-12.webp"
import figure61a from "./modern-robotics/figure-6-1a.webp"
import figure61b from "./modern-robotics/figure-6-1b.webp"
import figure67 from "./modern-robotics/figure-6-7.webp"
import figure102 from "./modern-robotics/figure-10-2.webp"
import figure1010a from "./modern-robotics/figure-10-10a.webp"
import figure1010b from "./modern-robotics/figure-10-10b.webp"
import figure1010c from "./modern-robotics/figure-10-10c.webp"
import figure1011 from "./modern-robotics/figure-10-11.webp"
import figure1021 from "./modern-robotics/figure-10-21.webp"
import figure1214 from "./modern-robotics/figure-12-14.webp"
import figure1215 from "./modern-robotics/figure-12-15.webp"
import figure1216 from "./modern-robotics/figure-12-16.webp"
import figure1218 from "./modern-robotics/figure-12-18.webp"
import figure1219 from "./modern-robotics/figure-12-19.webp"
import figure1222 from "./modern-robotics/figure-12-22.webp"
import ece515101 from "./reference-figures/ece515-10-1.webp"
import mpc22 from "./reference-figures/mpc-2-2.webp"
import purdue7 from "./reference-figures/purdue-7.webp"
import purdue8 from "./reference-figures/purdue-8.webp"
import columbia42 from "./reference-figures/columbia-4-2.webp"
import dl12 from "./reference-figures/dl-1-2.webp"
import dl14 from "./reference-figures/dl-1-4.webp"
import dl97 from "./reference-figures/dl-9-7.webp"
import dl918 from "./reference-figures/dl-9-18.webp"
import dl919 from "./reference-figures/dl-9-19.webp"
import dl122 from "./reference-figures/dl-12-2.webp"
import mit385 from "./reference-figures/mit-38-5.webp"
import mit395 from "./reference-figures/mit-39-5.webp"
import mit5012 from "./reference-figures/mit-50-12.webp"
import mit5015 from "./reference-figures/mit-50-15.webp"
import mit5018 from "./reference-figures/mit-50-18.webp"
import mit5019 from "./reference-figures/mit-50-19.webp"
import yolo1 from "./reference-figures/yolo-1.webp"
import yolo3 from "./reference-figures/yolo-3.webp"
import coco5a from "./reference-figures/coco-5a.webp"
import coco6 from "./reference-figures/coco-6.webp"
import wikiPinhole from "./reference-figures/wiki-pinhole.webp"
import wikiEpipolar from "./reference-figures/wiki-epipolar.webp"

export interface FigureEntry {
  authors: string
  title: string
  publication: string
  href: string
  label: string
  license?: { name: string; href: string }
  note?: string
  panels: {
    image: string | { src: string }
    width: number
    height: number
    alt: string
  }[]
}

// Only the May 2017 edition has this page offset.
function modernRobotics(
  label: string,
  page: number,
  panels: FigureEntry["panels"]
): FigureEntry {
  return {
    authors: "Kevin M. Lynch, Frank C. Park",
    title: "Modern Robotics",
    publication: "Cambridge University Press, 2017",
    href: `https://hades.mech.northwestern.edu/images/7/7f/MR.pdf#page=${page + 18}`,
    label: `2017년 5월 공개본 ${page}쪽, ${label}`,
    panels,
  }
}

const deepLearning = {
  authors: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
  title: "Deep Learning",
  publication: "MIT Press, 2016",
}

const visionBook = {
  authors: "Antonio Torralba, Phillip Isola, William T. Freeman",
  title: "Foundations of Computer Vision",
  publication: "MIT Press, 2024",
  license: {
    name: "CC BY-NC-ND 4.0",
    href: "https://visionbook.mit.edu/copyright.html",
  },
}

const yolo = {
  authors: "Joseph Redmon, Santosh Divvala, Ross Girshick, Ali Farhadi",
  title: "You Only Look Once: Unified, Real-Time Object Detection",
  publication: "CVPR 2016, arXiv:1506.02640v5",
}

const coco = {
  authors: "Tsung-Yi Lin 외 9인",
  title: "Microsoft COCO: Common Objects in Context",
  publication: "arXiv:1405.0312v3, 2015",
}

const purdue = {
  authors: "Stanislaw H. Żak",
  title: "Model-based Predictive Control (MPC)",
  publication: "Purdue ECE 680, 2011년 가을",
}

export const figures = {
  "2.9": modernRobotics("그림 2.9", 24, [
    {
      image: figure29,
      width: 1362,
      height: 192,
      alt: "양 끝이 열린 구간을 반원으로 구부리고 중심에서 뻗은 반직선으로 반원 위의 각 점을 직선 위의 한 점에 대응시킵니다.",
    },
  ]),
  "table-2.2": modernRobotics("표 2.2", 26, [
    {
      image: table22,
      width: 1473,
      height: 1533,
      alt: "평면 위의 점, 구면 진자, 2R 로봇 팔, 회전하며 미끄러지는 손잡이의 형상공간을 차례로 평면, 구면, 토러스, 원기둥과 각 좌표로 나타낸 표입니다.",
    },
  ]),
  "2.13": modernRobotics("그림 2.13", 35, [
    {
      image: figure213,
      width: 985,
      height: 696,
      alt: "SCARA의 joint 1, 2, 3 주위에는 회전 화살표가 있고 joint 4의 화살표는 아래를 향합니다. End-effector에는 위치 (x, y, z)와 방향 φ가 표시되어 있습니다.",
    },
  ]),
  "3.11": modernRobotics("그림 3.11", 83, [
    {
      image: figure311,
      width: 1158,
      height: 858,
      alt: "벡터 p(0)이 회전축 ω̂와 이루는 각 φ를 유지한 채 축 둘레로 θ만큼 돌아 p(θ)가 됩니다.",
    },
  ]),
  "3.12": modernRobotics("그림 3.12", 85, [
    {
      image: figure312,
      width: 1245,
      height: 550,
      alt: "왼쪽 좌표계 {s}를 축 ω̂ 둘레로 30° 돌리면 오른쪽 좌표계 {b}가 됩니다.",
    },
  ]),
  "3.16": modernRobotics("그림 3.16", 95, [
    {
      image: figure316,
      width: 1652,
      height: 860,
      alt: "방 안의 고정 좌표계 {a}와 이동 플랫폼 {b}, End-effector {c}, 천장 카메라 {d}, 물체 {e}에 붙인 좌표계가 보입니다.",
    },
  ]),
  "3.20": modernRobotics("그림 3.20", 107, [
    {
      image: figure320,
      width: 1128,
      height: 1028,
      alt: "고정 좌표계 {s}에서 좌표계 {b}가 점 q를 중심으로 θ만큼 회전해 {c}로 옮겨갑니다.",
    },
  ]),
  "4.1": modernRobotics("그림 4.1", 138, [
    {
      image: figure41,
      width: 1296,
      height: 1052,
      alt: "평면 로봇 팔의 세 링크 길이 L₁, L₂, L₃와 세 joint 각도 θ₁, θ₂, θ₃에 따라 End-effector의 위치 (x, y)와 방향 φ가 정해집니다.",
    },
  ]),
  "4.12": modernRobotics("그림 4.12", 161, [
    {
      image: figure412,
      width: 780,
      height: 686,
      alt: "연습문제 4.2의 홈 자세. 수평 링크 ℓ₁과 ℓ₂는 y₀ 방향으로 펴져 있고, 끝의 좌표계 {b}는 기준 좌표계 {0}보다 ℓ₀만큼 높습니다. 직동 joint 4의 양의 방향은 위쪽입니다.",
    },
  ]),
  "6.1": modernRobotics("그림 6.1", 220, [
    {
      image: figure61a,
      width: 744,
      height: 742,
      alt: "그림 6.1(a). 고리 모양 작업공간에서 실선과 점선의 2R 팔이 같은 목표점에 닿습니다.",
    },
    {
      image: figure61b,
      width: 744,
      height: 742,
      alt: "그림 6.1(b). 두 링크와 목표점까지의 선분이 이루는 삼각형에 밑동의 각 α, 팔꿈치 안쪽 각 β, 목표 방향각 γ가 표시되어 있습니다.",
    },
  ]),
  "6.7": modernRobotics("그림 6.7", 228, [
    {
      image: figure67,
      width: 1156,
      height: 604,
      alt: "뉴턴 방법의 첫 단계에서 θ₀에 그은 접선이 가로축과 만나는 점을 다음 추정값 θ₁로 정합니다. 공개본은 반복 횟수를 아래 첨자로 표시합니다.",
    },
  ]),
  "10.2": modernRobotics("그림 10.2", 359, [
    {
      image: figure102,
      width: 1443,
      height: 630,
      alt: "2R 로봇 팔이 삼각형 장애물 A, B, C를 피하는 동안의 자세와 두 joint 각도로 그린 형상공간의 경로가 같은 번호로 이어집니다.",
    },
  ]),
  "10.10(a)": modernRobotics("그림 10.10(a)", 371, [
    {
      image: figure1010a,
      width: 534,
      height: 1200,
      alt: "위쪽은 가운데 점의 상하좌우 이웃 4개를, 아래쪽은 대각선까지 포함한 이웃 8개를 선으로 연결합니다.",
    },
  ]),
  "10.10(b)": modernRobotics("그림 10.10(b)", 371, [
    {
      image: figure1010b,
      width: 576,
      height: 450,
      alt: "가로로 두 칸, 세로로 한 칸 떨어진 두 점 사이에서 유클리드 거리는 빗변의 길이이고 맨해튼 거리는 두 직각변의 길이의 합입니다.",
    },
  ]),
  "10.10(c)": modernRobotics("그림 10.10(c)", 371, [
    {
      image: figure1010c,
      width: 1004,
      height: 952,
      alt: "2R 로봇 팔의 격자 경로가 왼쪽 아래 출발점에서 아래쪽 가장자리를 넘어 위쪽에서 이어지고 회색 장애물을 돌아 목표에 닿습니다.",
    },
  ]),
  "10.11": modernRobotics("그림 10.11", 371, [
    {
      image: figure1011,
      width: 1156,
      height: 568,
      alt: "가운데 목표 칸의 점수는 0입니다. 회색 장애물을 피해 상하좌우로 움직일 때 목표까지 필요한 최소 걸음 수가 각 칸에 적혀 있습니다.",
    },
  ]),
  "10.21": modernRobotics("그림 10.21", 388, [
    {
      image: figure1021,
      width: 1072,
      height: 1018,
      alt: "왼쪽에 작은 원 두 개, 오른쪽 아래에 큰 원 하나가 있습니다. 가운데 더하기 기호가 목표입니다. 퍼텐셜의 높이, 등고선과 힘의 방향을 비교하면 작은 원 두 개 왼쪽에도 주변보다 낮은 곳이 보입니다.",
    },
  ]),
  "12.14": modernRobotics("그림 12.14", 479, [
    {
      image: figure1214,
      width: 1408,
      height: 344,
      alt: "(a)부터 (c)까지는 삼각형을, (d)와 (e)는 세로와 가로로 긴 타원을, (f)는 양쪽이 오목한 물체를 손가락으로 잡습니다.",
    },
  ]),
  "12.15": modernRobotics("그림 12.15", 481, [
    {
      image: figure1215,
      width: 868,
      height: 588,
      alt: "직사각형 구멍의 왼쪽 아래 모서리에서 두 힘이 왼쪽과 아래로, 오른쪽 위 모서리에서 두 힘이 오른쪽과 위로 작용합니다.",
    },
  ]),
  "12.16": modernRobotics("그림 12.16", 482, [
    {
      image: figure1216,
      width: 1068,
      height: 448,
      alt: "정사각형의 네 변에 손가락을 하나씩 댑니다. 왼쪽 그림에서는 각 손가락이 꼭짓점 가까이에 있고 오른쪽 그림에서는 각 변의 중점 가까이에 있습니다.",
    },
  ]),
  "12.18": modernRobotics("그림 12.18", 485, [
    {
      image: figure1218,
      width: 1224,
      height: 576,
      alt: "(a)는 접촉 법선을 축으로 하는 마찰 원뿔입니다. (b)는 옆에서 본 마찰각 α를, (c)는 원뿔 안에 꼭 맞는 사각뿔을 보여 줍니다.",
    },
  ]),
  "12.19": modernRobotics("그림 12.19", 486, [
    {
      image: figure1219,
      width: 1092,
      height: 1028,
      alt: "윗줄은 원판과 바닥이 한 점에서 접촉할 때의 마찰 원뿔과 렌치 원뿔입니다. 아랫줄은 두 접촉점의 마찰 원뿔과 네 모서리 렌치가 만드는 합성 렌치 원뿔입니다.",
    },
  ]),
  "12.22": modernRobotics("그림 12.22", 490, [
    {
      image: figure1222,
      width: 1156,
      height: 492,
      alt: "두 손가락으로 정삼각형을 쥡니다. (a)에서는 두 마찰 원뿔이 좁고, (b)에서는 두 접촉점을 잇는 점선이 양쪽 원뿔 안을 지납니다.",
    },
  ]),
  "ece515-10.1": {
    authors: "Illinois ECE 515",
    title: "Course Notes on Optimal Control",
    publication: "ECE 555 강의 자료 수록, 2011년 봄",
    href: "https://faculty.eng.ufl.edu/meyn/wp-content/uploads/sites/671/archive/spm_files/Courses/ECE555-2011/555media/PagesFrom515text.pdf#page=2",
    label: "146쪽, 그림 10.1",
    panels: [
      {
        image: ece515101,
        width: 1276,
        height: 376,
        alt: "시작점에서 중간 상태까지의 실선과 그 상태에서 마지막 시각까지의 점선이 하나의 최적 경로를 이룹니다.",
      },
    ],
  },
  "mpc-2.2": {
    authors: "James B. Rawlings, David Q. Mayne, Moritz M. Diehl",
    title: "Model Predictive Control: Theory, Computation, and Design",
    publication: "Nob Hill Publishing, 2판 전자판 4차 배포본, 2022",
    href: "https://sites.engineering.ucsb.edu/~jbraw/mpc/MPC-book-2nd-edition-4th-printing.pdf#page=152",
    label: "102쪽, 그림 2.2",
    panels: [
      {
        image: mpc22,
        width: 1252,
        height: 908,
        alt: "두 입력이 각각 −1과 1 사이인 정사각형에 비용이 같은 점을 잇는 타원이 닿습니다. 초기 상태가 2.25이면 왼쪽 변에서, 3이면 왼쪽 아래 꼭짓점에서 만납니다.",
      },
    ],
  },
  "purdue-7": {
    ...purdue,
    href: "https://engineering.purdue.edu/~zak/Second_ed/MPC_handout.pdf#page=23",
    label: "23쪽, 그림 7",
    panels: [
      {
        image: purdue7,
        width: 1296,
        height: 1008,
        alt: "첫 명령에만 한도를 적용한 결과입니다. 위쪽 입력은 상한 0.5와 하한 −0.3 사이를 오가고 아래쪽 출력은 목표 1을 넘어 약 1.16까지 올라갑니다.",
      },
    ],
  },
  "purdue-8": {
    ...purdue,
    href: "https://engineering.purdue.edu/~zak/Second_ed/MPC_handout.pdf#page=24",
    label: "24쪽, 그림 8",
    panels: [
      {
        image: purdue8,
        width: 1296,
        height: 1008,
        alt: "세 명령에 모두 한도를 적용한 결과입니다. 위쪽 입력은 여섯 번째 시점에서 0에 가까워지고 아래쪽 출력은 약 1.12까지 올라간 뒤 목표 1에 가까워집니다.",
      },
    ],
  },
  "columbia-4.2": {
    authors: "Peter Allen",
    title: "Potential Field Path Planning",
    publication: "Columbia University COMS W4733, 2017년 가을",
    href: "https://www.cs.columbia.edu/~allen/F17/NOTES/potentialfield.pdf#page=7",
    label: "7쪽, 그림 4.2",
    panels: [
      {
        image: columbia42,
        width: 1413,
        height: 1008,
        alt: "화살표가 왼쪽 최댓점에서는 퍼지고 가운데 안장점에서는 좌우로 모이고 위아래로 퍼지며 오른쪽 최솟점에서는 사방에서 모입니다.",
      },
    ],
  },
  "dl-1.2": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/intro.html#pf6",
    label:
      "웹판 6쪽, 2017년 PDF 인쇄면 6쪽, 그림 1.2 (이미지 출처 Zeiler와 Fergus, 2014)",
    panels: [
      {
        image: dl12,
        width: 1158,
        height: 966,
        alt: "세 hidden layer가 입력 사진에서 edge, corner와 contour, 물체의 부분을 차례로 찾고 출력층이 물체를 분류합니다.",
      },
    ],
  },
  "dl-1.4": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/intro.html#pf9",
    label: "웹판 9쪽, 2017년 PDF 인쇄면 9쪽, 그림 1.4",
    panels: [
      {
        image: dl14,
        width: 1122,
        height: 1146,
        alt: "AI 안에 machine learning, 그 안에 표현 학습, 그 안에 deep learning이 들어갑니다. 각 영역에 지식 베이스, 로지스틱 회귀, 얕은 오토인코더, 다층 퍼셉트론이 예로 들어 있습니다.",
      },
    ],
  },
  "dl-9.7": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/convnets.html#pfb",
    label: "웹판 336쪽, 2017년 PDF 인쇄면 341쪽, 그림 9.7",
    panels: [
      {
        image: dl97,
        width: 1008,
        height: 990,
        alt: "왼쪽은 컨볼루션, 활성화 함수 적용, pooling을 한 층의 세 단계로 묶고, 오른쪽은 각 단계를 별도 층으로 봅니다.",
      },
    ],
  },
  "dl-9.18": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/convnets.html#pf26",
    label: "웹판 363쪽, 2017년 PDF 인쇄면 370쪽, 그림 9.18",
    panels: [
      {
        image: dl918,
        width: 1284,
        height: 426,
        alt: "왼쪽은 위치와 방향, 가운데는 폭과 높이, 오른쪽은 주파수와 위상을 달리한 가보르 필터입니다.",
      },
    ],
  },
  "dl-9.19": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/convnets.html#pf28",
    label: "웹판 365쪽, 2017년 PDF 인쇄면 371쪽, 그림 9.19",
    panels: [
      {
        image: dl919,
        width: 1092,
        height: 552,
        alt: "왼쪽은 비지도 학습으로 얻은 가중치이고 오른쪽은 지도 학습으로 얻은 첫 층의 컨볼루션 커널입니다. 양쪽 모두 다양한 방향과 색의 edge가 보입니다.",
      },
    ],
  },
  "dl-12.2": {
    ...deepLearning,
    href: "https://www.deeplearningbook.org/contents/applications.html#pff",
    label: "웹판 452쪽, 2017년 PDF 인쇄면 457쪽, 그림 12.2",
    panels: [
      {
        image: dl122,
        width: 1134,
        height: 618,
        alt: "왼쪽부터 입력 사진, 전체 대비 정규화 결과, 국소 대비 정규화 결과입니다. 국소 대비를 정규화하면 밝기가 일정한 영역은 회색으로 바뀌고 윤곽이 두드러집니다.",
      },
    ],
  },
  "mit-38.5": {
    ...visionBook,
    href: "https://visionbook.mit.edu/homogeneous_coordinates.html#fig-rotation",
    label: "38장, 그림 38.5",
    panels: [
      {
        image: mit385,
        width: 1587,
        height: 790,
        alt: "원점에 중심을 둔 정사각형을 반시계 방향으로 θ만큼 돌리면 네 꼭짓점이 같은 원을 따라 움직입니다.",
      },
    ],
  },
  "mit-39.5": {
    ...visionBook,
    href: "https://visionbook.mit.edu/imaging_geometry.html#fig-conventions",
    label: "39장, 그림 39.5",
    panels: [
      {
        image: mit395,
        width: 4066,
        height: 1108,
        alt: "점 P가 영상면의 p에 맺힙니다. 영상 좌표의 원점을 왼쪽 아래에 두면 위로 갈수록 행 번호가 커지고, 왼쪽 위에 두면 아래로 갈수록 커집니다.",
      },
    ],
  },
  "mit-50.12": {
    ...visionBook,
    href: "https://visionbook.mit.edu/object_recognition_v3.html#fig-selective_search",
    label: "50장, 그림 50.12",
    panels: [
      {
        image: mit5012,
        width: 3062,
        height: 730,
        alt: "알고리즘 50.1은 위치와 크기, 가로세로 비율을 바꿔 가며 모든 후보 box를 분류하고 threshold와 NMS를 적용합니다.",
      },
    ],
  },
  "mit-50.15": {
    ...visionBook,
    href: "https://visionbook.mit.edu/object_recognition_v3.html#fig-cascade_algorithm",
    label: "50장, 그림 50.15",
    panels: [
      {
        image: mit5015,
        width: 1354,
        height: 402,
        alt: "알고리즘 50.2는 먼저 후보 box를 제안합니다. 각 후보의 물체를 분류하고 box를 보정한 뒤 threshold와 NMS를 적용합니다.",
      },
    ],
  },
  "mit-50.18": {
    ...visionBook,
    href: "https://visionbook.mit.edu/object_recognition_v3.html#object-localization-loss",
    label: "50장, 그림 50.18",
    panels: [
      {
        image: mit5018,
        width: 4153,
        height: 1694,
        alt: "한 box를 오른쪽으로 옮기면 두 box가 겹치지 않는 지점부터 1 − IoU는 1로 일정하고 L2는 계속 커집니다.",
      },
    ],
  },
  "mit-50.19": {
    ...visionBook,
    href: "https://visionbook.mit.edu/object_recognition_v3.html#fig-example_precision_recall",
    label: "50장, 그림 50.19",
    panels: [
      {
        image: mit5019,
        width: 2081,
        height: 2019,
        alt: "recall이 0에서 0.5로 커질 때 precision이 1에서 약 0.1로 내려갑니다. 회색으로 칠한 곡선 아래 넓이가 AP입니다.",
      },
    ],
  },
  "yolo-1": {
    ...yolo,
    href: "https://arxiv.org/pdf/1506.02640v5#page=1",
    label: "1쪽, 그림 1",
    panels: [
      {
        image: yolo1,
        width: 1330,
        height: 305,
        alt: "입력 사진의 크기를 바꾸고 컨볼루션 신경망을 거쳐 중복 box를 없애면 사람, 개, 말을 둘러싼 box가 하나씩 남습니다.",
      },
    ],
  },
  "yolo-3": {
    ...yolo,
    href: "https://arxiv.org/pdf/1506.02640v5#page=3",
    label: "3쪽, 그림 3",
    panels: [
      {
        image: yolo3,
        width: 1748,
        height: 736,
        alt: "YOLO v1은 448 × 448 입력에서 컨볼루션과 pooling을 거쳐 7 × 7 × 1024 특징을 추출합니다. 마지막 두 fully connected layer가 7 × 7 × 30 출력을 만듭니다.",
      },
    ],
  },
  "coco-5a": {
    ...coco,
    href: "https://arxiv.org/pdf/1405.0312v3#page=7",
    label: "7쪽, 그림 5(a)",
    panels: [
      {
        image: coco5a,
        width: 2248,
        height: 524,
        alt: "가로축은 물체의 종류이고 세로축은 로그 눈금으로 표시한 개수입니다. 사람의 막대가 가장 높고 COCO가 PASCAL VOC보다 더 많은 종류를 다룹니다.",
      },
    ],
  },
  "coco-6": {
    ...coco,
    href: "https://arxiv.org/pdf/1405.0312v3#page=8",
    label: "8쪽, 그림 6",
    panels: [
      {
        image: coco6,
        width: 1686,
        height: 1755,
        alt: "사람, 개, 소, 기차, 자동차, 오토바이, 의자, 소파, 병의 아홉 행에 각각 여섯 장의 사진이 있습니다. 각 사진에서 해당 물체의 영역에 색을 입혔습니다.",
      },
    ],
  },
  "wiki-pinhole": {
    authors: "KYN, N3bulous",
    title: "Pinhole.svg",
    publication: "Wikimedia Commons, 2007",
    href: "https://commons.wikimedia.org/wiki/File:Pinhole.svg",
    label: "핀홀 뒤쪽의 실제 영상면",
    license: {
      name: "CC0 1.0",
      href: "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    note: "원본 SVG를 흰 배경의 WebP로 변환했습니다.",
    panels: [
      {
        image: wikiPinhole,
        width: 1400,
        height: 986,
        alt: "오른쪽 위의 점 P에서 나온 빛이 핀홀 O를 지나 왼쪽 아래의 실제 영상면 위 점 Q에 닿습니다.",
      },
    ],
  },
  "wiki-epipolar": {
    authors: "Arne Nordmann (norro)",
    title: "Epipolar geometry.svg",
    publication: "Wikimedia Commons, 2007",
    href: "https://commons.wikimedia.org/wiki/File:Epipolar_geometry.svg",
    label: "두 카메라의 가상 영상면과 epipolar line",
    license: {
      name: "CC BY-SA 3.0",
      href: "https://creativecommons.org/licenses/by-sa/3.0/",
    },
    note: "원본 SVG를 흰 배경의 WebP로 변환했습니다.",
    panels: [
      {
        image: wikiEpipolar,
        width: 1400,
        height: 933,
        alt: "왼쪽 카메라에서 한 점으로 보이는 X, X₁, X₂, X₃가 오른쪽 가상 영상면에서는 epipole을 지나는 빨간 직선 위의 서로 다른 네 점으로 보입니다.",
      },
    ],
  },
} satisfies Record<string, FigureEntry>

export type FigureNumber = keyof typeof figures
