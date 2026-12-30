const SOURCES = {
 rag:['LangChain · Retrieval','https://docs.langchain.com/oss/python/deepagents/retrieval'],
 bge:['FlagEmbedding · BGE-M3','https://github.com/FlagOpen/FlagEmbedding/blob/master/docs/source/bge/bge_m3.rst'],
 kiwi:['Kiwi · 한국어 형태소 분석기','https://github.com/bab2min/Kiwi'],
 faiss:['FAISS · Indexes','https://github.com/facebookresearch/faiss/wiki/Faiss-indexes'],
 metric:['FAISS · MetricType and distances','https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances'],
 bm25:['Elastic · Similarity settings','https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity'],
 ranking:['Elastic · Ranking and reranking','https://www.elastic.co/docs/solutions/search/ranking'],
 hf:['Hugging Face · LLM Course','https://huggingface.co/docs/course/chapter1/1'],
 graph:['LangGraph · Overview','https://langchain-ai.github.io/langgraphjs/'],
 eval:['Ragas · Evaluation metrics','https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/'],
 faith:['Ragas · Faithfulness','https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/'],
 recall:['Ragas · Context Recall','https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/'],
};
const groups = [
{title:'검색 증강 생성',en:'RAG',items:[
['rag','RAG','검색 증강 생성','LLM이 답변을 만들기 전에 외부 문서를 찾아 근거로 사용하는 방법이에요. 모델을 다시 학습시키지 않고도 새로운 정보를 활용할 수 있어요.','사용자 질문|관련 문서 검색|질문 + 검색 문서|LLM 답변','FAQ 챗봇에서 “수료 조건이 뭐예요?”라는 질문에 교육 운영 문서를 검색한 뒤 근거를 첨부해 답해요.','RAG는 환각을 줄일 수 있지만 없애지는 못해요. 검색 품질과 근거 일치도를 별도로 평가해야 해요.','rag','embedding,chunking,retriever,faithfulness'],
['chunking','Chunking','문서 청킹','긴 문서를 검색하기 좋은 작은 단위로 나누는 과정이에요.','긴 문서|문단 단위 분할|청크 A · B · C|인덱싱','정책 PDF를 조항 단위로 분리하면 관련 조항만 검색할 수 있어요.','청크가 너무 작으면 맥락이 잘리고 너무 크면 불필요한 정보가 많아져요.','rag','rag,embedding'],
['embedding','Embedding','임베딩','텍스트나 이미지의 특징을 숫자 벡터로 표현해 비교할 수 있게 만드는 방법이에요.','문장|임베딩 모델|[0.2, −0.4, 0.8]|유사도 비교','“유리컵”과 “투명한 잔”은 표현이 달라도 의미 벡터가 가까울 수 있어요.','임베딩은 형태소 분석과 달라요. 모델의 언어·도메인 적합성을 검증하세요.','bge','bge,cosine,kiwi'],
['bge','BGE / BGE-M3','다국어 임베딩 모델','BGE는 문장의 검색용 표현을 생성하는 모델 계열이에요. BGE-M3는 다국어 dense·sparse·multi-vector 검색 표현을 지원해요.','한국어 질의|BGE-M3|밀집 벡터 · 희소 벡터|검색 후보','“배송비는 얼마인가요?”와 “택배 요금 안내”의 의미 기반 검색에 활용해요.','BGE는 Kiwi 같은 형태소 분석기가 아니에요. 한국어 검색 성능은 실제 데이터에서 비교해야 해요.','bge','embedding,kiwi,hybrid'],
['retriever','Retriever','검색기','질문과 관련된 문서 후보를 가져오는 구성 요소예요.','질문|검색기|Top-K 문서|답변에 사용','FAQ 문서 100개 중 질문과 관련된 문서 3개를 반환해요.','검색기는 답변을 작성하는 LLM과 역할이 달라요.','rag','topk,reranker'],
['reranker','Reranker','재순위화 모델','검색 후보와 질문의 관련도를 더 정밀하게 계산해 순서를 다시 정하는 모델이에요.','초기 후보 20개|질문-문서 비교|재정렬|상위 3개','검색 1위가 일반 배송 안내여도 재순위화 모델은 반품 배송비 문서를 더 위로 올릴 수 있어요.','정확도가 개선될 수 있지만 추가 추론 시간과 비용이 들어요.','ranking','retriever,hybrid,topk'],
['hybrid','Hybrid Search','하이브리드 검색','키워드 검색과 의미 검색을 결합해 두 방식의 장점을 활용해요.','질문|BM25 + 벡터 검색|순위 결합 (RRF)|최종 후보','정확한 상품 코드와 비슷한 의미의 설명을 동시에 찾을 때 유용해요.','점수 범위가 다른 검색 결과를 결합할 때 단순 합산에 주의하세요.','ranking','bm25,bge,rrf'],
['rrf','RRF','Reciprocal Rank Fusion','여러 검색 결과의 순위에 역수 기반 가중치를 주어 하나의 순위로 합치는 방법이에요.','BM25 순위|벡터 순위|Σ 1/(k+rank)|통합 순위','두 검색기에서 모두 상위권인 문서는 통합 순위에서도 높은 점수를 얻어요.','k는 조정 가능한 상수이며, 실제 관련도 점수 자체를 비교하는 방식은 아니에요.','ranking','hybrid,reranker'],
['threshold','Threshold','유사도 임계값','검색 점수가 기준을 만족해야 후보를 채택하도록 하는 기준이에요.','검색 점수|기준값 비교|채택 또는 제외|답변 · 근거 부족','점수가 설정값보다 낮으면 “확인할 수 없습니다”라고 응답하도록 할 수 있어요.','거리와 유사도는 방향이 반대일 수 있고, 보편적인 최적 임계값은 없어요.','metric','cosine,topk'],
['topk','Top-K','상위 K개 검색','검색 순위에서 가장 높은 K개의 결과를 선택하는 방법이에요.','전체 후보|점수 정렬|상위 K개|검색 문맥','K=3이면 가장 관련 있는 후보 세 개를 가져와요.','K가 커지면 관련 문서 누락을 줄일 수 있지만 잡음과 입력 토큰이 늘 수 있어요.','ranking','retriever,threshold'],
]},
{title:'자연어 처리',en:'NLP',items:[
['token','Token / Tokenizer','토큰과 토크나이저','텍스트를 모델이 처리하는 토큰 단위로 나누고 ID로 변환하는 과정이에요.','한국어 문장|토크나이저|토큰 ID 목록|모델 입력','“인공지능”이 모델에 따라 하나 혹은 여러 토큰으로 분리될 수 있어요.','토큰은 글자나 형태소와 항상 일치하지 않아요.','hf','kiwi,embedding'],
['kiwi','Kiwi','한국어 형태소 분석기','한국어 문장을 의미와 문법 역할을 가진 형태소로 분리하고 품사를 붙이는 도구예요.','배송비가 얼마인가요|배송비 / 명사|가 / 조사|얼마 / 명사 등','“배송비가”에서 조사 “가”를 구분하면 키워드 검색용 전처리에 도움이 돼요.','BGE는 의미 벡터를 만들고 Kiwi는 형태소와 품사를 분석해요. 서로 대체되지 않아요.','kiwi','bge,token,bm25'],
['morpheme','형태소 분석','Morphological analysis','단어를 의미나 문법 기능을 가진 작은 단위로 나누고 품사 등을 식별하는 일이에요.','상품을|상품 (명사)|을 (조사)|검색용 키워드','조사를 구분하면 “상품을”과 “상품이”에서 공통된 명사 “상품”을 찾을 수 있어요.','품사 필터로 중요한 검색어까지 제거하지 않도록 주의하세요.','kiwi','kiwi,bm25'],
['bm25','BM25','키워드 검색 점수','단어 등장 빈도, 희귀성, 문서 길이를 고려해 검색 관련도를 매기는 방식이에요.','질문 키워드|문서별 빈도 + IDF|길이 보정|순위','상품 코드나 정확한 정책 명칭을 찾는 검색에 활용해요.','의미가 비슷해도 일치하는 단어가 없으면 검색이 어려울 수 있어요.','bm25','hybrid,tfidf,kiwi'],
['tfidf','TF-IDF','단어 중요도','문서 안에서 자주 나오고 전체 문서에서는 드문 단어에 더 높은 가중치를 부여해요.','문서별 TF|전체 문서 IDF|TF × IDF|가중치','모든 문서에 나오는 “상품”보다 일부 문서에만 있는 고유 이름이 검색에 더 유용할 수 있어요.','순서와 문맥을 직접 이해하지는 못해요.','bm25','bm25'],
]},
{title:'벡터 검색과 저장소',en:'Vector Search',items:[
['faiss','FAISS','벡터 유사도 검색 라이브러리','고차원 벡터에서 가까운 벡터를 효율적으로 찾기 위한 라이브러리예요.','문서 벡터|FAISS 인덱스|질의 벡터 검색|유사 문서 ID','FAQ 문서 임베딩을 인덱스에 추가하고 질의 벡터와 비교해 근접한 문서를 찾을 수 있어요.','FAISS 자체는 완전한 데이터베이스 서버가 아니에요. 원문, 메타데이터, 영속성은 따로 설계해야 해요.','faiss','vector-db,index,cosine'],
['vector-db','Vector DB','벡터 데이터베이스','벡터와 메타데이터를 저장하고 유사도 검색을 제공하는 데이터베이스예요.','임베딩 + 메타데이터|벡터 DB|필터 + 유사도 검색|문서 반환','상품 카테고리로 필터링한 뒤 유사한 상품을 검색할 수 있어요.','저장소마다 필터링, 인덱스, 운영 기능이 달라요.','ranking','faiss,embedding'],
['index','Vector Index','벡터 인덱스','벡터 검색을 효율적으로 수행하도록 데이터를 조직하는 구조예요.','벡터 목록|Flat / IVF / HNSW|검색|근접 후보','Flat은 전체 벡터를 비교하고 IVF는 후보 클러스터를 좁히며 HNSW는 그래프를 탐색해요.','속도, 재현율, 메모리 사용량 사이에서 선택해야 해요.','faiss','faiss,cosine'],
['cosine','Cosine Similarity','코사인 유사도','두 벡터가 얼마나 같은 방향을 향하는지 측정해요.','벡터 A · B|내적 / (길이 A × 길이 B)|−1 ~ 1|높을수록 같은 방향','정규화된 벡터에서 내적을 코사인 유사도로 사용할 수 있어요.','0 벡터에는 정의되지 않으며, 임계값은 데이터에 맞춰야 해요.','metric','embedding,threshold,faiss'],
]},
{title:'LLM과 딥러닝',en:'Model Fundamentals',items:[
['llm','LLM','대규모 언어 모델','텍스트 패턴을 학습해 언어를 이해하거나 다음 토큰을 예측하는 대규모 모델이에요.','입력 문장|토큰 변환|모델 추론|다음 토큰 생성','사용자 질문과 문서를 함께 넣어 FAQ 답변을 생성해요.','그럴듯한 출력이 사실과 일치한다는 보장은 없어요.','hf','token,transformer,rag'],
['transformer','Transformer','트랜스포머','Attention을 중심으로 토큰 사이 관계를 처리하는 신경망 구조예요.','토큰 임베딩|Attention|Feed Forward|다음 층','문장의 여러 단어가 서로 어떤 관계인지 학습하는 데 사용돼요.','토큰 위치 정보를 다루는 방식은 모델마다 달라요.','hf','attention,llm,token'],
['attention','Attention','어텐션','현재 처리하는 토큰이 다른 토큰의 정보에 얼마나 주목할지 계산하는 메커니즘이에요.','Query · Key · Value|유사성 점수|Softmax 가중치|Value 가중합','“그 컵은 깨졌다”에서 “그”와 관련된 앞 문맥을 참고하는 데 활용할 수 있어요.','Attention 가중치가 곧 완전한 모델 설명인 것은 아니에요.','hf','transformer'],
['finetune','Fine-tuning','미세 조정','사전 학습된 모델을 특정 데이터나 업무에 맞게 추가 학습하는 방법이에요.','사전 학습 모델|도메인 데이터|추가 학습|업무 특화 모델','고객 문의 분류를 위해 관련 라벨 데이터로 모델을 학습해요.','지식 업데이트만 필요하면 RAG와 비용·운영 부담을 비교하세요.','hf','rag,llm'],
]},
{title:'AI 에이전트',en:'Agents',items:[
['agent','AI Agent','에이전트','목표를 달성하기 위해 모델이 상황에 따라 도구를 선택하고 실행 결과를 바탕으로 다음 행동을 결정하는 시스템이에요.','목표|상태 판단|도구 호출|결과 관찰','상품 등록 요청에서 필요한 정보를 확인하고 정책 조회 도구를 호출해요.','도구 권한과 실패 처리, 최종 승인 경계를 명시해야 해요.','graph','orchestrator,tool,langgraph'],
['orchestrator','Orchestrator','오케스트레이터','여러 작업 또는 에이전트의 실행 순서와 의존성, 결과 통합을 관리하는 역할이에요.','사용자 요청|작업 분해|순차 또는 병렬 실행|결과 통합','상품 정보 추출이 끝난 뒤 카테고리 작성과 정책 검사를 실행해요.','모든 판단을 LLM에 맡길 필요는 없어요. 규칙과 상태 머신도 활용할 수 있어요.','graph','router,supervisor,agent'],
['router','Router','라우터','사용자 요청의 종류를 판별하고 적합한 처리 경로로 보내는 구성 요소예요.','입력|의도 분류|검색 / 수정 / 안내|해당 경로','“판매가 바꿔줘”와 “인증 필요한가요?”를 다른 처리 흐름에 전달해요.','오분류 시 복구 경로나 사용자 확인이 필요해요.','graph','orchestrator,supervisor'],
['supervisor','Supervisor','슈퍼바이저','여러 작업자를 감독하면서 다음 작업자 선택과 종료 조건을 판단하는 역할이에요.','공유 상태|감독자 판단|작업자 호출|재평가','필수 정보를 확인한 뒤 검수 에이전트에게 작업을 넘겨요.','명칭은 프레임워크마다 다르며 반복 상한과 종료 조건을 지정하세요.','graph','orchestrator,router'],
['tool','Tool Calling','도구 호출','모델이 정의된 도구의 이름과 구조화된 인자를 생성하고 실행 시스템이 결과를 돌려주는 방식이에요.','사용자 요청|도구 선택 + 인자|서버 실행|도구 결과','상품 조회 함수에 상품 ID를 전달하고 API 결과를 답변에 사용해요.','모델의 호출 제안을 그대로 신뢰하지 말고 인자 검증과 권한 확인을 적용하세요.','graph','agent,langgraph'],
['langgraph','LangGraph','상태 기반 에이전트 실행','노드, 엣지, 공유 상태로 에이전트 실행 흐름을 정의하는 오케스트레이션 프레임워크예요.','State|Node: 추출|조건부 Edge|Node: 검수','실패 시 재시도하고 입력이 필요한 상황에서 중단 후 이어가는 상태 기반 흐름을 구현할 수 있어요.','프레임워크 사용 자체가 멀티 에이전트나 품질을 보장하지는 않아요.','graph','checkpoint,orchestrator'],
['checkpoint','Checkpoint','체크포인트','실행 중 상태를 저장해 중단 또는 장애 후 진행을 재개할 수 있게 하는 방식이에요.','작업 실행|상태 저장|중단 / 장애|저장 상태로 재개','판매자 입력을 기다리는 상태를 저장하고 응답을 받으면 이어서 실행해요.','외부 API 부작용을 막으려면 멱등성과 요청 식별도 함께 설계해야 해요.','graph','langgraph'],
]},
{title:'RAG·LLM 평가',en:'Evaluation',items:[
['faithfulness','Faithfulness','근거 충실도','생성한 답변의 주장 중 검색된 문맥이 뒷받침하는 비율이에요.','답변 주장 5개|근거 대조|4개 지지|4 / 5 = 0.8','근거에 없는 상품 인증 조건을 답변이 추가했다면 점수가 낮아질 수 있어요.','근거 자체가 틀리면 충실도가 높아도 사실상 틀린 답변일 수 있어요.','faith','rag,context-recall'],
['context-recall','Context Recall','검색 문맥 재현율','기준 답변에 필요한 정보가 검색 결과에 얼마나 포함되어 있는지 평가해요.','기준 정보 4개|검색 문맥 확인|3개 포함|3 / 4 = 0.75','환불 기간과 배송비 중 환불 기간만 검색되었다면 필요한 근거를 놓친 셈이에요.','Ragas의 참조 기반 평가는 정답 또는 기준 문맥이 필요해요.','recall','faithfulness,hit'],
['context-precision','Context Precision','검색 문맥 정밀도','관련 있는 문서가 검색 순위의 앞쪽에 배치되는지를 평가해요.','검색 결과|관련 여부 판정|순위별 정밀도|종합 점수','관련 문서가 1위에 있는 경우와 5위에 있는 경우를 구분할 수 있어요.','평가 구현의 정의에 따라 계산 방식이 달라질 수 있어요.','eval','context-recall,reranker'],
['hit','Hit@K','상위 K개 적중률','적어도 하나의 정답 문서가 상위 K개 결과에 포함된 질의의 비율이에요.','질문 10개|Top-3 검색|8개 적중|Hit@3 = 80%','FAQ 검색 실험에서 10개 질문 중 8개가 정답 문서를 찾았다면 Hit@3은 0.8이에요.','정답 문서가 몇 개나 검색되었는지 모두 측정하는 Recall@K와는 달라요.','eval','topk,context-recall'],
['ragas','RAGAS','LLM 애플리케이션 평가 프레임워크','검색과 생성 단계의 품질을 여러 지표로 평가하는 도구예요.','질문 + 답변 + 문맥|평가 지표 선택|평가|품질 리포트','Faithfulness와 Context Recall을 같이 측정해 답변 문제와 검색 문제를 구분해요.','LLM 평가자의 편향, 평가 비용, 기준 데이터 품질을 고려하고 사람 검토도 병행하세요.','eval','faithfulness,context-precision,context-recall'],
]}
];
SOURCES.serve=['Hugging Face · vLLM inference engine','https://huggingface.co/docs/inference-endpoints/engines/vllm'];
groups.push({title:'모델 서빙과 운영',en:'AI Infrastructure',items:[
['serving','Model Serving','모델 서빙','학습된 모델을 로드하고 외부 요청에 추론 결과를 반환하는 서비스 운영 방식이에요.','클라이언트|API 서버|추론 워커 · GPU|결과 반환','FastAPI 요청을 별도 추론 워커로 전달해 모델을 재사용해요.','API 프로세스마다 모델을 중복 로드하면 GPU 메모리가 부족할 수 있어요.','serve','vram,batching,kv-cache'],
['vram','VRAM','GPU 메모리','GPU가 연산할 모델 가중치, 활성값, 캐시 등을 저장하는 메모리예요.','모델 가중치|KV Cache|중간 계산값|GPU 메모리 사용량','8GB GPU에서 여러 모델을 동시에 로드하면 메모리 한도를 넘길 수 있어요.','VRAM 용량과 GPU 연산 속도는 서로 다른 자원이에요.','serve','serving,kv-cache,quantization'],
['kv-cache','KV Cache','키·값 캐시','이미 계산한 Attention의 Key와 Value를 저장해 다음 토큰 생성 시 재사용하는 방식이에요.','이전 토큰|K · V 저장|새 토큰 계산|캐시 재사용','문장을 생성할 때 이전 토큰의 K,V를 매번 다시 계산하지 않아도 돼요.','문맥 길이와 동시 요청 수가 늘면 캐시 메모리도 증가해요.','serve','attention,vram,batching'],
['batching','Continuous Batching','연속 배칭','처리 중인 요청 묶음에 새 요청을 동적으로 넣고 완료된 요청을 빼는 스케줄링 방식이에요.','요청 A · B 실행|A 완료|새 요청 C 투입|B · C 실행','짧은 응답이 끝나면 다른 요청이 그 자리를 사용해 GPU 활용도를 높여요.','배치가 커지면 처리량이 늘어도 개별 요청 지연이 커질 수 있어요.','serve','serving,kv-cache'],
['quantization','Quantization','양자화','모델 값을 더 적은 비트로 표현해 메모리와 연산 부담을 줄이는 방법이에요.','FP16 가중치|정밀도 축소|INT8 / INT4 등|추론','제한된 GPU에서 더 큰 모델의 가중치를 올릴 때 활용해요.','정확도와 실제 가속 효과는 모델, 방식, 하드웨어에 따라 달라요.','serve','vram,serving'],
]});
const articles=groups.flatMap(g=>g.items.map(a=>({id:a[0],title:a[1],ko:a[2],desc:a[3],flow:a[4].split('|'),example:a[5],note:a[6],source:SOURCES[a[7]],related:a[8].split(','),group:g.title,en:g.en})));
// Supplementary concepts researched during the feature upgrade.
const seedAdditions = [
{id:'colbert',title:'ColBERT',ko:'토큰 단위 의미 검색',desc:'문장 전체를 하나의 벡터로 압축하지 않고 토큰별 임베딩을 비교해 문서 관련도를 계산하는 검색 구조예요.',flow:['질의 토큰 임베딩','문서 토큰 임베딩','토큰별 최대 유사도','검색 점수 합산'],example:'상품 설명의 정확한 표현과 의미가 비슷한 구절을 함께 찾을 때 활용할 수 있어요.',note:'토큰별 벡터를 저장하므로 단일 벡터 검색보다 인덱스 공간과 연산이 늘 수 있어요.',source:['ColBERT · 공식 저장소','https://github.com/stanford-futuredata/ColBERT'],related:['bge','embedding','reranker'],group:'검색 증강 생성',en:'RAG'},
{id:'qdrant',title:'Qdrant',ko:'벡터 데이터베이스',desc:'벡터와 JSON 메타데이터를 함께 저장하고 조건을 적용해 유사한 벡터를 검색하는 데이터베이스예요.',flow:['임베딩 + 메타데이터','Qdrant 컬렉션','필터 + 유사도 검색','검색 결과'],example:'상품 카테고리나 정책의 적용 범위를 먼저 제한하고 의미 기반 검색을 수행할 수 있어요.',note:'검색에 자주 사용하는 메타데이터에는 적절한 payload 인덱스를 설계하세요.',source:['Qdrant · Payload','https://qdrant.tech/documentation/concepts/payload/'],related:['vector-db','faiss','index'],group:'벡터 검색과 저장소',en:'Vector Search'},
{id:'lora',title:'LoRA',ko:'저랭크 적응',desc:'사전 학습 모델의 가중치는 고정하고 작은 저랭크 행렬을 학습해 필요한 변경량을 표현하는 효율적인 미세 조정 방법이에요.',flow:['기존 가중치 W 고정','작은 행렬 A · B 학습','저랭크 변화량 ΔW','업무 특화 모델'],example:'모델 전체를 다시 학습시키기 어려운 GPU 환경에서 특정 업무에 적응시키는 방법으로 활용할 수 있어요.',note:'학습해야 할 파라미터는 줄지만 모델 자체의 가중치와 활성값을 저장하는 메모리는 여전히 필요해요.',source:['Hugging Face · LoRA','https://huggingface.co/docs/peft/package_reference/lora'],related:['finetune','vram','quantization'],group:'LLM과 딥러닝',en:'Model Fundamentals'}];
articles.push(...seedAdditions);

