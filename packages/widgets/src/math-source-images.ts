import planes from "./math-source-assets/math-source-Linear_subspaces_with_shading.png"
import vectorNorms from "./math-source-assets/math-source-Vector_norms2.png"
import cylinderComponents from "./math-source-assets/math-source-4632.png"
import cylinderBelow from "./math-source-assets/math-source-4633.png"
import cylinderSurfaces from "./math-source-assets/math-source-3539.jpg"
import sphereComponents from "./math-source-assets/math-source-3549.jpg"
import sphereExample from "./math-source-assets/math-source-8985.png"
import sphereSurfaces from "./math-source-assets/math-source-3550.jpg"
import polarQuadrant from "./math-source-assets/math-source-8927.png"
import bowlSlice from "./math-source-assets/math-source-3608.png"
import jacobianPatch from "./math-source-assets/math-source-5092.jpg"
import jacobianSector from "./math-source-assets/math-source-5095.png"
import gimbal from "./math-source-assets/math-source-Gimbal_lock.png"
import triangleArcs from "./math-source-assets/math-source-Spherical_trigonometry_basic_triangle.png"
import triangleVectors from "./math-source-assets/math-source-Spherical_trigonometry_vectors.png"
import trianglePolar from "./math-source-assets/math-source-Spherical_trigonometry_polar_triangle.png"
import divergence from "./math-source-assets/math-source-Definition_of_divergence.png"
import vectorSum from "./math-source-assets/math-source-Vector_addition3.png"
import vectorAxes from "./math-source-assets/math-source-Vector_components.png"
import vectorBasis from "./math-source-assets/math-source-Vector_components_and_base_change.png"
import covariance from "./math-source-assets/math-source-Covariance_trends.png"
const byNcSa4 = {
  name: "CC BY-NC-SA 4.0",
  href: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
}
const byNcSa = {
  name: "CC BY-NC-SA",
  href: "https://creativecommons.org/licenses/by-nc-sa/",
}
const byNc3 = {
  name: "CC BY-NC 3.0",
  href: "https://creativecommons.org/licenses/by-nc/3.0/",
}
const bySa3 = {
  name: "CC BY-SA 3.0",
  href: "https://creativecommons.org/licenses/by-sa/3.0/",
}
const bySa4 = {
  name: "CC BY-SA 4.0",
  href: "https://creativecommons.org/licenses/by-sa/4.0/",
}
const cc0 = {
  name: "CC0 1.0",
  href: "https://creativecommons.org/publicdomain/zero/1.0/",
}
const openStaxAuthor = "Gilbert Strang, Edwin Herman 외, OpenStax"
const openStaxPage =
  "https://math.libretexts.org/Bookshelves/Calculus/Calculus_%28OpenStax%29/12%3A_Vectors_in_Space/12.07%3A_Cylindrical_and_Spherical_Coordinates"
const monroe = "LibreTexts, Monroe Community College"
const monroePage =
  "https://math.libretexts.org/Courses/Monroe_Community_College/MTH_212_Calculus_III/Chapter_14%3A_Multiple_Integration/14.7%3A_Change_of_Variables_in_Multiple_Integrals_(Jacobians)"
