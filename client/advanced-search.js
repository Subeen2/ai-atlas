// Each row defines an independently authored concept with a source and concrete diagram.
const advancedIds=[];
function addAdvanced(title,en,anchor,rows){
 if(!groups.some(g=>g.title===title))groups.push({title,en,items:[]});
 for(const row of rows.trim().split('\n')){
  const [id,name,ko,desc,flow,example,note,plain,source]=row.split('|');
  if(!source||!plain||articles.some(a=>a.id===id))throw Error('Invalid advanced concept: '+id);
  articles.push({id,title:name,ko,desc,flow:flow.split('>'),example,note,plain,source:['공식 문서 및 원자료',source],related:[anchor],group:title,en});
  advancedIds.push(id);
 }
}
addAdvanced('임베딩과 검색 모델','Embedding & Retrieval','embedding',`
e5|Multilingual E5|다국어 임베딩 모델|다국어 질의와 문서를 벡터로 변환하고 의미가 가까운 쌍을 검색하는 모델 계열이에요.|질의·문서>각각 E5 인코딩>벡터 유사도|한국어 FAQ 검색에서 BGE-M3와 Hit@K를 비교해요.|모델 카드의 query·passage 접두어 또는 instruction 규칙을 지켜야 해요.|서로 다른 언어의 문장도 뜻이 비슷하면 가까운 위치에 놓는 모델이에요.|https://huggingface.co/intfloat/multilingual-e5-large
sbert|Sentence-BERT (SBERT)|문장 의미 임베딩|BERT 계열 인코더를 문장 쌍 비교에 적합하도록 학습해 고정 길이 벡터를 만들어요.|문장 A·B>독립 인코딩>코사인 유사도|유사 문의를 묶어 FAQ 중복을 줄여요.|일반 BERT의 출력이 그대로 검색용 문장 벡터가 되는 것은 아니에요.|문장마다 의미를 나타내는 숫자표를 만들어 비교하기 쉽게 하는 모델이에요.|https://arxiv.org/abs/1908.10084
sentence-transformers|Sentence Transformers|임베딩·재순위화 라이브러리|SentenceTransformer와 CrossEncoder 등으로 임베딩 생성 및 검색·재순위화 모델을 활용하는 Python 라이브러리예요.|문장 목록>모델 로드>벡터·점수 반환|E5나 BGE 모델을 동일한 평가 파이프라인에서 비교해요.|라이브러리와 내부에 로드하는 모델을 구분하세요.|여러 문장 검색 모델을 같은 방식으로 다룰 수 있게 해 주는 도구 상자예요.|https://github.com/huggingface/sentence-transformers
jina-embeddings|Jina Embeddings|텍스트 임베딩 모델 계열|문장과 문서의 의미를 벡터로 변환하는 Jina AI 모델 계열이에요. 모델별 지원 언어와 입력 길이가 달라요.|문서>Jina 인코더>의미 벡터|긴 한국어 상품 설명의 검색 성능을 비교해요.|버전별 task 설정, 차원, 라이선스를 확인하세요.|글의 뜻을 숫자로 바꿔 비슷한 글을 찾게 하는 모델 계열이에요.|https://huggingface.co/jinaai/jina-embeddings-v3
text-embedding-3|text-embedding-3|OpenAI 임베딩 모델|OpenAI API에서 텍스트를 벡터로 변환하는 임베딩 모델 계열이에요.|문자열>임베딩 API>벡터 저장|FAQ 문서와 질의를 같은 임베딩 모델로 처리해요.|API 사용 비용, 데이터 반출 정책과 벡터 차원을 확인하세요.|서비스에 문장을 보내 뜻을 나타내는 숫자표를 받는 방식이에요.|https://platform.openai.com/docs/guides/embeddings
bge-reranker|BGE Reranker|BGE 재순위화 모델|질의와 후보 문서를 함께 평가해 관련성 점수를 생성하고 검색 순서를 개선하는 모델 계열이에요.|질의 + 후보 문서>Cross-Encoder>재정렬|Top-20에서 관련 문서 3개를 다시 선별해요.|임베딩 BGE와 구분하고 추가 지연 시간을 평가하세요.|먼저 찾아온 자료 중 질문에 가장 잘 맞는 것을 다시 고르는 모델이에요.|https://huggingface.co/BAAI/bge-reranker-v2-m3
splade|SPLADE|학습 기반 희소 검색|언어 모델을 이용해 단어의 확장 및 중요도 가중치를 학습하고 희소 벡터 검색에 활용하는 모델이에요.|문서>언어 모델>희소 단어 가중치>검색|키워드 일치에 의미 확장을 더해 검색해요.|희소성 규제와 인덱스 크기, 검색 품질을 비교해야 해요.|원문에 없는 관련 단어까지 고려해 검색용 단어 목록을 만드는 모델이에요.|https://github.com/naver/splade
bi-encoder|Bi-Encoder|독립 인코딩 구조|질의와 문서를 각각 인코딩해 벡터 유사도를 비교하는 구조예요. 문서 벡터를 미리 저장할 수 있어요.|질의→벡터 A>문서→벡터 B>유사도|대량 문서에서 후보를 빠르게 검색해요.|질의와 문서의 세밀한 상호작용은 Cross-Encoder보다 제한적일 수 있어요.|자료와 질문을 따로 숫자표로 만들고 빠르게 비교하는 방식이에요.|https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html
cross-encoder|Cross-Encoder|쌍 입력 인코딩 구조|질의와 후보 문서를 하나의 입력으로 처리해 직접 관련성 점수를 계산하는 구조예요.|질의 + 문서>공동 인코딩>관련도 점수|Retriever의 Top-20 후보를 재순위화해요.|모든 문서와 쌍을 만들면 비용이 커져 보통 후보에 적용해요.|질문과 자료를 함께 읽고 실제로 얼마나 맞는지 꼼꼼히 채점하는 방식이에요.|https://sbert.net/examples/cross_encoder/applications/README.html
dense-retrieval|Dense Retrieval|밀집 벡터 검색|여러 차원의 실수 벡터로 의미를 표현하고 벡터 사이의 거리로 검색하는 방법이에요.|질의 임베딩>벡터 인덱스>가까운 문서|“택배 요금”으로 배송비 안내를 찾아요.|고유명사나 상품 코드는 희소 검색이 유리할 수 있어요.|단어가 달라도 뜻이 비슷한 글을 찾아주는 검색 방식이에요.|https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html
sparse-retrieval|Sparse Retrieval|희소 벡터 검색|대부분의 차원이 0인 단어 기반 표현을 만들어 일치하는 특징의 가중치로 검색하는 방법이에요.|질의 토큰>희소 가중치>역색인 검색|정확한 제품 코드나 정책명을 찾아요.|BM25와 학습 기반 SPLADE는 같은 방식이 아니에요.|문서에서 중요한 단어가 얼마나 일치하는지 중심으로 자료를 찾는 방식이에요.|https://www.elastic.co/docs/solutions/search
`);
addAdvanced('자연어 처리','NLP','token',`
konlpy|KoNLPy|한국어 자연어 처리 라이브러리|여러 한국어 형태소 분석기와 말뭉치를 Python에서 이용할 수 있게 제공해요.|한국어 문장>분석기 선택>형태소·품사|Okt와 MeCab의 검색 전처리 결과를 비교해요.|분석기별 설치 방법과 결과가 달라요.|한국어 문장을 여러 분석 도구로 나눠 볼 수 있는 도구 모음이에요.|https://konlpy.org/en/stable/
mecab|MeCab / MeCab-ko|형태소 분석기|일본어 분석기 MeCab 계열을 한국어 사전과 모델로 적응시킨 MeCab-ko를 한국어 분석에 사용해요.|문장>사전·분석 모델>형태소·품사|뉴스 문장을 명사 중심으로 색인해요.|일반 MeCab과 한국어용 사전·패키지를 구분하세요.|한국어 문장을 단어와 조사 같은 작은 문법 조각으로 나누는 도구예요.|https://konlpy.org/en/stable/api/konlpy.tag/
okt|Okt|Open Korean Text 분석기|한국어 텍스트를 토큰·품사 단위로 분석하고 정규화, 어간 처리 등을 지원하는 도구예요.|한국어 문장>정규화·토큰화>품사|구어체 상품 후기에서 명사를 추출해요.|분석기 품질은 도메인과 문체별로 비교해야 해요.|일상적인 한국어 글을 정리하고 단어의 역할을 알려주는 도구예요.|https://konlpy.org/en/stable/api/konlpy.tag/
bert|BERT|양방향 문맥 인코더|Transformer 인코더를 마스킹된 단어 예측 등으로 학습해 양쪽 문맥을 이해하는 언어 모델이에요.|문장·마스크>양방향 Attention>문맥 표현|문장 분류와 개체명 인식 모델의 기반으로 사용해요.|자유로운 다음 토큰 생성용 모델과 역할이 달라요.|문장 앞뒤를 함께 읽어 단어의 의미를 파악하는 모델이에요.|https://huggingface.co/docs/transformers/model_doc/bert
kobert|KoBERT|한국어 특화 BERT|한국어 말뭉치와 토크나이저로 사전 학습된 BERT 계열 모델이에요.|한국어 문장>전용 토큰화>BERT 표현|한국어 감성 분류를 미세 조정해요.|모델의 학습 데이터와 도메인 적합성을 검증하세요.|한국어 문장을 잘 이해하도록 미리 공부시킨 BERT 모델이에요.|https://github.com/SKTBrain/KoBERT
roberta|RoBERTa|BERT 학습 개선 모델|BERT 구조를 바탕으로 더 많은 데이터와 학습 방식 조정 등으로 사전학습을 개선한 모델이에요.|말뭉치>동적 마스킹>인코더 학습|텍스트 분류용 사전학습 모델을 비교해요.|RoBERTa 자체와 다국어 XLM-R을 구분하세요.|BERT를 가르치는 방식을 개선해 더 나은 언어 표현을 배우게 한 모델이에요.|https://huggingface.co/docs/transformers/main/model_doc/roberta
ngram|N-gram|연속 토큰 묶음|문자나 단어의 연속된 N개 단위를 특징으로 만드는 방법이에요.|문장 토큰>연속 2개·3개>빈도·특징|“배송 비용” 같은 연속 표현을 검색 특징에 넣어요.|N이 클수록 희귀 조합이 많아질 수 있어요.|단어를 하나씩만 보지 않고 바로 옆의 단어도 묶어 보는 방식이에요.|https://scikit-learn.org/stable/modules/feature_extraction.html
stopwords|Stopwords|불용어|특정 검색이나 분석에서 정보량이 낮다고 판단해 제외하는 단어 목록이에요.|토큰 목록>불용어 필터>검색 특징|일반 문서 검색에서 너무 흔한 표현을 제외해요.|부정어·도메인 핵심어를 제거하면 뜻이 바뀔 수 있어요.|검색에 별 도움이 되지 않는 흔한 단어를 골라 빼는 방식이에요.|https://scikit-learn.org/stable/modules/feature_extraction.html
bpe|BPE|빈도 기반 서브워드 토큰화|자주 함께 등장하는 기호 쌍을 반복적으로 결합해 어휘를 만드는 토큰화 방식이에요.|문자 단위>빈번한 쌍 병합>서브워드 어휘|희귀 단어를 여러 서브워드로 표현해요.|토크나이저의 실제 토큰 단위가 형태소와 같지는 않아요.|자주 붙어 나오는 글자 조각을 하나의 조각으로 합치는 방법이에요.|https://huggingface.co/learn/llm-course/chapter6/5
sentencepiece|SentencePiece|서브워드 토크나이저 도구|원문 문자열에서 BPE 또는 Unigram 방식 등으로 토큰화 모델을 학습하고 변환하는 도구예요.|원문>토크나이저 학습>토큰 ID|한국어와 영어가 섞인 문장의 어휘를 학습해요.|SentencePiece는 단일 알고리즘 이름이 아니에요.|띄어쓰기에만 의존하지 않고 글을 작은 조각으로 나누는 도구예요.|https://github.com/google/sentencepiece
ner|NER|개체명 인식|문장 속 인물, 장소, 기관, 상품명 등 특정 유형의 개체 구간을 찾아 분류하는 작업이에요.|문장>토큰별 태깅>개체 구간|상품 문의에서 브랜드와 제품명을 추출해요.|개체명 유형은 업무별 정의와 학습 데이터가 필요해요.|글 속에서 사람 이름이나 장소처럼 중요한 고유 정보를 찾아 표시하는 일이에요.|https://huggingface.co/docs/transformers/tasks/token_classification
pos-tagging|POS Tagging|품사 태깅|문장의 토큰이나 형태소에 명사, 동사, 조사 등 문법적 역할을 붙이는 작업이에요.|문장>토큰·형태소>품사 태그|한국어 검색에서 명사와 주요 동사를 선택해요.|분석기마다 품사 코드와 분해 방식이 달라요.|문장 안의 각 단어가 명사인지 동사인지 역할을 표시하는 일이에요.|https://konlpy.org/en/stable/api/konlpy.tag/
`);
addAdvanced('벡터 검색과 저장소','Vector Search','vector-db',`
ann|ANN|근사 최근접 이웃 검색|모든 벡터를 정확히 비교하는 대신 후보 탐색 범위를 줄여 가까운 벡터를 빠르게 찾는 방식이에요.|질의 벡터>근사 인덱스 탐색>가까운 후보|수백만 이미지에서 Top-K를 찾아요.|속도와 Recall@K 사이의 균형을 측정하세요.|전체를 하나씩 비교하지 않고 가까울 가능성이 높은 자료만 빠르게 찾는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
knn|KNN|K 최근접 이웃|거리 기준으로 가까운 K개의 데이터를 찾거나 이웃의 라벨로 분류하는 방법이에요.|질의>거리 계산>K개 이웃|유사 스케치 5개를 찾아요.|검색과 KNN 분류를 구별하고 거리 기준을 선택하세요.|나와 가장 닮은 몇 명을 찾고 그 정보를 이용하는 방법이에요.|https://scikit-learn.org/stable/modules/neighbors.html
hnsw|HNSW|계층 그래프 인덱스|여러 층의 그래프에서 멀리 이동한 뒤 가까운 이웃으로 좁혀 가는 ANN 인덱스예요.|상위 그래프>하위 그래프 탐색>근접 후보|상품 벡터의 저지연 근사 검색에 사용해요.|탐색 폭과 그래프 연결 수가 메모리와 재현율에 영향을 줘요.|큰 길에서 작은 골목으로 이동하며 목표와 가까운 위치를 찾는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
ivf|IVF|역파일 클러스터 인덱스|벡터들을 중심점 기준 클러스터로 나눈 뒤 질의와 가까운 일부 그룹만 탐색하는 방식이에요.|벡터 군집화>가까운 중심점 선택>그룹 후보 검색|대량 상품 검색에서 nprobe를 조정해요.|인덱스 학습 데이터와 탐색 클러스터 수를 검증하세요.|상품을 비슷한 종류별로 나눈 뒤 가까운 진열대만 찾아보는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
flat-index|Flat Index|정확 전체 비교 인덱스|모든 벡터와 질의 사이의 거리를 계산해 정확한 상위 결과를 찾는 방식이에요.|질의>전체 벡터 비교>정확 Top-K|ANN 품질 비교의 기준으로 사용해요.|데이터가 커지면 계산 시간과 저장 용량이 증가해요.|모든 후보를 빠짐없이 비교해 가장 가까운 것을 찾는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
pq|PQ|Product Quantization 벡터 압축|벡터를 여러 부분으로 나누고 각 부분을 코드북의 대표값으로 근사해 저장 공간을 줄여요.|벡터 분할>코드북으로 압축>근사 거리|대규모 이미지 인덱스의 메모리를 줄여요.|압축 오차로 검색 순위 품질이 낮아질 수 있어요.|긴 숫자표를 작은 대표 코드로 바꿔 저장 공간을 줄이는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/Faiss-indexes
l2-distance|L2 Distance|유클리드 거리|두 벡터의 대응 성분 차이를 제곱해 합한 뒤 제곱근을 취한 거리예요.|벡터 A·B>성분 차이>제곱합의 제곱근|이미지 임베딩에서 가까운 후보를 찾을 수 있어요.|FAISS L2는 일반적으로 제곱 L2 거리를 반환해요.|지도 위 두 지점 사이의 직선 거리를 숫자 벡터에서 계산하는 방식이에요.|https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances
inner-product|Inner Product|벡터 내적|벡터의 대응 성분끼리 곱해 더한 값으로 방향 및 길이의 영향을 함께 받아요.|벡터 A·B>성분별 곱>합산 점수|정규화된 벡터에서 코사인 유사도와 같은 순위를 얻어요.|정규화하지 않으면 벡터 길이가 결과에 영향을 줘요.|두 숫자표의 같은 위치를 곱해 더해 얼마나 잘 맞는지 보는 계산이에요.|https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances
milvus|Milvus|벡터 데이터베이스|벡터 검색과 메타데이터 필터링을 제공하고 대규모 검색을 지원하는 벡터 DB예요.|임베딩 저장>인덱스·필터>유사 검색|많은 상품 이미지의 벡터와 속성을 검색해요.|운영 방식과 인덱스 종류, 데이터 규모에 따라 선택하세요.|비슷한 이미지나 글을 빠르게 찾기 위한 전문 데이터 저장소예요.|https://milvus.io/docs
chroma|ChromaDB|벡터 저장 및 검색 도구|임베딩과 문서·메타데이터를 컬렉션 단위로 저장하고 유사 검색을 제공해요.|문서·벡터>컬렉션 저장>질의 검색|로컬 RAG 실험을 빠르게 구성해요.|실제 서비스 환경에서는 영속성, 동시성, 확장 요구사항을 확인하세요.|자료를 의미 기준으로 찾을 수 있게 간편하게 정리하는 저장소예요.|https://docs.trychroma.com/docs/overview/introduction
elasticsearch|Elasticsearch|검색 및 분석 엔진|역색인 기반 텍스트 검색과 집계, 벡터 검색 등을 제공하는 검색 시스템이에요.|문서 색인>검색 쿼리·필터>순위 결과|BM25와 벡터 검색을 결합해요.|DB 대체가 아닌 검색 요구사항과 동기화 전략을 설계하세요.|많은 문서를 미리 정리해 단어와 의미로 빠르게 찾는 검색 엔진이에요.|https://www.elastic.co/docs/solutions/search
opensearch|OpenSearch|분산 검색·분석 엔진|문서 색인과 검색, 로그 분석, 벡터 검색 등을 제공하는 오픈소스 분산 엔진이에요.|문서·로그>인덱스>검색·집계|기업 내부의 상품 검색과 운영 로그를 조회해요.|Elasticsearch와 버전별 API 및 플러그인 호환성을 확인하세요.|많은 자료와 시스템 기록을 모아 빠르게 검색하고 분석하는 엔진이에요.|https://docs.opensearch.org/latest/intro/
`);
