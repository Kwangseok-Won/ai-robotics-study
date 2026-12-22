# Autoware의 모퉁이 주행 기록하기

[Autoware 수업](https://kwangseok-won.github.io/ai-robotics-study/lessons/autoware/)의 실습 4에 나오는 기록을 만드는 프로그램입니다. Autoware 2.0.0의 계획 시뮬레이션에서 같은 모퉁이를 MPC와 pure pursuit로 달립니다.

| 파일                   | 하는 일                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| [record.py](record.py) | 정해진 출발점에서 목적지까지 달리면서 1초에 10번 값을 적습니다. 컨테이너에서 실행합니다. |
| [export.py](export.py) | 두 기록에서 모퉁이를 도는 10초를 잘라 실습에 쓰는 데이터로 바꿉니다.                     |

## 기록하기

수업의 [PC에서 Autoware 주행해 보기](https://kwangseok-won.github.io/ai-robotics-study/lessons/autoware/#planning-simulation) 순서로 시뮬레이터를 켜고 지도가 나타날 때까지 기다립니다. 출발점과 목적지는 프로그램이 정하므로 RViz2에서 찍지 않아도 됩니다. 저장소를 다른 곳에 받았다면 둘째 줄의 경로를 바꿉니다.

```bash
cd ~/autoware-demo
docker compose cp /mnt/c/opt/hermes/study/tools/autoware/record.py planning-simulator:/tmp/record.py
docker compose exec planning-simulator /docker-entrypoint.sh python3 /tmp/record.py /tmp/drive.json
docker compose cp planning-simulator:/tmp/drive.json mpc.json
```

30초쯤 지나면 달린 시간과 가장 빠른 속력, 가장 큰 조향각이 나옵니다. 같은 수업의 [MPC와 pure pursuit 비교하기](https://kwangseok-won.github.io/ai-robotics-study/lessons/autoware/#controllers)대로 제어기를 바꾼 뒤 위의 명령을 다시 실행합니다. 마지막 줄의 파일 이름은 `pure_pursuit.json`으로 바꿉니다.

파일에는 다음 값이 들어 있습니다. 각도의 단위는 라디안이고 왼쪽이 양수입니다.

| 이름                | 뜻                                                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x`, `y`, `heading` | 출발점에서 본 차의 위치(m)와 방향입니다. x는 앞쪽, y는 왼쪽입니다.                                                                                                                          |
| `speed`             | 차의 속력(m/s)입니다.                                                                                                                                                                       |
| `command`, `wheel`  | 앞바퀴를 돌리라는 명령과 앞바퀴의 실제 각도입니다.                                                                                                                                          |
| `offset`            | 계획한 길에서 왼쪽으로 벗어난 거리(m)입니다.                                                                                                                                                |
| `plan`              | 그 순간의 계획에서 하나 걸러 하나씩 고른 점입니다. 차 뒤로는 4.5 m까지 0.2 m마다, 앞으로는 계획한 속력으로 0.2초 동안 달릴 거리마다 놓입니다. 수업의 기록에서는 15\~42 m 앞까지 이어집니다. |

위치, 속력, 계획은 제어기가 그 명령을 계산할 때 갖고 있던 값입니다. 그래서 수업의 식에 그대로 넣어 비교할 수 있습니다.

## 실습의 데이터로 바꾸기

저장소의 맨 위 폴더에서 실행합니다. 첫 명령은 기록이 있는 WSL에서, 둘째 명령은 pnpm을 설치한 곳에서 실행합니다. 학습자 PC에서는 pnpm이 Windows에 있으므로 둘째 명령을 Git Bash에서 실행합니다. 검사는 수업의 식으로 다시 계산한 조향각을 Autoware의 명령과 비교합니다. 수업에 적은 숫자가 기록과 같은지도 봅니다. 달릴 때마다 값이 조금씩 다르므로, 기록을 바꾸면 수업의 숫자도 함께 고칩니다.

```bash
python3 tools/autoware/export.py ~/autoware-demo/mpc.json ~/autoware-demo/pure_pursuit.json packages/widgets/src/autoware-drive.json
```

```bash
pnpm --filter @workspace/widgets exec vitest run test/autoware-drive.test.ts
```
