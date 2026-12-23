"""Count Korean term variants in the terminology corpus.

- Variants of one concept are matched longest first with a single alternation, so a
  short variant (for example "자코비") is not counted again inside a longer one ("자코비안").
- Reads corpus.jsonl (crawl.py) and techrraforming.jsonl (tf_collect.py) next to this file.
  The corpora are not committed. A source that terms_counts.json counts but whose pages are
  not in the local corpora stops the run, unless --carry-over keeps its saved counts. That run
  leaves out a concept without saved counts: a new concept needs every corpus.
- The result backs content/lessons/glossary.md.

Usage: python count_terms.py [--carry-over]
Output: terms_counts.json and a printout sorted by total count.
"""
import argparse
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).parent
COUNTS = HERE / "terms_counts.json"

SOURCE_LABELS = {
    "robotics-tag": "ttlab #robotics",
    "robot-sw-engineer-exam": "WikiDocs 22010",
    "dl-computer-vision": "WikiDocs 6651",
    "python-ecosystem": "WikiDocs 14021",
    "dl-bible-representation-learning": "WikiDocs 9091",
    "book-5942": "WikiDocs 5942",
    "techrraforming": "Techrraforming",
    "deep-campus": "Deep Campus (pasus)",
    "gopigo-series": "pythonprogramming GoPiGo",
    "jinyongjeong-blog": "Jinyong Jeong blog",
}

