// Qualitative comparisons; no invented benchmark numbers.
const comparisonGroups=[];
function compare(title,rows){comparisonGroups.push({title,rows:rows.trim().split('\n').map(s=>s.split('|'))})}
compare('임베딩 모델 선택',`
bge|다국어 의미·희소·다중 벡터 표현(BGE-M3)|여러 검색 방식과 한국어를 함께 실험
e5|질의·문서 독립 인코딩, 학습된 검색 표현|다국어 dense 검색, 입력 규칙 준수
sbert|문장 벡터 유사도 중심의 학습 구조|문장 유사도·소규모 실험
jina-embeddings|버전별 다국어·장문·task 표현|길이가 긴 문서와 업무별 설정 검토
text-embedding-3|외부 API로 벡터 반환|로컬 GPU 운영 없이 사용, 비용·보안 검토
`);
compare('검색 모델과 라이브러리의 역할',`
sentence-transformers|모델 로드·학습·추론 인터페이스|서로 다른 임베딩·재순위화 모델 교체
bi-encoder|질의·문서 각각 → 벡터 비교|후보 대량 검색, 문서 사전 인덱싱
cross-encoder|질의+문서 → 직접 관련도 점수|적은 후보를 정밀하게 재평가
bge-reranker|학습된 Cross-Encoder 기반 재순위화 모델|BGE 임베딩 후보의 순서 개선
colbert|토큰마다 벡터 생성 → 후기 상호작용|단일 벡터보다 세밀한 일치, 저장량 검토
reranker|후보 순서를 다시 매기는 역할|검색 품질과 추가 지연 비교
`);
compare('밀집 검색과 희소 검색',`
dense-retrieval|의미 벡터 → 거리 비교|표현이 다른 동일 의미 검색
sparse-retrieval|희소 단어 가중치 → 역색인|코드·고유명칭·단어 일치
bm25|단어 빈도·희귀성·문서 길이 보정|학습 없이 강력한 키워드 기준선
splade|언어 모델이 학습한 단어 확장·가중치|희소 색인에서 의미 확장
hybrid|밀집+희소 결과 결합|정확한 키워드와 의미 모두 중요할 때
`);
compare('한국어 형태소와 문장 의미 분석',`
konlpy|여러 형태소 분석기를 한 Python API로 이용|분석기 비교 및 실험
kiwi|한국어 형태소와 품사 분석|한국어 키워드 전처리
mecab|사전·통계 기반 형태소 분석|속도·사전 적용 요구 검토
okt|구어체 정규화·토큰·품사|상품 후기 등 일상 문체
bge|임베딩 모델, 형태소 분석 아님|의미 벡터 검색
pos-tagging|토큰의 문법적 역할 표시|명사·동사 등 검색 특징 선택
ner|사람·기관 등 개체 구간 분류|문서 정보 추출
`);
compare('문맥 인코딩과 토큰화',`
bert|양방향 문맥 인코더|분류·태깅의 기반
kobert|한국어 사전학습 BERT|한국어 특화 텍스트 분류
roberta|BERT 기반 학습 방법 개선|비교 실험용 언어 인코더
bpe|빈번한 기호 쌍을 병합하는 알고리즘|서브워드 어휘 학습
sentencepiece|BPE·Unigram 등을 지원하는 토크나이저 도구|원문 기반 토큰화
ngram|연속 N개 토큰을 특징으로 사용|키워드 조합·통계 특징
stopwords|불필요한 토큰 제외|검색 잡음 감소, 중요어 손실 검토
`);
compare('벡터 인덱스와 탐색 방식',`
flat-index|전체 벡터 → 정확한 거리 비교|작은 데이터·ANN 기준선
ann|가까운 후보를 근사 탐색하는 방법의 총칭|대규모 검색 속도·재현율 균형
knn|거리 기준 K개 이웃 선택, 정확 또는 근사 구현|검색 또는 이웃 기반 분류
hnsw|계층 그래프 경로를 좁힘|빠른 근사 탐색, 그래프 메모리 고려
ivf|가까운 클러스터 일부만 검색|대규모 색인, nprobe 조정
pq|부분 벡터를 대표 코드로 압축|메모리 절감, 압축 오차 고려
`);
compare('벡터 유사도와 거리',`
cosine|벡터 방향의 유사도, 클수록 유사|크기 영향을 제거한 의미 검색
l2-distance|두 점의 직선 거리, 작을수록 가까움|공간상의 거리 기준
inner-product|길이와 방향의 영향을 함께 받는 내적|모델 학습 점수와 맞춰 사용
`);
compare('검색 저장소와 라이브러리',`
faiss|인덱스·검색 라이브러리|직접 메타데이터·서버 운영
pgvector|PostgreSQL 내부 벡터 확장|기존 관계형 데이터와 결합
qdrant|벡터 DB와 payload 필터|전용 벡터 검색 운영
milvus|벡터 DB, 대규모 배치 옵션|규모·분산 요구 검토
chroma|컬렉션 기반 검색 저장소|로컬·프로토타입 및 영속성 검토
`);
compare('텍스트 및 벡터 검색 엔진',`
elasticsearch|역색인·집계·벡터 검색|텍스트 검색과 분석
opensearch|분산 검색·로그 분석·벡터 검색|오픈소스 운영 및 호환성 검토
pgvector|관계형 DB에 벡터 기능 추가|SQL 트랜잭션·상품 데이터 함께 관리
`);
compare('이미지 백본 구조',`
cnn|지역 합성곱 필터로 패턴 학습|이미지 분류·지역 특징
resnet|CNN 계열에 잔차 연결 추가|깊은 백본 학습
vit|이미지 패치 사이의 Attention|전역 관계·패치 표현
dnn|깊은 신경망의 총칭|입력 특성에 맞는 구체 구조 선택
`);
compare('이미지 검색 특징 모델',`
dinov2|이미지만으로 자기지도 시각 표현 학습|시각 구조·형태 검색
dinov3|DINO 계열 시각 특징 모델|전역·공간 특징 비교 실험
clip|이미지와 텍스트를 대조학습으로 정렬|텍스트로 이미지 검색
siglip|이미지·텍스트를 sigmoid 쌍 손실로 정렬|CLIP과 모델·검색셋 비교
pidinet|픽셀 차이 기반 경계선 맵 생성|사진을 윤곽선 표현으로 전처리
sbir|스케치→사진 검색이라는 작업|모델과 학습·평가 데이터 선택
`);
compare('이미지 인식의 작업별 출력',`
yolo|객체 위치·클래스 예측|물체 탐지
sam|점·박스 프롬프트 → 픽셀 마스크|배경 제거·영역 분리
pidinet|경계선 맵|윤곽 전처리
paddleocr|문자 영역과 텍스트|문서·상품 라벨 읽기
vlm|이미지+질문 → 언어 답변|종합 시각 이해
qwen-vl|구체적인 VLM 모델 계열|시각 질의응답·정보 추출
`);
compare('음성 에이전트 구성',`
vad|말이 있는 구간 판정|STT에 전달할 구간 결정
silero-vad|구체적인 음성 활동 감지 모델|무음 제거·종료 감지
stt|음성 → 텍스트 작업|사용자 발화 입력
whisper|다국어 STT 모델|한국어 음성 인식 비교
faster-whisper|Whisper의 CTranslate2 실행 구현|같은 모델의 추론 효율 비교
tts|텍스트 → 음성 작업|답변을 소리로 전달
qwen3-tts|구체적인 음성 합성 모델 계열|음성 품질·지연 비교
`);
compare('음성 특징과 인코더',`
fft|한 구간의 주파수 성분 계산|주파수 구성 확인
stft|시간창별 FFT로 시간·주파수 표현|시간에 따른 변화 확인
mel-spectrogram|STFT 에너지를 멜 필터로 변환|청각 기반 음성 입력 특징
wav2vec2|원시 파형 자기지도 표현 학습|음성 모델 사전학습·적응
conformer|합성곱(지역)과 Attention(장거리)|음성 인코더 구조
`);
compare('음성 인식 품질 및 속도',`
cer|문자 편집 오류 / 정답 문자 수|한국어 문자 단위 오기 측정
wer|단어 편집 오류 / 정답 단어 수|단어·띄어쓰기 오류 측정
rtf|처리 시간 / 음성 길이|실시간 처리 여유 확인
latency|정한 시작~완료 시간|사용자의 실제 대기 시간
`);
compare('학습 모델 구조 선택',`
random-forest|여러 독립 트리의 평균·투표|표 형태 특징·강건한 기준선
xgboost|트리를 순차 추가해 오류 개선|구조화 데이터·튜닝
rnn-lstm|순차 상태 전달·게이트|시계열 순서 특징
cnn|합성곱으로 지역 패턴 학습|이미지·신호 특징
dnn|복수 층을 가진 신경망의 총칭|문제에 맞는 구체 아키텍처
`);
compare('학습 한 단계의 역할',`
loss-function|예측과 목표의 차이 계산|최적화 목표 정의
backpropagation|손실의 기울기를 계산|파라미터 미분
gradient-descent|기울기 반대 방향으로 이동|기본 갱신 원리
adamw|적응형 갱신·분리된 weight decay|실제 옵티마이저 선택
learning-rate|파라미터 갱신 크기|속도·안정성 조절
epoch-batch-step|데이터 순회·묶음·갱신 단위|학습량 및 메모리 계획
`);
compare('일반화 문제',`
overfitting|학습 데이터에 과도하게 맞춤|검증 분리·규제·조기 종료
data-leakage|평가·미래 정보가 학습에 유입|분리·전처리 순서 확인
dataset|학습·평가에 사용할 데이터 모음|그룹별 분리 및 버전 관리
`);
compare('모델 개선 학습 방식',`
contrastive-learning|양성·음성 표현의 상대적 거리 학습|임베딩 검색
triplet-loss|앵커·긍정·부정 거리 마진 최적화|스케치와 상품 검색
transfer-learning|이미 학습한 특징·모델 재사용|데이터와 연산이 제한된 업무
finetune|사전학습 모델을 추가 학습|업무 적응
knowledge-distillation|교사 표현을 학생에게 전달|작은 모델로 효율화
`);
compare('미세 조정 자원 선택',`
finetune|모델 일부 또는 전체를 추가 학습|충분한 데이터·연산에 맞춰 선택
lora|본체 고정, 저랭크 어댑터 학습|학습 파라미터 절약
qlora|양자화 본체 고정, LoRA 학습|본체 메모리까지 절감
quantization|값을 낮은 비트로 근사 표현|추론 저장·계산 효율 검토
`);
compare('LLM 앱 프레임워크와 연결 규약',`
langchain|모델·도구·프롬프트 구성 라이브러리|LLM 앱 개발
llamaindex|문서 연결과 검색 중심 프레임워크|데이터·인덱싱 파이프라인
langgraph|상태·노드·조건부 실행 프레임워크|장기 에이전트·재개
mcp|앱과 도구·리소스 간 표준 프로토콜|서로 다른 앱과 서버 연결
`);
compare('에이전트의 실행과 감독',`
react-agent|판단→도구→관찰 반복 패턴|문제 해결 중 다음 작업 결정
state-machine|명시 상태와 전이 조건|제어 가능한 실행 흐름
orchestrator|작업 순서·의존성·결과 통합|여러 작업 조율
router|입력을 적절한 처리 경로로 전달|의도 분류
supervisor|공유 상태 기반 다음 작업자 결정|감독·종료 판단
human-in-loop|사람 승인·수정 후 계속|부작용 있는 작업 통제
`);
compare('LLM 출력과 위험 제어',`
structured-output|스키마에 맞는 응답 형식|파싱·필드 검증
guardrails|입출력 및 실행 권한을 검사|실행 차단·승인
prompt-injection|신뢰할 수 없는 지시가 기존 목적을 변경|위협 분석 및 권한 분리
hallucination|사실과 근거가 어긋난 생성|정답·근거 평가 및 보완
`);
compare('모델 입력·출력·구조의 차이',`
context-window|처리 가능한 토큰 범위|긴 문맥·입력 예산
temperature|토큰 확률 분포 샘플링 조절|응답 다양성
moe|토큰별 전문가 네트워크 선택|모델 구조와 연산·메모리
`);
compare('추론 서버와 실행 도구',`
vllm|LLM 토큰 생성·배칭 엔진|높은 동시성의 LLM 서빙
ollama|로컬 모델 설치·실행·API 도구|빠른 로컬 실험
llama-cpp|C/C++ 기반 CPU·GPU 추론 엔진|다양한 장치에서 로컬 추론
triton-server|복수 모델·백엔드 서빙 서버|여러 종류의 모델 운영
tensorrt|NVIDIA GPU 최적화 실행 엔진 생성|변환 가능한 모델의 성능 개선
`);
compare('모델 변환과 추론 실행',`
onnx|모델 교환용 그래프·가중치 형식|학습 환경에서 배포 환경으로 전달
onnx-runtime|ONNX 그래프 실행 런타임|CPU·GPU 등 실행 제공자 활용
tensorrt|NVIDIA GPU 전용 최적화 SDK|성능 우선 최적화
`);
compare('GPU 메모리와 병렬 처리',`
vram|GPU 메모리 용량|가중치·캐시·활성값 저장
oom|할당에 필요한 메모리 부족 오류|배치·동시성·정밀도 조정
gpu-scheduling|작업 실행 순서·동시 사용 제어|단일 GPU 자원 충돌 예방
mig|지원 GPU의 하드웨어 인스턴스 분할|격리된 자원, 지원 여부 확인
nccl|GPU 사이 집단 통신|분산 학습·추론 통신
model-parallelism|모델 자체를 장치에 분할|하나의 큰 모델이 단일 GPU에 안 맞을 때
data-parallelism|모델 복제 후 데이터 분할|모델이 각 GPU에 들어갈 때 처리량 확장
`);
compare('정밀도와 메모리 절감',`
float-precision|FP32 32bit, FP16·BF16 16bit 부동소수점|표현 범위, 정확도·메모리 균형
int-precision|INT8·INT4 저비트 정수 표현|양자화 가중치 저장·연산
mixed-precision|연산별로 높은·낮은 정밀도 혼합|학습 안정성과 속도
quantization|낮은 비트로 원래 값을 근사|실제 모델 품질·커널 검증
`);
compare('LLM 추론 최적화',`
kv-cache|이전 토큰 K·V를 저장|반복 계산 회피
paged-attention|KV Cache를 블록 단위로 할당|메모리 낭비 감소
batching|완료 요청을 빼고 새 요청 투입|처리량 증가
model-warmup|실제 요청 전에 추론 실행|첫 실행 초기화 지연 감소
`);
compare('분류 지표',`
confusion-matrix|TP·FP·FN·TN 건수|오류 유형 파악
precision|TP / (TP + FP)|잘못 골라낸 양성 감소
recall|TP / (TP + FN)|놓친 양성 감소
f1|Precision·Recall의 조화평균|두 지표의 균형
`);
compare('검색 평가 지표',`
hit|Top-K에 정답이 하나라도 있는 질의 비율|정답 하나 적중 여부
recall-at-k|Top-K 내 전체 정답 중 회수 비율|복수 정답 누락 측정
mrr|첫 정답 순위의 역수 평균|첫 정답의 위치
ndcg|관련도 등급과 순위 할인·정규화|상위에 더 관련 있는 결과
map|정답 순위별 정밀도 평균을 질의별 종합|다수 정답의 순위 품질
`);
compare('RAG 생성과 검색 품질',`
faithfulness|답변이 검색 문맥에 지지되는지|근거 없는 생성 탐지
factual-correctness|답변이 참조 사실과 일치하는지|실제 사실 정확성
context-recall|필요한 근거가 얼마나 검색되었는지|검색 누락
context-precision|관련 근거가 앞쪽에 있는지|검색 잡음·순서
llm-judge|LLM이 평가 기준에 따라 판정|평가 자동화, 편향 확인
`);
compare('LLM 평가·관측 도구',`
ragas|RAG 품질 지표 중심 평가|검색·생성 품질
langsmith|추적·데이터셋·실험 평가 플랫폼|LLM 앱 실행과 평가
langfuse|추적·비용·지연·평가 플랫폼|운영 관측 및 품질
deepeval|테스트 케이스와 평가 지표 프레임워크|회귀 테스트
`);
compare('응답 시간과 처리량',`
latency|요청~정한 응답 완료까지 걸린 시간|개별 요청 사용성
ttft|첫 출력 토큰까지 걸린 시간|스트리밍 응답 시작
percentile-latency|p95·p99의 응답 시간 분포|느린 사용자 경험
throughput|단위 시간의 완료 건수·토큰 수|시스템 전체 처리 능력
`);
compare('서비스 통신 방식',`
rest-api|자원 중심 HTTP 요청·응답|일반 CRUD
sse|HTTP 서버→클라이언트 이벤트|챗봇 진행·토큰 스트림
websocket|연결 유지·양방향 메시지|음성·실시간 상호작용
grpc|원격 함수 호출·스키마·스트리밍|내부 서버 간 통신
`);
compare('프로그램 동시성과 실행 분리',`
async-await|I/O 대기 시 실행 흐름을 양보|네트워크·DB 대기
thread-process|스레드는 주소 공간 공유, 프로세스는 독립|CPU 작업·장애 범위 분리
inference-worker|추론을 실행하는 독립 작업자 역할|API와 무거운 계산 분리
training-worker|모델 학습 실행 역할|학습·추론 자원 충돌 관리
connection-pool|기존 연결을 대여·반환하여 재사용|DB 연결 비용 줄이기
`);
compare('장애 복구와 실행 제어',`
retry-backoff|일시 실패 후 대기·재호출|일시적 오류 복구
idempotency|같은 요청의 중복 부작용 방지|등록·결제 등 변경 작업
circuit-breaker|실패 반복 경로를 잠시 차단|연쇄 장애 완화
dead-letter-queue|정상 처리 실패 메시지 별도 보관|원인 조사·재처리
rate-limiting|요청 허용 속도 제한|과부하·비용 방지
`);
compare('서비스 요청 라우팅',`
reverse-proxy|외부 요청을 내부 서버로 중계|HTTPS·경로 라우팅
load-balancer|요청을 여러 정상 인스턴스로 분배|확장·가용성
nginx|웹 서버·프록시·로드 밸런서 구현체|서비스 앞단 구성
health-check|서비스 준비·상태 확인|정상 인스턴스에만 요청 전달
`);
// Related links use the comparison cluster first and preserve each concept's original anchor.
for(const a of articles){
 if(!advancedIds.includes(a.id))continue;
 const peers=comparisonGroups.filter(c=>c.rows.some(r=>r[0]===a.id)).flatMap(c=>c.rows.map(r=>r[0])).filter(id=>id!==a.id);
 a.related=[...new Set([...peers,...a.related])].slice(0,6);
}