export const mathImages = {
  "three-planes": {
    image: planes,
    width: 975,
    height: 708,
    author: "Alksentrs (Jakob.scholbach의 Linearsubspace.svg 기반)",
    source: "Wikimedia Commons, Linear subspaces with shading",
    href: "https://commons.wikimedia.org/wiki/File:Linear_subspaces_with_shading.svg",
    license: bySa3,
    alt: "초록색과 노란색 두 평면의 교선이 파란 직선입니다. 회색 평면은 이 직선과 한 점에서 만납니다.",
    guide:
      "두 평면이 만나는 파란 선을 따라가세요. 회색 평면까지 지나는 한 점이 세 식을 모두 만족합니다.",
    converted: true,
  },
  "vector-norms": {
    image: vectorNorms,
    width: 750,
    height: 779,
    author: "Jakob.scholbach",
    source: "Wikimedia Commons, Vector norms2",
    href: "https://commons.wikimedia.org/wiki/File:Vector_norms2.svg",
    license: bySa3,
    converted: true,
    alt: "원점에서 길이가 1인 점들은 1-노름에서는 마름모, 2-노름에서는 원, 무한대 노름에서는 정사각형을 이룹니다.",
    guide:
      "세 굵은 선이 만나는 점 네 개를 찾으세요. 한 성분이 0이면 세 길이가 같습니다.",
  },
  "cylinder-components": {
    image: cylinderComponents,
    width: 427,
    height: 421,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.1",
    href: openStaxPage,
    license: byNcSa4,
    alt: "점 P에서 수직으로 내린 점과 원점을 이으면 수평면에 빗변 길이가 r인 직각삼각형이 생깁니다.",
    guide:
      "점선이 바닥에 닿는 곳이 실습의 Q입니다. 파란 삼각형에서 각 θ에 붙은 변은 x, 맞은편 변은 y입니다.",
    converted: false,
  },
  "cylinder-below": {
    image: cylinderBelow,
    width: 485,
    height: 349,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.5",
    href: openStaxPage,
    license: byNcSa4,
    alt: "원점에서 반시계 방향으로 120° 돌고 4만큼 나간 뒤 아래로 2만큼 내린 점입니다.",
    guide:
      "검은 점에서 파란 선을 거슬러 올라가면 반지름을 재는 수평면에 닿습니다.",
    converted: false,
  },
  "cylinder-surfaces": {
    image: cylinderSurfaces,
    width: 712,
    height: 262,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.4",
    href: openStaxPage,
    license: byNcSa4,
    alt: "왼쪽부터 반지름을 고정한 원기둥 옆면, 각도를 고정한 반평면, 높이를 고정한 수평면입니다.",
    guide:
      "(b)에서는 축의 한쪽만 채워집니다. 반대쪽으로 가려면 각도를 180° 바꿔야 합니다.",
    converted: false,
  },
  "sphere-components": {
    image: sphereComponents,
    width: 437,
    height: 457,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.10",
    href: openStaxPage + "#Spherical_Coordinates",
    license: byNcSa4,
    alt: "원점과 P를 잇는 파란 빗변의 길이는 ρ입니다. 수평 성분 r과 수직 성분 z가 직각을 이룹니다.",
    guide:
      "위쪽 축과 빗변 사이의 각 φ를 먼저 찾습니다. φ가 0이면 빗변 전체가 높이입니다.",
    converted: false,
  },
  "sphere-example": {
    image: sphereExample,
    width: 588,
    height: 468,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.12",
    href: openStaxPage + "#Spherical_Coordinates",
    license: byNcSa4,
    alt: "원점에서 8만큼 떨어진 점의 방위각은 π/3, 극각은 π/6입니다. 수평 반지름은 4입니다.",
    guide:
      "세로 단면에서 가장 긴 변은 8입니다. 그 절반인 4가 수평면에 남습니다.",
    converted: false,
  },
  "sphere-surfaces": {
    image: sphereSurfaces,
    width: 623,
    height: 262,
    author: openStaxAuthor,
    source: "LibreTexts, Calculus 12.7절 그림 12.7.11",
    href: openStaxPage + "#Spherical_Coordinates",
    license: byNcSa4,
    alt: "왼쪽부터 거리 ρ를 고정한 구면, 방위각 θ를 고정한 반평면, 극각 φ를 고정한 원뿔 옆면입니다.",
    guide:
      "(a)와 (c)에서 수평면으로 자른 단면을 상상해 보세요. 원뿔은 꼭짓점에서 멀어질수록 단면이 커집니다.",
    converted: false,
  },
  "polar-quadrant": {
    image: polarQuadrant,
    width: 619,
    height: 330,
    author:
      "Gregory Hartman, Troy Siemers, Dimplekumar Chalishajar, Brian Heinold",
    source: "LibreTexts, APEX Calculus 3e 그림 9.4.4",
    href: "https://math.libretexts.org/Bookshelves/Calculus/Calculus_3e_%28Apex%29/09%3A_Curves_in_the_Plane/9.04%3A_Introduction_to_Polar_Coordinates#Polar_to_Rectangular_Conversion",
    license: byNc3,
    alt: "극좌표 격자 위 두 점을 직교좌표 격자 위에도 표시했습니다. 점 (−1, 1)은 왼쪽 위에 있습니다.",
    guide:
      "(b)의 점 (−1, 1)을 보세요. 오른쪽 아래를 향하는 −45°에 반 바퀴를 더해야 이 점을 가리킵니다.",
    converted: false,
  },
  "bowl-slice": {
    image: bowlSlice,
    width: 626,
    height: 428,
    author: "David Guichard",
    source: "LibreTexts, Calculus 14.3절 그림 2",
    href: "https://math.libretexts.org/Bookshelves/Calculus/Calculus_(Guichard)/14%3A_Partial_Differentiation/14.03%3A_Partial_Differentiation",
    license: byNcSa4,
    alt: "왼쪽의 포물면을 y=2에서 자른 단면이 오른쪽의 붉은 포물선입니다.",
    guide:
      "오른쪽에서 가장 낮은 점의 높이는 4입니다. 그 왼쪽에서는 오른쪽으로 갈수록 높이가 낮아집니다.",
    converted: false,
  },
  "jacobian-patch": {
    image: jacobianPatch,
    width: 765,
    height: 251,
    author: monroe,
    source: "MTH 212 14.7절 그림 4",
    href: monroePage + "#Jacobians-2615",
    license: byNcSa,
    alt: "왼쪽의 작은 직사각형 S를 변환 T로 옮기면 오른쪽의 네 변이 휜 영역 R이 됩니다.",
    guide:
      "두 검은 점이 서로 대응합니다. 실습에서는 왼쪽의 u와 v 자리에 두 joint의 각도가 들어갑니다.",
    converted: false,
  },
  "jacobian-sector": {
    image: jacobianSector,
    width: 715,
    height: 276,
    author: monroe,
    source: "MTH 212 14.7절 그림 2",
    href: monroePage + "#Planar_Transformations-2615",
    license: byNcSa,
    alt: "반지름과 각도를 축으로 쓴 직사각형이 오른쪽에서 사분원으로 바뀝니다. 작은 칸은 두 원호 사이의 부채꼴 조각으로 옮겨집니다.",
    guide:
      "왼쪽 세로축에서는 r이 0입니다. 그 축 위의 모든 점이 오른쪽의 원점 한 곳으로 갑니다.",
    converted: false,
  },
  gimbal: {
    image: gimbal,
    width: 780,
    height: 740,
    author: "MathsPoetry",
    source: "Wikimedia Commons, Gimbal lock",
    href: "https://commons.wikimedia.org/wiki/File:Gimbal_lock.png",
    license: bySa3,
    alt: "기수가 위로 향한 비행기를 감싼 고리 세 개 중 파란 고리와 초록 고리가 같은 평면에 놓입니다.",
    guide:
      "두 고리를 각각 돌려도 같은 축 둘레로 회전합니다. 세 고리로 만들 수 있는 순간 회전 방향이 줄어듭니다.",
    converted: false,
  },
  "triangle-arcs": {
    image: triangleArcs,
    width: 880,
    height: 880,
    author: "Peter Mercator",
    source: "Wikimedia Commons, Spherical trigonometry basic triangle",
    href: "https://commons.wikimedia.org/wiki/File:Spherical_trigonometry_basic_triangle.svg",
    license: bySa3,
    alt: "구면 삼각형의 꼭짓점 A, B, C와 마주 보는 호 a, b, c를 표시했습니다. 중심에서 각 호를 본 각도 같은 소문자로 적었습니다.",
    guide:
      "두 도시를 A와 B에, 북극을 C에 놓아 보세요. 비행 거리를 정하는 각은 구의 중심에 표시한 c입니다.",
    converted: true,
  },
  "triangle-vectors": {
    image: triangleVectors,
    width: 880,
    height: 876,
    author: "Peter Mercator",
    source: "Wikimedia Commons, Spherical trigonometry vectors",
    href: "https://commons.wikimedia.org/wiki/File:Spherical_trigonometry_vectors.svg",
    license: bySa3,
    alt: "A가 북극인 구에서 두 반지름이 B와 C로 뻗어 있습니다. 바닥에 내린 두 점은 M과 N입니다.",
    guide:
      "이 그림은 북극을 A라고 부릅니다. 따라서 두 반지름 사이의 각 a가 위 식의 c이고, 두 자오선 사이의 각 A가 위 식의 C입니다.",
    converted: true,
  },
  "triangle-polar": {
    image: trianglePolar,
    width: 880,
    height: 843,
    author: "Peter Mercator",
    source: "Wikimedia Commons, Spherical trigonometry polar triangle",
    href: "https://commons.wikimedia.org/wiki/File:Spherical_trigonometry_polar_triangle.svg",
    license: bySa3,
    alt: "검은 삼각형 ABC와 각 변의 극점을 이은 빨간 삼각형 A′B′C′입니다.",
    guide:
      "검은 변 BC를 적도로 보면 A′가 그 극점입니다. 빨간 변 B′C′의 중심각과 검은 꼭짓점 A의 내각을 더하면 180°입니다.",
    converted: true,
  },
  divergence: {
    image: divergence,
    width: 880,
    height: 758,
    author: "Chetvorno",
    source: "Wikimedia Commons, Definition of divergence",
    href: "https://commons.wikimedia.org/wiki/File:Definition_of_divergence.svg",
    license: cc0,
    alt: "점 x를 감싼 영역 V₁, V₂, V₃가 안으로 갈수록 작아집니다. 붉은 화살표는 벡터장 F를 나타냅니다.",
    guide:
      "각 경계에서 밖으로 흐르는 양에서 안으로 흐르는 양을 빼고 부피로 나눕니다. 평면에서는 넓이로 나눕니다.",
    converted: true,
  },
  "vector-sum": {
    image: vectorSum,
    width: 880,
    height: 363,
    author: "Jakob.scholbach",
    source: "Wikimedia Commons, Vector addition3",
    href: "https://commons.wikimedia.org/wiki/File:Vector_addition3.svg",
    license: bySa3,
    alt: "두 벡터 v와 w가 만드는 평행사변형의 대각선이 합벡터 v+w입니다.",
    guide:
      "파란 화살표 끝에 빨간 화살표를 평행하게 옮겨 붙이면 검은 화살표의 끝에 닿습니다.",
    converted: true,
  },
  "vector-axes": {
    image: vectorAxes,
    width: 880,
    height: 690,
    author: "Jakob.scholbach",
    source: "Wikimedia Commons, Vector components",
    href: "https://commons.wikimedia.org/wiki/File:Vector_components.svg",
    license: bySa3,
    alt: "평면의 화살표 v의 끝에서 각 축으로 내린 점선이 성분 x와 y를 정합니다.",
    guide:
      "이 그림의 두 축은 서로 수직입니다. 가로축의 한 칸을 늘리면 같은 점까지 가는 데 필요한 가로 칸 수가 줄어듭니다.",
    converted: true,
  },
  "vector-basis": {
    image: vectorBasis,
    width: 880,
    height: 863,
    author: "Jakob.scholbach",
    source: "Wikimedia Commons, Vector components and base change",
    href: "https://commons.wikimedia.org/wiki/File:Vector_components_and_base_change.svg",
    license: bySa3,
    alt: "같은 벡터 v를 검은 기저 e₁, e₂와 비스듬한 빨간 기저 f₁, f₂로 나타냈습니다.",
    guide:
      "붉은 선은 새 기저와 나란합니다. 실습은 이보다 단순하게 축 방향을 유지하고 가로 눈금의 길이만 바꿉니다.",
    converted: true,
  },
  covariance: {
    image: covariance,
    width: 420,
    height: 1260,
    author: "Cmglee",
    source: "Wikimedia Commons, Covariance trends",
    href: "https://commons.wikimedia.org/wiki/File:Covariance_trends.svg",
    license: bySa4,
    alt: "위에서부터 두 변수가 반대로 움직이는 점구름, 공분산이 0에 가까운 점구름, 함께 커지는 점구름입니다.",
    guide:
      "표의 네 오차에서는 두 성분의 곱이 양수이거나 0입니다. 아래쪽 예처럼 공분산이 양수입니다.",
    converted: true,
  },
}