CANDIDATES = {
    "forward kinematics": ["순기구학", "정기구학", "전방 기구학", "순방향 기구학", "포워드 키네마틱스"],
    "inverse kinematics": ["역기구학", "역방향 기구학", "인버스 키네마틱스"],
    "kinematics": ["기구학", "운동학", "키네마틱스"],
    "dynamics": ["동역학", "다이내믹스"],
    "position vector": ["위치 벡터", "위치벡터"],
    "vector component": ["성분"],
    "kinematic chain": ["기구학적 연쇄", "기구학적 체인", "키네마틱 체인", "운동 연쇄", "운동연쇄", "기구 연쇄",
                        "링크 체인"],
    "Jacobian": ["자코비안", "야코비안", "자코비", "야코비"],
    "degrees of freedom": ["자유도"],
    "configuration space": ["형상 공간", "형상공간", "구성 공간", "구성공간", "배위 공간", "컨피규레이션 공간", "C-space"],
    "task space": ["태스크 공간", "작업 공간", "작업공간"],
    "workspace": ["워크스페이스", "작업 영역", "도달 영역"],
    "joint space": ["관절 공간", "관절공간", "조인트 공간"],
    "joint": ["관절", "조인트"],
    "joint angle": ["관절 각도", "관절각", "조인트 각도"],
    "joint variable": ["관절 변수", "관절변수"],
    "joint coordinates": ["관절 좌표"],
    "revolute joint": ["회전 관절", "회전관절", "회전 조인트", "레볼루트"],
    "prismatic joint": ["직동 관절", "직동관절", "직선 관절", "선형 관절", "병진 관절", "프리즈매틱", "미끄럼 관절"],
    "link": ["링크"],
    "end-effector": ["엔드 이펙터", "엔드이펙터", "말단 장치", "끝단 장치", "말단부"],
    "manipulator": ["매니퓰레이터", "머니퓰레이터", "조작기"],
    "robot arm": ["로봇팔", "로봇 팔", "로봇 암", "로봇암"],
    "open chain": ["개방 사슬", "개방형 사슬", "개방 체인", "개방형 체인", "오픈 체인", "직렬 체인", "직렬형"],
    "home position": ["영 위치", "영위치", "홈 위치", "홈 포지션", "영점 자세", "초기 자세", "기준 자세", "제로 위치"],
    "coordinate frame": ["좌표계", "좌표 프레임"],
    "space frame": ["고정 좌표계", "공간 좌표계", "기준 좌표계", "월드 좌표계", "베이스 좌표계", "전역 좌표계"],
    "body frame": ["물체 좌표계", "바디 좌표계", "몸체 좌표계", "물체 고정 좌표계"],
    "rigid body": ["강체"],
    "rotation matrix": ["회전 행렬", "회전행렬"],
    "homogeneous transformation matrix": ["동차변환행렬", "동차 변환 행렬", "동차변환 행렬", "동차 변환행렬", "균질 변환 행렬"],
    "homogeneous transformation": ["동차 변환", "동차변환", "균질 변환"],
    "homogeneous coordinates": ["동차 좌표", "동차좌표"],
    "transformation matrix": ["변환 행렬", "변환행렬"],
    "matrix exponential": ["행렬 지수", "지수 행렬", "행렬지수"],
    "screw axis": ["스크루 축", "스크류 축", "나선 축", "나사 축"],
    "screw motion": ["스크루 운동", "스크류 운동", "나선 운동"],
    "pitch (screw)": ["피치"],
    "twist": ["트위스트"],
    "wrench": ["렌치"],
    "product of exponentials": ["지수 곱", "지수곱", "PoE"],
    "Denavit-Hartenberg": ["DH 파라미터", "D-H 파라미터", "DH 매개변수", "D-H 매개변수", "DH 표기", "데나비트"],
    "singularity": ["특이점", "특이 자세", "특이자세", "특이형상"],
    "trajectory": ["궤적", "궤도"],
    "path planning": ["경로 계획", "경로계획", "경로 탐색"],
    "motion planning": ["모션 계획", "동작 계획", "운동 계획", "모션 플래닝"],
    "localization": ["위치 추정", "위치추정", "로컬라이제이션"],
    "SLAM": ["SLAM", "동시적 위치 추정", "동시 위치 추정"],
    "odometry": ["오도메트리", "주행 거리 측정", "주행거리계"],
    "Kalman filter": ["칼만 필터", "칼만필터", "칼먼 필터"],
    "particle filter": ["파티클 필터", "입자 필터"],
    "feedback control": ["피드백 제어", "되먹임 제어"],
    "actuator": ["액추에이터", "액츄에이터", "구동기"],
    "encoder": ["엔코더", "인코더"],
    "servo motor": ["서보 모터", "서보모터"],
    "pose": ["포즈", "자세"],
    "orientation": ["방향", "배향", "방위"],
    "point cloud": ["포인트 클라우드", "점군"],
    "convolution": ["합성곱", "컨볼루션", "콘볼루션"],
    "object detection": ["객체 탐지", "객체 검출", "물체 검출", "물체 탐지"],
    "semantic segmentation": ["의미론적 분할", "시맨틱 세그멘테이션", "의미 분할"],
    "feature map": ["특징 맵", "특성 맵", "피처 맵"],
    "representation learning": ["표현 학습", "표현학습"],
    "backpropagation": ["역전파"],
    "gradient descent": ["경사 하강법", "경사하강법", "기울기 하강법"],
    "loss function": ["손실 함수", "손실함수", "비용 함수"],
    "overfitting": ["과적합", "과대적합"],
    "activation function": ["활성화 함수", "활성 함수"],
    "reinforcement learning": ["강화 학습", "강화학습"],
    "imitation learning": ["모방 학습", "모방학습"],
    "simulation": ["시뮬레이션", "모의실험"],
    # Lesson 2 (matrix exponential, Modern Robotics 3.2.3 and 3.3.3)
    "exponential coordinates": ["지수 좌표", "지수좌표"],
    "skew-symmetric matrix": ["반대칭 행렬", "반대칭행렬", "왜대칭 행렬", "왜대칭행렬", "교대 행렬", "교대행렬",
                              "스큐 대칭 행렬", "스큐 대칭", "반대칭", "왜대칭"],
    "Rodrigues' formula": ["로드리게스의 회전 공식", "로드리게스 회전 공식", "로드리게스 공식", "로드리게스",
                           "로드리게즈", "로드리그"],
    "angular velocity": ["각속도"],
    "linear velocity": ["선속도", "직선 속도", "병진 속도"],
    "identity matrix": ["단위행렬", "단위 행렬", "항등행렬", "항등 행렬"],
    "unit vector": ["단위 벡터", "단위벡터"],
    "differential equation": ["미분방정식", "미분 방정식"],
    "series expansion": ["급수 전개", "급수전개", "테일러 급수", "테일러 전개", "테일러급수", "멱급수"],
    "partial sum": ["부분합", "부분 합"],
    "matrix logarithm": ["행렬 로그", "행렬로그", "로그 사상", "로그사상"],
    "exponential map": ["지수 사상", "지수사상", "지수 맵"],
    "axis-angle": ["축-각", "축각 표현", "angle-axis", "axis-angle", "회전 벡터", "회전벡터"],
    "rotation axis": ["회전축", "회전 축"],
    "translation": ["병진 운동", "병진운동", "병진", "평행 이동", "평행이동"],
    "helix": ["나선", "헬릭스"],
    "cross product": ["외적", "벡터곱", "벡터 곱", "크로스 곱"],
    "trace": ["대각합", "트레이스"],
    "determinant": ["행렬식"],
    "transpose": ["전치 행렬", "전치행렬", "전치"],
    # Lessons 5 and 6 (configuration space topology, Modern Robotics 2.3.1; grid search, 10.2 and 10.4)
    "topology (of a space or map)": ["위상수학", "위상 수학", "위상 공간", "위상공간", "위상 지도", "위상지도", "위상적",
                                     "토폴로지"],
    "phase (any use of 위상)": ["위상"],
    "topologically equivalent": ["위상동형", "위상 동형", "위상적으로 동등", "위상적으로 같", "동상"],
    "torus": ["토러스", "원환면", "도넛"],
    "sphere (surface)": ["구면"],
    "manifold": ["다양체", "매니폴드"],
    "Cartesian product": ["데카르트 곱", "카테시안 곱", "곱집합", "직곱"],
    "C-obstacle": ["형상 공간 장애물", "형상공간 장애물", "C-장애물", "C-obstacle", "장애물 영역"],
    "free space": ["자유 공간", "자유공간", "자유 영역"],
    "connected component": ["연결 성분", "연결성분", "연결 요소", "연결요소"],
    "implicit representation": ["암시적 표현", "암묵적 표현", "음함수 표현", "음함수"],
    "explicit parametrization": ["명시적 표현", "명시적 매개변수", "매개변수화"],
    "heuristic": ["휴리스틱", "발견법", "어림법", "경험적 방법"],
    "admissible heuristic": ["허용 가능한 휴리스틱", "허용 가능", "허용적", "admissible"],
    "distance transform": ["거리 변환", "거리변환"],
    "metric space": ["거리 공간", "거리공간", "메트릭 공간", "계량 공간"],
    "distance function (metric)": ["거리 함수", "거리함수", "메트릭"],
    "triangle inequality": ["삼각 부등식", "삼각부등식"],
    "Euclidean distance": ["유클리드 거리", "유클리디안 거리", "유클리드거리"],
    "Manhattan distance": ["맨해튼 거리", "맨하탄 거리", "맨해튼", "맨하탄", "택시 거리"],
    "Chebyshev distance": ["체비쇼프 거리", "체비셰프 거리", "체스판 거리", "체커보드 거리"],
    "octile distance": ["옥타일 거리", "옥타일"],
    "4-/8-connected grid": ["4방향", "8방향", "4-연결", "8-연결", "4연결", "8연결", "4-이웃", "8-이웃"],
    "graph search": ["그래프 탐색", "그래프 검색"],
    "A* search": ["A* 알고리즘", "A* 탐색", "에이스타"],
    "Dijkstra's algorithm": ["다익스트라", "데이크스트라"],
    "breadth-first search": ["너비 우선 탐색", "넓이 우선 탐색", "폭 우선 탐색", "BFS"],
    "grid": ["격자", "그리드"],
    "node (graph)": ["노드", "정점"],
    "edge (graph)": ["간선", "에지", "엣지"],
    "neighbor": ["이웃", "인접"],
    "wavefront": ["웨이브프론트", "파면", "wavefront"],
    "occupancy grid": ["점유 격자", "점유 그리드", "점유격자"],
    "cost-to-go": ["남은 비용", "잔여 비용", "cost-to-go"],
    "resolution complete": ["해상도 완전", "분해능 완전"],
    # Lesson 7 (friction cone, Modern Robotics 12.2.1)
    "friction cone": ["마찰 원뿔", "마찰원뿔", "마찰뿔", "마찰 원추", "마찰원추", "마찰 콘", "마찰콘", "friction cone"],
    "friction coefficient": ["마찰 계수", "마찰계수"],
    "friction angle": ["마찰각", "마찰 각"],
    "static friction": ["정지 마찰", "정지마찰", "정마찰"],
    "kinetic friction": ["운동 마찰", "운동마찰", "동마찰", "미끄럼 마찰", "미끄럼마찰"],
    "Coulomb friction": ["쿨롱 마찰", "쿨롱마찰", "쿨롬 마찰", "쿨롱", "쿨롬"],
    "friction force": ["마찰력"],
    "friction (any use of 마찰)": ["마찰"],
    "normal force": ["수직 항력", "수직항력", "법선력", "법선 방향 힘", "법선 힘", "수직력"],
    "tangential force": ["접선력", "접선 방향 힘", "접선 힘"],
    "normal (any use of 법선)": ["법선"],
    "tangent (any use of 접선)": ["접선"],
    "contact force": ["접촉력", "접촉 힘"],
    "contact point": ["접촉점", "접촉 지점"],
    "contact (any use of 접촉)": ["접촉"],
    "slip": ["미끄러짐", "미끄럼", "슬립"],
    "stick": ["고착", "스틱"],
    "grasp": ["파지", "그래스프", "그래스핑", "움켜쥐"],
    "gripper": ["그리퍼"],
    "force closure": ["포스 클로저", "힘 닫힘", "힘 폐쇄", "힘 구속", "force closure"],
    "form closure": ["폼 클로저", "형태 닫힘", "형태 폐쇄", "형상 구속", "form closure"],
    "wrench space": ["렌치 공간", "wrench space"],
    "convex hull": ["볼록 껍질", "볼록껍질", "컨벡스 헐", "볼록 포", "convex hull"],
    "positive span": ["양의 스팬", "positive span"],
    "grasp quality": ["파지 품질", "파지품질", "grasp quality"],
    "grasp matrix": ["파지 행렬", "파지행렬", "grasp matrix"],
    "disturbance": ["외란", "disturbance"],
    "convex (any use of 볼록)": ["볼록"],
    "cone": ["원뿔", "원추"],
    "pyramid": ["피라미드", "각뿔"],
    "polyhedron": ["다면체"],
    "moment (of a force)": ["모멘트"],
    "torque": ["토크"],
    "inclined plane": ["경사면", "빗면"],
    "linear programming": ["선형 계획법", "선형계획법", "선형 계획", "선형계획", "선형 프로그래밍"],
    "inverted pendulum": ["도립진자", "도립 진자", "역진자", "역 진자", "거꾸로 된 진자", "inverted pendulum", "Inverted Pendulum"],
    "state feedback": ["상태 피드백", "상태피드백", "상태 되먹임", "상태 궤환", "state feedback"],
    "closed loop": ["폐루프", "폐 루프", "닫힌 루프", "닫힌 고리", "closed loop", "closed-loop"],
    "linearization": ["선형화", "선형 근사", "선형근사", "linearization"],
    "eigenvalue": ["고유값", "고윳값", "고유치", "eigenvalue"],
    "eigenvector": ["고유벡터", "고유 벡터", "eigenvector"],
    "costate": ["코스테이트", "공변수", "costate", "co-state"],
    "Riccati equation": ["Riccati 방정식", "리카티 방정식", "리카티방정식", "Riccati equation"],
    "Lyapunov equation": ["Lyapunov 방정식", "리아푸노프 방정식", "랴푸노프 방정식", "Lyapunov equation"],
    "Hamiltonian": ["해밀토니안", "해밀턴 함수", "해밀토니언", "Hamiltonian"],
    "Kalman gain": ["칼만 이득", "칼만 게인", "칼만이득", "칼만게인", "Kalman gain", "Kalman Gain"],
    "separation principle": ["분리 원리", "분리원리", "분리 정리", "분리정리", "separation principle"],
    "linear quadratic Gaussian": ["선형 이차 가우스", "선형 이차 가우시안", "선형 2차 가우시안", "LQG", "linear quadratic Gaussian"],
    "robust control": ["강인 제어", "강인제어", "강건 제어", "강건제어", "로버스트 제어", "robust control"],
    "zero of a function": ["영점", "함수의 영점", "함수의 근", "zero of a function", "zero crossing", "영교차", "영 교차"],
    "Bessel function": ["베셀 함수", "베셀함수", "Bessel 함수", "Bessel function", "베쎌 함수", "베쎌함수", "bessel function"],
    # Request 81: Lagrangian and Hamiltonian mechanics (Modern Robotics 8.1), Eulerian paths,
    # Lagrangian and Eulerian descriptions of a flow, CHOMP (Modern Robotics 10.7).
    "Lagrangian": ["라그랑지안", "라그랑주 함수", "라그랑주안", "라그랑지언", "라그랑쥐안", "Lagrangian"],
    "Lagrangian mechanics": ["라그랑주 역학", "라그랑지안 역학", "라그랑지 역학", "라그랑쥬 역학", "Lagrangian mechanics"],
    "Lagrangian formulation": ["라그랑주 방법", "라그랑지안 방법", "라그랑주 공식", "라그랑지안 공식", "라그랑주 접근",
                               "Lagrangian formulation"],
    "Euler-Lagrange equation": ["오일러-라그랑주 방정식", "오일러–라그랑주 방정식", "오일러 라그랑주 방정식", "오일러-라그랑지 방정식",
                                "오일러-라그랑주", "라그랑주 방정식", "Euler-Lagrange"],
    "Newton-Euler": ["뉴턴-오일러", "뉴턴–오일러", "뉴턴 오일러", "뉴튼-오일러", "Newton-Euler"],
    "Lagrange multiplier": ["라그랑주 승수법", "라그랑주 승수", "라그랑지 승수", "라그랑주 곱수", "라그랑지 곱수", "라그랑지안 승수", "Lagrange multiplier"],
    "generalized coordinates": ["일반화 좌표", "일반화된 좌표", "일반 좌표", "generalized coordinate"],
    "generalized force": ["일반화 힘", "일반화된 힘", "일반화력", "generalized force"],
    "generalized momentum": ["일반화 운동량", "일반화된 운동량", "켤레 운동량", "공액 운동량", "정준 운동량", "conjugate momentum",
                             "generalized momentum"],
    "momentum": ["운동량", "모멘텀"],
    "kinetic energy": ["운동 에너지", "운동에너지", "kinetic energy"],
    "potential energy": ["위치 에너지", "위치에너지", "퍼텐셜 에너지", "퍼텐셜에너지", "포텐셜 에너지", "포텐셜에너지", "잠재 에너지",
                         "potential energy"],
    "action (mechanics)": ["작용량", "작용 적분", "작용 범함수", "action integral"],
    "principle of least action": ["최소 작용의 원리", "최소작용의 원리", "최소 작용 원리", "정상 작용의 원리", "해밀턴의 원리", "해밀턴 원리",
                                  "least action"],
    "calculus of variations": ["변분법", "변분 계산", "calculus of variations"],
    "variation (any use of 변분)": ["변분"],
    "functional": ["범함수"],
    "constraint": ["제약 조건", "제약조건", "구속 조건", "구속조건", "제약식"],
    "holonomic": ["홀로노믹", "홀로노미", "holonomic"],
    "nonholonomic": ["비홀로노믹", "논홀로노믹", "nonholonomic", "non-holonomic"],
    "mass matrix": ["질량 행렬", "질량행렬", "관성 행렬", "관성행렬", "mass matrix", "inertia matrix"],
    "moment of inertia": ["관성 모멘트", "관성모멘트", "moment of inertia"],
    "Coriolis": ["코리올리스", "코리올리", "Coriolis"],
    "centripetal": ["구심력", "구심", "centripetal"],
    "centrifugal": ["원심력", "원심", "centrifugal"],
    "gravity": ["중력"],
    "equations of motion": ["운동 방정식", "운동방정식", "equations of motion", "equation of motion"],
    "pendulum (any use of 진자)": ["진자", "pendulum"],
    "double pendulum": ["이중 진자", "이중진자", "double pendulum"],
    "conservation law": ["보존 법칙", "보존법칙", "보존량", "conservation law"],
    "energy conservation": ["에너지 보존", "energy conservation", "conservation of energy"],
    "symmetry": ["대칭성"],
    "cyclic coordinate": ["순환 좌표", "무시 가능한 좌표", "cyclic coordinate", "ignorable coordinate"],
    "Noether's theorem": ["뇌터 정리", "뇌터의 정리", "Noether"],
    "Hamiltonian mechanics": ["해밀턴 역학", "해밀토니안 역학", "해밀톤 역학", "Hamiltonian mechanics"],
    "Hamilton's equations": ["해밀턴 방정식", "해밀턴의 방정식", "해밀턴 운동 방정식", "정준 방정식", "Hamilton's equations"],
    # 위상 공간 may render phase space or topological space; the "topology" row counts it, so read its contexts.
    "phase space": ["상공간", "phase space"],
    "phase portrait": ["위상 초상", "위상초상", "위상 궤적", "위상 평면", "위상평면", "phase portrait", "phase plane"],
    "Legendre transformation": ["르장드르 변환", "르장드르변환", "레전드르 변환", "Legendre transform"],
    "canonical": ["정준", "canonical"],
    "symplectic": ["심플렉틱", "symplectic"],
    "Liouville's theorem": ["리우빌", "Liouville"],
    "Poisson bracket": ["푸아송 괄호", "포아송 괄호", "Poisson bracket"],
    "numerical integration": ["수치 적분", "수치적분", "numerical integration"],
    "Euler method": ["오일러 방법", "오일러법", "오일러 적분", "Euler method", "Euler integration"],
    "Runge-Kutta": ["룽게-쿠타", "룽게쿠타", "룽게 쿠타", "Runge-Kutta"],
    "graph theory": ["그래프 이론", "그래프이론", "graph theory"],
    "vertex (graph)": ["꼭짓점", "꼭지점", "정점", "vertex"],
    "degree (any use of 차수)": ["차수"],
    "Eulerian path": ["오일러 경로", "오일러 트레일", "오일러 길", "한붓그리기", "한 붓 그리기", "Eulerian path", "Euler path"],
    "Eulerian circuit": ["오일러 회로", "오일러 순환", "오일러 사이클", "Eulerian circuit", "Euler circuit"],
    "Hamiltonian path": ["해밀턴 경로", "해밀토니안 경로", "해밀턴 길", "Hamiltonian path"],
    "Hamiltonian cycle": ["해밀턴 회로", "해밀턴 순환", "해밀턴 사이클", "해밀토니안 사이클", "Hamiltonian cycle", "Hamiltonian circuit"],
    "bridges of Königsberg": ["쾨니히스베르크", "쾨니스베르크", "Königsberg"],
    "traveling salesman problem": ["순회 외판원 문제", "외판원 문제", "순회외판원", "방문 판매원 문제", "TSP", "traveling salesman"],
    "Chinese postman problem": ["중국인 우체부 문제", "중국 우체부 문제", "우체부 문제", "Chinese postman", "route inspection"],
    "coverage path planning": ["커버리지 경로 계획", "커버리지 플래닝", "커버리지", "영역 덮기", "coverage path"],
    "connected graph": ["연결 그래프", "연결그래프", "connected graph"],
    "directed graph": ["방향 그래프", "유향 그래프", "directed graph"],
    "flow field": ["유동장", "흐름장", "유동", "flow field"],
    "fluid": ["유체"],
    "fluid mechanics": ["유체역학", "유체 역학"],
    "Lagrangian description of a flow": ["라그랑주 관점", "라그랑주 기술", "라그랑지안 관점", "라그랑지안 기술", "라그랑주 묘사"],
    "Eulerian description of a flow": ["오일러 관점", "오일러 기술", "오일러리안", "오일러 묘사", "Eulerian"],
    "material derivative": ["물질 도함수", "물질도함수", "물질 미분", "물질미분", "전미분", "material derivative"],
    "pathline": ["유적선", "pathline"],
    "streakline": ["유맥선", "streakline"],
    "velocity field": ["속도장", "속도 장", "velocity field"],
    "vector field": ["벡터장", "벡터 장", "vector field"],
    "trajectory optimization": ["궤적 최적화", "궤도 최적화", "경로 최적화", "trajectory optimization"],
    "CHOMP": ["CHOMP"],
    "STOMP": ["STOMP"],
    "MoveIt": ["MoveIt", "무브잇"],
    "signed distance field": ["부호 거리장", "부호 있는 거리장", "부호화 거리장", "부호 거리 필드", "부호 있는 거리 필드", "부호 거리 함수",
                              "부호 있는 거리 함수", "SDF", "signed distance"],
    "distance field": ["거리장", "거리 필드", "distance field"],
    "smoothness": ["부드러움", "매끄러움", "평활도", "평활성", "smoothness"],
    "smooth": ["매끄러운", "부드러운"],
    "obstacle cost": ["장애물 비용", "충돌 비용", "obstacle cost"],
    "objective function": ["목적 함수", "목적함수", "objective function"],
    "covariant": ["공변", "covariant"],
    "Riemannian metric": ["리만 계량", "리만 메트릭", "Riemannian metric"],
    "Hamiltonian Monte Carlo": ["해밀토니안 몬테카를로", "해밀턴 몬테카를로", "해밀토니안 몬테 카를로", "Hamiltonian Monte Carlo", "HMC"],
    "waypoint": ["웨이포인트", "경유점", "중간 지점", "waypoint"],
    "collision avoidance": ["충돌 회피", "충돌회피", "collision avoidance"],
    "collision checking": ["충돌 검사", "충돌 감지", "충돌 검출", "collision checking", "collision detection"],
    "local minimum": ["지역 최솟값", "국소 최솟값", "지역 최소값", "국소 최소값", "지역 최소점", "국소 최소점", "극소점", "국소 최적",
                      "지역 최적", "로컬 최소값", "지역 최소", "국소 최소", "극소값", "local minimum", "local minima"],
    "planner": ["플래너", "계획기", "planner"],
    "sampling-based planning": ["샘플링 기반", "표본 기반", "sampling-based"],
    "initial guess": ["초기 추정", "초깃값", "초기값", "initial guess"],
    "rollout": ["롤아웃", "롤 아웃", "rollout", "Rollout"],
    "sample (statistics)": ["표본", "샘플"],
    "thread": ["스레드", "쓰레드"],
    "temperature (softmax)": ["온도 파라미터", "온도 매개변수", "temperature", "온도"],
    "prediction horizon": ["예측 구간", "예측 지평", "예측 호라이즌", "예측 시계", "호라이즌", "prediction horizon", "horizon"],
    "weighted mean": ["가중 평균", "가중평균"],
    "episode": ["에피소드"],
    "reward": ["보상"],
    "quadrotor": ["쿼드로터", "쿼드콥터", "quadrotor", "드론"],
    "quadruped": ["사족 보행", "사족보행", "4족 보행", "4족보행", "네발", "네 발", "사족"],
    "thrust": ["추력"],
    "control period": ["제어 주기", "제어주기"],
    "latency": ["지연 시간", "지연시간", "레이턴시", "지연"],
    "hard constraint": ["경성 제약", "하드 제약", "강성 제약", "hard constraint"],
    "soft constraint": ["연성 제약", "소프트 제약", "soft constraint"],
    "reference trajectory": ["기준 궤적", "참조 궤적", "레퍼런스 궤적", "목표 궤적"],
    "topic (ROS)": ["토픽"],
    "message": ["메시지", "메세지"],
    "package": ["패키지"],
    "namespace": ["네임스페이스", "이름공간", "이름 공간", "namespace"],
    "remapping": ["리매핑", "리맵핑", "재매핑", "remapping"],
    "absolute path": ["절대 경로", "절대경로"],
    "relative path": ["상대 경로", "상대경로"],
    "slash": ["슬래시", "빗금"],
    "underscore": ["밑줄", "언더스코어"],
    "multicast": ["멀티캐스트", "multicast"],
    "unicast": ["유니캐스트", "unicast"],
    # Moving things without gripping them (Modern Robotics 12.3) and the physics engine Rapier
    "manipulation": ["매니퓰레이션", "머니퓰레이션", "물체 조작", "로봇 조작", "조작", "manipulation"],
    "nonprehensile manipulation": ["비파지", "nonprehensile", "non-prehensile"],
    "dynamic grasp": ["동적 파지", "dynamic grasp"],
    "contact mode": ["접촉 모드", "접촉 상태", "contact mode"],
    "quasistatic": ["준정적", "준정역학", "의사 정적", "유사 정적", "quasi-static", "quasistatic"],
    "static equilibrium": ["정적 평형", "정역학적 평형", "힘의 평형", "힘 평형", "평형 상태", "static equilibrium"],
    "equilibrium point": ["평형점", "equilibrium point"],
    "equilibrium (any use of 평형)": ["평형"],
    "inertial force": ["관성력", "관성 힘", "겉보기 힘", "가상 힘", "가상력", "inertial force", "fictitious force"],
    "center of mass": ["질량 중심", "질량중심", "무게 중심", "무게중심", "center of mass", "center of gravity"],
    "acceleration": ["가속도"],
    "slip (contact)": ["미끄러", "미끄럼", "슬립", "slip"],
    "stick-slip": ["스틱 슬립", "스틱-슬립", "스틱슬립", "stick-slip"],
    "jamming": ["재밍", "jamming"],
    "wedging": ["쐐기", "wedging"],
    "peg-in-hole": ["펙인홀", "펙 인 홀", "페그", "peg-in-hole", "peg in hole"],
    "assembly": ["조립체", "조립품", "조립", "어셈블리", "assembly"],
    "arch": ["아치"],
    "keystone": ["이맛돌", "쐐기돌", "키스톤", "keystone"],
    "tray": ["쟁반", "트레이"],
    "serving robot": ["서빙 로봇", "서빙로봇", "serving robot"],
    "free-body diagram": ["자유 물체도", "자유물체도", "free-body diagram", "free body diagram"],
    "lever arm": ["모멘트 팔", "팔 길이", "레버 암", "lever arm", "moment arm"],
    "feasible": ["실행 가능", "실현 가능", "feasible"],
    "physics engine": ["물리 엔진", "물리엔진", "physics engine"],
    "physics simulation": ["물리 시뮬레이션", "물리 시뮬레이터", "physics simulation"],
    "collider": ["콜라이더", "충돌체", "충돌 형상", "충돌 모델", "collider", "collision shape", "collision geometry"],
    "kinematic body": ["키네마틱 바디", "kinematic body", "kinematic rigid body"],
    "penetration": ["관통", "침투", "penetration"],
    "solver": ["솔버", "풀이기", "solver"],
    "time step": ["시간 간격", "시간간격", "타임스텝", "타임 스텝", "시간 스텝", "시간 단계", "time step", "timestep"],
    "restitution": ["반발 계수", "반발계수", "복원 계수", "restitution"],
    # Triangles, trigonometric identities, spherical triangles and partial differential equations
    "law of sines": ["사인 법칙", "사인법칙", "law of sines", "sine rule"],
    "law of cosines": ["제2 코사인 법칙", "제이 코사인 법칙", "코사인 제2법칙", "코사인 법칙", "코사인법칙", "law of cosines", "cosine rule"],
    "law of tangents": ["탄젠트 법칙", "탄젠트법칙", "law of tangents"],
    "trigonometric function": ["삼각 함수", "삼각함수", "trigonometric function"],
    "inverse trigonometric function": ["역삼각 함수", "역삼각함수", "아크탄젠트", "아크코사인", "아크사인", "arctan", "arccos", "arcsin"],
    "atan2": ["atan2", "아크탄젠트2"],
    "trigonometric identity": ["삼각 항등식", "삼각함수 항등식", "삼각함수 공식", "삼각함수의 항등식", "trigonometric identit"],
    "angle sum formula": ["덧셈정리", "덧셈 정리", "덧셈 공식", "합차 공식", "angle sum"],
    "half-angle and double-angle formulas": ["반각 공식", "반각공식", "반각", "배각 공식", "배각공식", "배각", "half-angle", "double-angle"],
    "small-angle approximation": ["작은 각도 근사", "작은 각 근사", "소각 근사", "소각도 근사", "미소각 근사", "미소 각도", "미소각", "small-angle", "small angle"],
    "unit circle": ["단위원", "단위 원", "unit circle"],
    "radian": ["라디안", "radian"],
    "triangulation": ["삼각측량", "삼각 측량", "삼각화", "triangulation"],
    "trilateration": ["삼변측량", "삼변 측량", "다변측량", "다변 측량", "trilateration", "multilateration"],
    "bearing or azimuth": ["방위각", "방위", "bearing", "azimuth"],
    "heading": ["헤딩", "진행 방향", "진행방향", "기수 방향", "기수방위", "heading"],
    "yaw": ["요 각도", "요각", "요 각", "yaw"],
    "landmark": ["랜드마크", "landmark"],
    "slider-crank mechanism": ["슬라이더-크랭크", "슬라이더 크랭크", "크랭크", "slider-crank"],
    "four-bar linkage": ["4절 링크", "사절 링크", "4절링크", "사절링크", "4바 링크", "four-bar"],
    "great circle": ["대원", "great circle", "great-circle"],
    "spherical trigonometry": ["구면 삼각법", "구면삼각법", "구면 삼각형", "구면삼각형", "spherical trigonometry", "spherical triangle"],
    "haversine": ["하버사인", "haversine"],
    "latitude": ["위도", "latitude"],
    "longitude": ["경도", "longitude"],
    "hyperbolic function": ["쌍곡선 함수", "쌍곡 함수", "쌍곡함수", "하이퍼볼릭", "sinh", "cosh", "tanh"],
    "rounding error": ["반올림 오차", "반올림오차", "라운드오프", "round-off", "rounding error"],
    "floating point": ["부동소수점", "부동 소수점", "floating point", "floating-point"],
    "numerical error": ["수치 오차", "수치오차", "계산 오차", "numerical error"],
    "orthogonal matrix": ["직교 행렬", "직교행렬", "orthogonal matrix"],
    "orthonormalization": ["정규직교화", "정규 직교화", "직교화", "그람-슈미트", "그람 슈미트", "Gram-Schmidt", "orthonormaliz"],
    "quaternion": ["쿼터니언", "쿼터니온", "사원수", "quaternion", "Quaternion"],
    "Cayley transform": ["케일리", "Cayley"],
    "drift": ["드리프트", "drift"],
    "bias (of a sensor)": ["바이어스", "bias"],
    "accelerometer": ["가속도계", "가속도 센서", "가속도센서", "accelerometer"],
    "gyroscope": ["자이로스코프", "자이로 센서", "자이로센서", "자이로", "각속도 센서", "gyroscope", "gyro"],
    "inertial measurement unit": ["관성 측정 장치", "관성측정장치", "관성 센서", "관성센서", "IMU"],
    "tilt": ["기울어짐", "경사각", "기울임", "틸트", "tilt"],
    "noise": ["노이즈", "잡음", "noise"],
    "Fourier transform": ["푸리에 변환", "푸리에변환", "Fourier transform"],
    "Fourier series": ["푸리에 급수", "푸리에급수", "Fourier series"],
    "discrete cosine transform": ["이산 코사인 변환", "코사인 변환", "DCT"],
    "sine wave": ["정현파", "사인파", "사인 파형", "sine wave", "sinusoid"],
    "square wave": ["구형파", "사각파", "방형파", "square wave"],
    "frequency": ["주파수", "진동수", "frequency"],
    "natural frequency": ["고유 진동수", "고유진동수", "고유 주파수", "고유주파수", "natural frequency"],
    "period (of an oscillation)": ["주기", "period"],
    "amplitude": ["진폭", "amplitude"],
    "phase (of an oscillation)": ["위상각", "위상 차", "위상차", "위상 지연", "위상"],
    "vibration or oscillation": ["진동", "vibration", "oscillation"],
    "damping": ["감쇠", "댐핑", "damping"],
    "damping ratio": ["감쇠비", "감쇠 비", "감쇠 계수", "damping ratio"],
    "vibration mode": ["고유 모드", "진동 모드", "모드 형상", "mode shape"],
    "resonance": ["공진", "공명", "resonance"],
    "input shaping": ["입력 성형", "입력 정형", "입력 셰이핑", "입력 쉐이핑", "input shaping"],
    "residual vibration": ["잔류 진동", "잔류진동", "잔여 진동", "residual vibration"],
    "overshoot": ["오버슈트", "초과량", "overshoot"],
    "settling time": ["정착 시간", "정착시간", "settling time"],
    "low-pass filter": ["저역 통과 필터", "저역통과필터", "저역통과 필터", "로우패스 필터", "로우 패스 필터", "low-pass", "lowpass"],
    "partial differential equation": ["편미분 방정식", "편미분방정식", "PDE", "partial differential equation"],
    "ordinary differential equation": ["상미분 방정식", "상미분방정식", "ODE", "ordinary differential equation"],
    "partial derivative": ["편도함수", "편미분"],
    "derivative": ["도함수", "미분값", "derivative"],
    "boundary condition": ["경계 조건", "경계조건", "boundary condition"],
    "boundary value problem": ["경계값 문제", "경곗값 문제", "boundary value problem"],
    "initial condition": ["초기 조건", "초기조건", "initial condition"],
    "Laplace equation": ["라플라스 방정식", "라플라스방정식", "Laplace equation", "Laplace's equation"],
    "Laplacian": ["라플라시안", "Laplacian"],
    "harmonic function": ["조화 함수", "조화함수", "harmonic function"],
    "heat equation": ["열전도 방정식", "열 방정식", "열방정식", "heat equation"],
    "heat conduction": ["열전도", "열 전도", "heat conduction"],
    "diffusion": ["확산", "diffusion"],
    "wave equation": ["파동 방정식", "파동방정식", "wave equation"],
    "elliptic, parabolic, hyperbolic": ["타원형", "포물선형", "포물형", "쌍곡선형", "쌍곡형", "elliptic", "parabolic", "hyperbolic"],
    "finite difference": ["유한 차분", "유한차분", "finite difference"],
    "numerical stability": ["수치적 안정성", "수치 안정성", "numerical stability"],
    "potential field": ["퍼텐셜 필드", "포텐셜 필드", "포텐셜필드", "퍼텐셜 장", "포텐셜 장", "인공 전위", "전위장", "potential field"],
    "temperature": ["온도", "temperature"],
    "motor winding": ["권선", "코일", "winding"],
    "ultrasonic sensor": ["초음파 센서", "초음파센서", "초음파", "ultrasonic"],
    "time of flight": ["왕복 시간", "왕복시간", "비행 시간", "비행시간", "ToF", "TOF", "time of flight", "time-of-flight"],
    "drone": ["드론", "쿼드로터", "쿼드콥터", "멀티콥터", "무인기", "무인 항공기", "drone", "quadrotor", "quadcopter", "UAV"],
    "payload": ["페이로드", "가반하중", "가반 하중", "적재물", "탑재물", "payload"],
    "flexible link": ["유연 링크", "유연 로봇", "유연한 링크", "유연성", "flexible"],
    "serpentine robot": ["뱀 로봇", "뱀로봇", "뱀형 로봇", "snake robot"],
    # Terms of the rebuilt figures and of the lessons on self-driving cars, mechanics, graphs, flows,
    # triangles, vibration and partial differential equations that were not counted at first.
    "least squares": ["최소제곱법", "최소 제곱법", "최소자승법", "최소 자승법", "최소제곱", "최소 제곱", "최소자승", "최소 자승",
                      "least squares", "least-squares", "Least Squares", "Least squares"],
    "residual": ["잔차", "잔여 오차", "residual", "Residual"],
    "plateau": ["플래토", "고원", "평탄 구간", "평평한 구간", "정체 구간", "plateau", "Plateau"],
    "geodesic": ["측지선", "지오데식", "geodesic", "Geodesic"],
    "hyperbolic space": ["쌍곡평면", "쌍곡 평면", "쌍곡공간", "쌍곡 공간", "쌍곡 기하", "쌍곡기하", "hyperbolic space",
                         "hyperbolic plane"],
    "Poincaré disk": ["푸앵카레", "푸앙카레", "포앵카레", "Poincar"],
    "Klein disk": ["클라인", "Klein"],
    "look-ahead distance": ["전방 주시 거리", "전방주시거리", "전방 주시", "전방주시", "주시 거리", "주시거리", "예견 거리", "룩어헤드",
                            "look-ahead", "lookahead", "look ahead", "Look-ahead", "Lookahead", "Look ahead"],
    "steering angle": ["조향 각도", "조향각", "조향 각", "조타각", "스티어링 각도", "steering angle", "Steering angle", "Steering Angle"],
    "steering": ["조향", "조타", "스티어링", "steering", "Steering"],
    "center of rotation": ["순간 회전 중심", "회전 중심", "회전중심", "선회 중심", "center of rotation", "center of curvature"],
    "bicycle model": ["자전거 모델", "자전거 모형", "바이시클 모델", "bicycle model", "Bicycle model", "Bicycle Model"],
    # Bare 차로 is also part of 자동차로 and 오차로: compare the compounds, and read the hits of bare 차선.
    "lane": ["차로 유지", "차로 변경", "차로 이탈", "차로 인식", "차로 중심", "차로 중앙", "차로 가운데", "차로 폭", "차로의 폭", "주행 차로",
             "차선 유지", "차선 변경", "차선 이탈", "차선 인식", "차선 중심", "차선 중앙", "차선 가운데", "차선 폭", "차선의 폭", "주행 차선",
             "차선"],
    "perception": ["환경 인지", "인지 모듈", "인지 시스템", "인지 기술", "인지 단계", "인지 알고리즘", "인지, 판단", "인지·판단",
                   "환경 인식", "인식 모듈", "인식 시스템", "인식 기술", "인식 단계", "인식 알고리즘", "인식, 판단", "인식·판단",
                   "perception", "Perception"],
    "pure pursuit": ["순수 추종", "순수 추적", "퓨어 퍼슈트", "퓨어 퍼슛", "pure pursuit", "Pure Pursuit", "Pure pursuit"],
    "baseline": ["베이스라인", "기준선", "기저선", "기선 길이", "baseline", "Baseline"],
    "relaxation": ["완화법", "완화 방법", "이완법", "이완 방법", "relaxation", "Relaxation"],
    "random walk": ["랜덤 워크", "랜덤워크", "무작위 보행", "무작위 행보", "무작위 걸음", "확률 보행", "임의 보행", "random walk",
                    "Random Walk", "Random walk"],
    "navigation function": ["내비게이션 함수", "네비게이션 함수", "항법 함수", "navigation function", "Navigation function"],
    "eikonal equation": ["아이코날", "아이코널", "eikonal", "Eikonal"],
    "single precision": ["단정밀도", "단일 정밀도", "single precision", "single-precision", "float32", "FP32"],
    "double precision": ["배정밀도", "이중 정밀도", "double precision", "double-precision", "float64", "FP64"],
    "angular momentum": ["각운동량", "각 운동량", "angular momentum", "Angular momentum"],
    "tension": ["장력", "텐션"],  # the English word is also part of "extension"
    "speed of sound": ["음속", "소리의 속력", "소리의 속도", "speed of sound"],
    "thermal diffusivity": ["열확산율", "열 확산율", "열확산도", "열 확산도", "열확산 계수", "열확산계수", "열 확산 계수", "확산 계수",
                            "확산계수", "diffusivity"],
    "Courant number": ["쿠랑", "쿠란트", "Courant", "CFL"],
    "insulation": ["단열", "insulat"],
    "underdamped": ["부족 감쇠", "부족감쇠", "과소 감쇠", "과소감쇠", "저감쇠", "부족 제동", "부족제동", "underdamped", "Underdamped"],
    "critically damped": ["임계 감쇠", "임계감쇠", "임계 제동", "임계제동", "critically damped", "critical damping", "Critically damped",
                          "Critical damping"],
    # 과 감쇠 is not listed: it is the particle 과 in 질량과 감쇠.
    "overdamped": ["과감쇠", "과도 감쇠", "과제동", "과도 제동", "overdamped", "Overdamped"],
    "time constant": ["시정수", "시상수", "시간 상수", "시간상수", "time constant", "Time constant", "Time Constant"],
    "Gibbs phenomenon": ["깁스", "기브스", "Gibbs"],
    "sine integral": ["사인 적분", "사인적분", "sine integral"],
    "rhumb line": ["항정선", "등각 항로", "등각항로", "rhumb", "loxodrome"],
    "Mercator projection": ["메르카토르", "메르카토어", "Mercator"],
    # 패닝 is not listed: it is part of 스패닝 트리.
    "pan and tilt": ["팬틸트", "팬-틸트", "팬/틸트", "팬 틸트", "팬과 틸트", "틸팅", "pan-tilt", "pan/tilt", "pan and tilt", "Pan-Tilt",
                     "Pan/Tilt"],
    "line of sight": ["가시선", "시야선", "시선", "line of sight", "line-of-sight", "Line of sight"],
    "internal force": ["내부 힘", "내부힘", "내부력", "내력", "internal force"],
    "characteristic length": ["특성 길이", "특성길이", "특징 길이", "대표 길이", "characteristic length"],
    "grasp wrench space": ["파지 렌치 공간", "grasp wrench space", "grasp wrench hull", "GWS"],
    "stationary point": ["정류점", "정류값", "정상점", "정지점", "임계점", "stationary", "Stationary", "critical point", "Critical point"],
    "separatrix": ["분리선", "세퍼러트릭스", "separatrix"],
    "streamline": ["유선", "스트림라인", "streamline", "Streamline"],
    "optical flow": ["광학 흐름", "광학흐름", "광류", "옵티컬 플로우", "옵티컬플로우", "옵티컬 플로", "optical flow", "Optical Flow",
                     "Optical flow"],
    "spanning tree": ["신장 트리", "신장트리", "스패닝 트리", "스패닝트리", "생성 트리", "신장 나무", "spanning tree", "Spanning Tree",
                      "Spanning tree"],
    "saddle point": ["안장점", "안장 점", "새들 포인트", "새들포인트", "saddle", "Saddle"],
    "central angle": ["중심각", "central angle"],
    "meridian": ["자오선", "경선", "meridian", "Meridian"],
    "consistent heuristic": ["일관적 휴리스틱", "일관된 휴리스틱", "일관적인 휴리스틱", "일관성 있는 휴리스틱", "consistent heuristic"],
    "circular mean": ["화살표 평균", "원형 평균", "원형평균", "각도 평균", "방향 평균", "평균 방향", "circular mean"],
    # 작업 공간 may render either task space or workspace (Modern Robotics 2.5). The "task space"
    # row counts it; read that row next to the "workspace" row instead of adding a row that
    # counts the same strings again.
}


