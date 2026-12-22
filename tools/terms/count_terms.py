"""Count Korean term variants in the terminology corpus.

- Variants of one concept are matched longest first with a single alternation, so a
  short variant (for example "자코비") is not counted again inside a longer one ("자코비안").
- Reads corpus.jsonl (crawl.py) and techrraforming.jsonl (tf_collect.py) next to this file.
  The corpora are not committed. A source that terms_counts.json counts but whose pages are
  not in the local corpora stops the run, unless --carry-over keeps its saved counts.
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
    if missing:
        carry_over(out, old, missing)
    COUNTS.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print("pages:", out["_pages"])
    if missing:
        print("carried over from the previous terms_counts.json:", ", ".join(SOURCE_LABELS.get(s, s) for s in missing))
    for concept, row in out["concepts"].items():
        parts = []
        for v, d in row.items():
            src = ",".join(f"{SOURCE_LABELS.get(k, k)}:{n}" for k, n in d["by_source"].items())
            parts.append(f"{v}={d['total']}({src})")
        print(f"{concept}: " + ("; ".join(parts) if parts else "-"))


if __name__ == "__main__":
    main()