// Plain-language explanations: one concise sentence per concept.
const plainExplanations = {
  rag:'시험을 볼 때 기억에만 의존하지 않고 참고서를 먼저 찾아 답을 쓰는 것과 같아요.',
  chunking:'두꺼운 책을 한꺼번에 읽지 않고 필요한 부분만 찾아볼 수 있도록 작은 메모로 나누는 일이에요.',
  embedding:'서로 비슷한 뜻의 문장이나 사진을 지도 위 가까운 위치에 놓는 것과 같아요.',
  bge:'한국어든 영어든 문장의 뜻을 숫자로 표현해 비슷한 내용을 찾아주는 도구예요.',
  retriever:'도서관에서 질문과 관련 있을 만한 책을 골라 가져오는 사서 같은 역할이에요.',
  reranker:'먼저 찾은 후보 중에서 질문에 가장 잘 맞는 자료를 다시 골라 순서를 바꾸는 일이에요.',
  hybrid:'책의 제목에 들어 있는 단어와 책이 실제로 다루는 내용을 함께 살펴 찾는 방식이에요.',
  rrf:'여러 심사위원의 순위를 모아 종합 순위를 정하는 방법과 같아요.',
  threshold:'합격선을 정해 놓고 기준을 넘긴 결과만 받아들이는 것과 같아요.',
  topk:'검색 결과가 아무리 많아도 가장 적합한 몇 개만 골라 보는 방식이에요.',
  token:'모델이 글을 읽을 수 있도록 문장을 작은 글조각으로 나누는 일이에요.',
  kiwi:'한국어 문장에서 단어와 조사를 구분하고 각각의 역할을 알려주는 문법 선생님 같아요.',
  morpheme:'문장을 레고 조각처럼 뜻이나 문법 역할을 가진 작은 단위로 분해하는 일이에요.',
  bm25:'찾는 단어가 문서에 얼마나 중요하게 등장하는지 따져 순위를 매기는 검색 방식이에요.',
  tfidf:'누구나 쓰는 흔한 단어보다 특정 문서를 잘 구별해 주는 단어에 더 큰 점수를 주는 방식이에요.',
  faiss:'수많은 사진이나 문장 중 비슷한 것을 빠르게 찾아주는 검색 도구예요.',
  'vector-db':'비슷한 물건이나 글을 찾을 수 있도록 특징과 부가 정보를 함께 보관하는 창고예요.',
  index:'책 뒤의 색인처럼 필요한 정보를 빠르게 찾을 수 있게 미리 정리해 둔 구조예요.',
  cosine:'두 사람이 같은 방향을 바라보고 있는지 비교하듯 두 대상의 특징이 얼마나 비슷한 방향인지 재는 방법이에요.',
  llm:'수많은 글을 학습해 질문에 답하거나 문장의 다음 부분을 이어 쓰는 AI예요.',
  transformer:'글을 읽을 때 여러 단어가 서로 어떤 관계인지 한꺼번에 살펴 문맥을 이해하도록 돕는 구조예요.',
  attention:'긴 문장을 읽으며 지금 답을 만드는 데 중요한 단어나 문맥에 더 집중하는 방식이에요.',
  finetune:'이미 많은 것을 배운 사람에게 특정 업무에 필요한 추가 교육을 하는 것과 같아요.',
  agent:'시키는 일을 완료할 때까지 필요한 도구를 골라 쓰고 다음 행동을 결정하는 AI 비서예요.',
  orchestrator:'여러 담당자의 일정을 조율하고 맡은 작업의 순서와 결과를 관리하는 프로젝트 매니저 같아요.',
  router:'문의 내용을 보고 알맞은 담당 부서로 연결해 주는 안내 데스크 같아요.',
  supervisor:'여러 담당자의 진행 상황을 살피면서 다음에 누가 일할지 판단하는 팀장 같은 역할이에요.',
  tool:'AI가 말로만 답하지 않고 계산기나 검색기 같은 외부 도구를 실제로 사용하도록 하는 기능이에요.',
  langgraph:'어떤 일을 먼저 하고 언제 다른 길로 가야 하는지 표시한 작업 흐름도를 따라 AI를 실행하는 도구예요.',
  checkpoint:'게임에서 중간 저장을 해 두면 껐다 켜도 이어서 할 수 있는 것과 같아요.',
  faithfulness:'답안에 적힌 내용이 실제 참고 자료에 근거하고 있는지 확인하는 채점 기준이에요.',
  'context-recall':'요리에 필요한 재료 목록 중 얼마나 빠짐없이 준비했는지 확인하는 것과 같아요.',
  'context-precision':'검색 결과 앞쪽에 정말 필요한 자료가 얼마나 잘 모여 있는지 확인하는 기준이에요.',
  hit:'여러 질문에 대해 검색 결과 상위 몇 개 안에 정답이 하나라도 있었던 질문의 비율이에요.',
  ragas:'AI가 필요한 자료를 잘 찾고 근거 있는 답변을 했는지 여러 기준으로 채점하는 도구예요.',
  serving:'만들어진 AI 모델을 사람들이 실제로 요청해서 사용할 수 있도록 서비스로 제공하는 일이에요.',
  vram:'GPU가 일을 할 때 필요한 모델과 중간 계산 내용을 올려두는 작업 책상 같은 메모리예요.',
  'kv-cache':'이미 계산해 둔 내용을 메모해 놓고 다음 단계에서 다시 사용해 시간을 아끼는 방법이에요.',
  batching:'식당에서 한 손님의 요리가 끝나는 즉시 빈 조리 공간에 새 주문을 넣는 운영 방식과 같아요.',
  quantization:'숫자를 더 적은 자릿수로 표현해 저장 공간을 줄이듯 모델의 숫자 표현을 가볍게 만드는 방법이에요.',
  colbert:'문장 전체를 한 번에 비교하는 대신 작은 글조각끼리 짝을 맞춰 관련성을 찾는 검색 방식이에요.',
  qdrant:'비슷한 상품을 찾으면서 가격이나 종류 같은 조건으로도 골라낼 수 있는 저장소예요.',
  lora:'이미 완성된 모델 전체를 고치지 않고 작은 보조 부품만 훈련해 새로운 업무에 적응시키는 방식이에요.'
};
articles.forEach(a=>{a.plain=plainExplanations[a.id]});