def load_records():
    recs, seen = [], set()
    for name in ("corpus.jsonl", "techrraforming.jsonl"):
        path = HERE / name
        if not path.exists():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            r = json.loads(line)
            if r["url"] not in seen:
                seen.add(r["url"])
                recs.append(r)
    return recs


def carry_over(out, old, missing):
    """Add the saved counts of the sources in `missing` (their pages are not in the local corpora)."""
    for concept, row in out["concepts"].items():
        for v, d in (old["concepts"].get(concept) or {}).items():
            add = {s: n for s, n in d["by_source"].items() if s in missing}
            if not add:
                continue
            e = row.setdefault(v, {"total": 0, "by_source": {}, "examples": []})
            e["by_source"] = {**add, **e["by_source"]}
            e["total"] += sum(add.values())
            e["examples"] = (d["examples"] + [u for u in e["examples"] if u not in d["examples"]])[:2]
        out["concepts"][concept] = dict(sorted(row.items(), key=lambda kv: -kv[1]["total"]))


def main():
    ap = argparse.ArgumentParser(description="Count Korean term variants in the terminology corpus.")
    ap.add_argument("--carry-over", action="store_true",
                    help="keep the saved counts of sources whose pages are not in the local corpora")
    args = ap.parse_args()
    recs = load_records()
    pages = defaultdict(int)
    for r in recs:
        pages[r["book"]] += 1
    old = json.loads(COUNTS.read_text(encoding="utf-8")) if COUNTS.exists() else {"_pages": {}, "concepts": {}}
    missing = [s for s in old["_pages"] if s not in pages]
    if missing and not args.carry_over:
        sys.exit("terms_counts.json counts sources that are not in the local corpora: "
                 + ", ".join(SOURCE_LABELS.get(s, s) for s in missing)
                 + ". Rebuild them with crawl.py and tf_collect.py, or pass --carry-over to keep their saved counts.")
    out = {"_pages": {**{s: old["_pages"][s] for s in missing}, **pages}, "concepts": {}}
    if missing:
        out["_carried_over"] = missing
    for concept, variants in CANDIDATES.items():
        ordered = sorted(variants, key=len, reverse=True)
        pat = re.compile("|".join(re.escape(v) for v in ordered))
        row = {}
        for r in recs:
            for m in pat.finditer(r["text"]):
                v = m.group(0)
                d = row.setdefault(v, {"total": 0, "by_source": defaultdict(int), "examples": []})
                d["total"] += 1
                d["by_source"][r["book"]] += 1
                if r["url"] not in d["examples"] and len(d["examples"]) < 2:
                    d["examples"].append(r["url"])
        for d in row.values():
            d["by_source"] = dict(d["by_source"])
        out["concepts"][concept] = dict(sorted(row.items(), key=lambda kv: -kv[1]["total"]))
    uncounted = []
    if missing:
        carry_over(out, old, missing)
        uncounted = [concept for concept in out["concepts"] if concept not in old["concepts"]]
        for concept in uncounted:
            del out["concepts"][concept]
    COUNTS.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("pages:", out["_pages"])
    if missing:
        print("carried over from the previous terms_counts.json:", ", ".join(SOURCE_LABELS.get(s, s) for s in missing))
    if uncounted:
        print("left out, because the carried-over sources were never searched for them:", ", ".join(uncounted))
    for concept, row in out["concepts"].items():
        parts = []
        for v, d in row.items():
            src = ",".join(f"{SOURCE_LABELS.get(k, k)}:{n}" for k, n in d["by_source"].items())
            parts.append(f"{v}={d['total']}({src})")
        print(f"{concept}: " + ("; ".join(parts) if parts else "-"))


if __name__ == "__main__":
    main()
