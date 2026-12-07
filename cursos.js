/* Grades dos cursos da EQ: QI (grade 2024 e grade até 2024/2, integral e noturno), Engenharia de Alimentos e Engenharia de Bioprocessos.
   Extraídas das grades curriculares recomendadas (PDFs da Escola). Pré-requisitos das disciplinas exclusivas de cada curso foram lidos das setas da grade: confira no SIGA. */
const CURSO_PL={
 "qi-int":`CDR001|Escolha Restrita I|1|2|||45
EEG111|Fundamentos de Desenho Técnico|1|3|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
EQW112|Introdução a Processos Químicos e Bioquímicos|1|3|||45
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
FIS111|Física Experimental I|2|1||FIT112|30
FIT112|Física I-A|2|4||MAC118|60
IQA121|Química Analítica|2|4|IQG115||60
IQA122|Química Analítica Exp. I|2|2||IQA121|60
IQO128|Química Orgânica I EQ|2|4|IQG115||60
IQO130|Química Orgânica Exp. I EQ|2|2||IQO128|45
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQA243|Química Analítica Exp. II|3|2|IQA122||60
IQF231|Termodinâmica Clássica|3|3|MAC128||45
IQG231|Química Experimental EQ|3|2|IQA122||60
IQO235|Química Orgânica II EQ|3|4|IQO128||60
EQE358|Métodos Numéricos Aplicados a Proc. Químicos|4|3|MAC128||45
IQB248|Bioquímica EQ|4|5|IQO128||90
IQF353|Equilíbrio de Fases Multicomponentes|4|2|IQF231||30
IQF362|Fenômenos de Superfície e Eletroquímica|4|3|IQF231||45
IQO246|Química Orgânica Exp. II EQ|4|2|IQO130|IQO235|45
MAE125|Álgebra Linear II EQ|4|4|MAC128||60
EQB353|Microbiologia Industrial|5|3|IQB248||60
EQE350|Fenômenos de Transporte|5|4|||60
EQE360|Ciências Sociais Int. Economia|5|3|||45
EQI365|Ciência dos Materiais|5|4|IQO235,IQF362||60
IQF367|Físico-Química Exp.|5|1|IQG231,IQF231||30
MAD469|Estatística|5|4|MAC128||60
EQB475|Bioprocessos Industriais|6|4|EQB353||60
EQE359|Termodinâmica|6|4|IQF231,IQF353||60
EQE470|Administração e Organização Industrial|6|3|EQE360||45
EQI071|Mineralogia|6|3|||45
EQI366|Química Ambiental|6|4|IQG115||60
IQG244|Química Inorgânica|6|4|IQG231||60
EQB476|Tecnologia de Bioprocessos Exp.|7|2|EQB353||60
EQE364|Cinética Química e Reatores|7|5|EQE359||75
EQE367|Operações de Separação|7|4|||60
EQE486|Planejamento e Avaliação de Projetos|7|3|EQE470||45
EQI471|Processos Inorgânicos I|7|4|IQG244||60
EQI473|Eletroquímica Aplicada|7|2|||30
EQO364|Tecnologia Orgânica I|7|4|||60
EQI067|Tratamento de Resíduos Industriais|8|3|||45
EQI472|Processos Inorgânicos Exp.|8|2|IQG244|EQI471|60
EQI481|Processos Inorgânicos II|8|4|||60
EQO099|Análise Orgânica Instrumental|8|3|IQO235||45
EQO472|Tecnologia Orgânica II|8|4|||60
EQWY07|Atividade Complementar VII|8|1|||45
EQE592|Segurança e Prevenção de Perdas|9|3|EQE367||45
EQO594|Qualidade na Indústria Química|9|3|MAD469||45
EQO595|Tecnologia Orgânica Exp.|9|2|EQO364||60
ER2|Escolha Restrita II|9|3|||60
PROJ|Projeto Final ou Monografia (Escolha Restrita III)|9|2|EQE367||15
EQWU91|Estágio Supervisionado Obrigatório|10|2|||0`,
 "qi-not":`EEG111|Fundamentos de Desenho Técnico|1|3|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
EQW112|Introdução a Processos Químicos e Bioquímicos|1|3|||45
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
FIS111|Física Experimental I|2|1||FIT112|30
FIT112|Física I-A|2|4||MAC118|60
IQA121|Química Analítica|2|4|IQG115||60
IQA122|Química Analítica Exp. I|2|2||IQA121|60
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQO128|Química Orgânica I EQ|3|4|IQG115||60
IQO130|Química Orgânica Exp. I EQ|3|2||IQO128|45
EQE358|Métodos Numéricos Aplicados a Proc. Químicos|4|3|MAC128||45
IQF231|Termodinâmica Clássica|4|3|MAC128||45
IQG231|Química Experimental EQ|4|2|IQA122||60
IQO235|Química Orgânica II EQ|4|4|IQO128||60
MAE125|Álgebra Linear II EQ|4|4|MAC128||60
IQA243|Química Analítica Exp. II|5|2|IQA122||60
IQB248|Bioquímica EQ|5|5|IQO128||90
IQF353|Equilíbrio de Fases Multicomponentes|5|2|IQF231||30
IQF362|Fenômenos de Superfície e Eletroquímica|5|3|IQF231||45
IQO246|Química Orgânica Exp. II EQ|5|2|IQO130|IQO235|45
EQE350|Fenômenos de Transporte|6|4|||60
EQE359|Termodinâmica|6|4|IQF231,IQF353||60
IQF367|Físico-Química Exp.|6|1|IQG231,IQF231||30
MAD469|Estatística|6|4|MAC128||60
CDR001|Escolha Restrita I|7|2|||45
EQB353|Microbiologia Industrial|7|3|IQB248||60
EQE360|Ciências Sociais Int. Economia|7|3|IQA122||45
EQI365|Ciência dos Materiais|7|4|IQO235,IQF362||60
IQG244|Química Inorgânica|7|4|IQG231||60
EQB475|Bioprocessos Industriais|8|4|EQB353||60
EQE364|Cinética Química e Reatores|8|5|EQE359||75
EQE470|Administração e Organização Industrial|8|3|EQE360||45
EQI366|Química Ambiental|8|4|IQG115||60
EQI472|Processos Inorgânicos Exp.|8|2|IQG244|EQI471|60
EQWY07|Atividade Complementar VII|8|1|||45
EQB476|Tecnologia de Bioprocessos Exp.|9|2|EQB353||60
EQI071|Mineralogia|9|3|||45
EQI471|Processos Inorgânicos I|9|4|IQG244||60
EQI473|Eletroquímica Aplicada|9|2|||30
EQO364|Tecnologia Orgânica I|9|4|||60
EQE367|Operações de Separação|10|4|||60
EQE486|Planejamento e Avaliação de Projetos|10|3|EQE470||45
EQO472|Tecnologia Orgânica II|10|4|||60
ER2|Escolha Restrita II|10|3|||45
EQI067|Tratamento de Resíduos Industriais|11|3|||45
EQI481|Processos Inorgânicos II|11|4|||60
EQO099|Análise Orgânica Instrumental|11|3|IQO235||45
EQO594|Qualidade na Indústria Química|11|3|MAD469||45
EQO595|Tecnologia Orgânica Exp.|11|2|EQO364||60
PROJ|Projeto Final ou Monografia (Escolha Restrita III)|11|2|EQE367||15
EQE592|Segurança e Prevenção de Perdas|12|3|EQE367||45
EQWU91|Estágio Supervisionado Obrigatório|12|2|||0`,
 "qi-int04":`CDR001|Escolha Restrita I|1|2|||45
EEG111|Fundamentos de Desenho Técnico|1|3|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
EQW112|Introdução a Processos Químicos e Bioquímicos|1|3|||45
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
FIS111|Física Experimental I|2|1||FIT112|30
FIT112|Física I-A|2|4||MAC118|60
IQA121|Química Analítica|2|4|IQG115||60
IQA122|Química Analítica Exp. I|2|2||IQA121|60
IQO128|Química Orgânica I EQ|2|4|IQG115||60
IQO130|Química Orgânica Exp. I EQ|2|2||IQO128|45
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQA243|Química Analítica Exp. II|3|2|IQA122||60
IQF241|Termodinâmica Clássica|3|4|MAC128,IQG115||60
IQG231|Química Experimental EQ|3|2|IQA122||60
IQO235|Química Orgânica II EQ|3|4|IQO128||60
MAC238|Cálculo Diferencial e Integral III|3|4|MAC128||60
IQB248|Bioquímica EQ|4|5|IQO128||90
IQF351|Fenômenos de Superfície e Eletroquímica|4|4|IQF241||60
IQF353|Equilíbrio de Fases Multicomponentes|4|2|IQF241||30
IQO246|Química Orgânica Exp. II EQ|4|2|IQO130|IQO235|45
MAC248|Cálculo Diferencial e Integral IV|4|4|MAC238||60
MAE125|Álgebra Linear II EQ|4|4|MAC128||60
EQB353|Microbiologia Industrial|5|3|IQB248||60
EQE350|Fenômenos de Transporte|5|4|||60
EQE360|Ciências Sociais Int. Economia|5|3|||45
EQI365|Ciência dos Materiais|5|4|IQO235,IQF351||60
IQF361|Introdução à Química Quântica|5|4|MAC238,FIM230||60
IQF367|Físico-Química Exp.|5|1|IQG231,IQF241||30
MAD469|Estatística|5|4|MAC128||60
EQB475|Bioprocessos Industriais|6|4|EQB353||60
EQE359|Termodinâmica|6|4|IQF241,IQF353||60
EQE470|Administração e Organização Industrial|6|3|EQE360||45
EQI071|Mineralogia|6|3|||45
EQI366|Química Ambiental|6|4|IQG115||60
IQA364|Análise Instrumental|6|1|IQA243,IQF361||30
IQG244|Química Inorgânica|6|4|IQF361,IQG231||60
EQB476|Tecnologia de Bioprocessos Exp.|7|2|EQB353||60
EQE364|Cinética Química e Reatores|7|5|EQE359,MAC248||75
EQE367|Operações de Separação|7|4|||60
EQE486|Planejamento e Avaliação de Projetos|7|3|EQE470||45
EQI471|Processos Inorgânicos I|7|4|IQG244||60
EQI473|Eletroquímica Aplicada|7|2|||30
EQO364|Tecnologia Orgânica I|7|4|||60
EQE480|Instrumentação e Controle Industrial|8|3|||45
EQI067|Tratamento de Resíduos Industriais|8|3|||45
EQI472|Processos Inorgânicos Exp.|8|2|IQG244|EQI471|60
EQI481|Processos Inorgânicos II|8|4|||60
EQO099|Análise Orgânica Instrumental|8|3|IQO235||45
EQO472|Tecnologia Orgânica II|8|4|||60
EQE592|Segurança e Prevenção de Perdas|9|3|EQE367||45
EQO594|Qualidade na Indústria Química|9|3|MAD469||45
EQO595|Tecnologia Orgânica Exp.|9|2|EQO364||60
ER2|Escolha Restrita II|9|3|||60
PROJ|Projeto Final ou Monografia (Escolha Restrita III)|9|2|EQE367||0
EQWU91|Estágio Supervisionado Obrigatório|10|2|||0`,
 "qi-not04":`EEG111|Fundamentos de Desenho Técnico|1|3|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
EQW112|Introdução a Processos Químicos e Bioquímicos|1|3|||45
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
FIS111|Física Experimental I|2|1||FIT112|30
FIT112|Física I-A|2|4||MAC118|60
IQA121|Química Analítica|2|4|IQG115||60
IQA122|Química Analítica Exp. I|2|2||IQA121|60
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQO128|Química Orgânica I EQ|3|4|IQG115||60
IQO130|Química Orgânica Exp. I EQ|3|2||IQO128|45
MAC238|Cálculo Diferencial e Integral III|3|4|MAC128||60
IQF241|Termodinâmica Clássica|4|4|MAC128,IQG115||60
IQG231|Química Experimental EQ|4|2|IQA122||60
IQO235|Química Orgânica II EQ|4|4|IQO128||60
MAC248|Cálculo Diferencial e Integral IV|4|4|MAC238||60
MAE125|Álgebra Linear II EQ|4|4|MAC128||60
IQA243|Química Analítica Exp. II|5|2|IQA122||60
IQB248|Bioquímica EQ|5|5|IQO128||90
IQF351|Fenômenos de Superfície e Eletroquímica|5|4|IQF241||60
IQF353|Equilíbrio de Fases Multicomponentes|5|2|IQF241||30
IQO246|Química Orgânica Exp. II EQ|5|2|IQO130|IQO235|45
EQE350|Fenômenos de Transporte|6|4|||60
EQE359|Termodinâmica|6|4|IQF241,IQF353||60
IQF361|Introdução à Química Quântica|6|4|MAC238,FIM230||60
IQF367|Físico-Química Exp.|6|1|IQG231,IQF241||30
MAD469|Estatística|6|4|MAC128||60
CDR001|Escolha Restrita I|7|2|||45
EQB353|Microbiologia Industrial|7|3|IQB248||60
EQE360|Ciências Sociais Int. Economia|7|3|||45
EQI365|Ciência dos Materiais|7|4|IQO235,IQF351||60
IQA364|Análise Instrumental|7|1|IQA243,IQF361||30
IQG244|Química Inorgânica|7|4|IQF361,IQG231||60
EQB475|Bioprocessos Industriais|8|4|EQB353||60
EQE364|Cinética Química e Reatores|8|5|EQE359,MAC248||75
EQE470|Administração e Organização Industrial|8|3|EQE360||45
EQI366|Química Ambiental|8|4|IQG115||60
EQI472|Processos Inorgânicos Exp.|8|2|IQG244|EQI471|60
EQB476|Tecnologia de Bioprocessos Exp.|9|2|EQB353||60
EQI071|Mineralogia|9|3|||45
EQI471|Processos Inorgânicos I|9|4|IQG244||60
EQI473|Eletroquímica Aplicada|9|2|||30
EQO364|Tecnologia Orgânica I|9|4|||60
EQE367|Operações de Separação|10|4|||60
EQE480|Instrumentação e Controle Industrial|10|3|||45
EQE486|Planejamento e Avaliação de Projetos|10|3|EQE470||45
EQO472|Tecnologia Orgânica II|10|4|||60
ER2|Escolha Restrita II|10|3|||45
EQI067|Tratamento de Resíduos Industriais|11|3|||45
EQI481|Processos Inorgânicos II|11|4|||60
EQO099|Análise Orgânica Instrumental|11|3|IQO235||45
EQO594|Qualidade na Indústria Química|11|3|MAD469||45
EQO595|Tecnologia Orgânica Exp.|11|2|EQO364||60
PROJ|Projeto Final ou Monografia (Escolha Restrita III)|11|2|EQE367||0
EQE592|Segurança e Prevenção de Perdas|12|3|EQE367||45
EQWU91|Estágio Supervisionado Obrigatório|12|2|||0`,
 "ea":`EQB066|Princípios da Indústria de Alimentos|1|3|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
FIS111|Física Experimental I|1|1||FIT112|30
FIT112|Física I-A|1|4||MAC118|60
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
CDR001|Escolha Restrita I|2|2|||45
EEG111|Fundamentos de Desenho Técnico|2|3|||45
IQA121|Química Analítica|2|4|IQG115||60
IQA122|Química Analítica Exp. I|2|2|IQG115|IQA121|60
IQG231|Química Experimental EQ|2|2|||60
IQO128|Química Orgânica I EQ|2|4|IQG115||60
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
EQI365|Ciência dos Materiais|3|4|||60
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQF231|Termodinâmica Clássica|3|3|||45
IQO130|Química Orgânica Exp. I EQ|3|2|IQO128||45
IQO235|Química Orgânica II EQ|3|4|IQO128||60
MAC238|Cálculo Diferencial e Integral III|3|4|MAC128||60
EQE358|Métodos Numéricos Aplicados a Proc. Químicos|4|3|MAC128|MAE245|45
EQE359|Termodinâmica|4|4|IQF231||60
IQA364|Análise Instrumental|4|2|IQA121,IQA122||30
IQB248|Bioquímica EQ|4|5|IQO128||90
IQF362|Fenômenos de Superfície e Eletroquímica|4|3|IQF231||45
MAC248|Cálculo Diferencial e Integral IV|4|4|MAC238||60
MAE245|Álgebra Linear II EQ|4|4|MAC128||60
EQB363|Microbiologia de Alimentos|5|3|IQB248||60
EQE357|Mecânica dos Fluidos|5|4|MAC238,FIT112||60
EQI595|Acondicionamento e Embalagem de Alimentos|5|2|EQI365||30
IQB351|Química de Alimentos|5|4|IQB248||90
IQB356|Bioquímica de Alimentos|5|3|IQB248||45
IQF353|Equilíbrio de Fases Multicomponentes|5|2|IQF231||30
MAD469|Estatística|5|4|MAC128||60
EQB062|Métodos de Conservação de Alimentos|6|2|EQB363||30
EQB069|Tecnologia de Cereais, Raízes e Tubérculos|6|4|EQB363,IQB351||60
EQB361|Tecnologia de Carnes e Derivados|6|4|EQB363,IQB356||60
EQB592|Análise Sensorial de Alimentos|6|4|MAD469||60
EQE360|Ciências Sociais Int. Economia|6|3|||45
EQE368|Transferência de Calor|6|4|EQE357,EQE358||60
INE475|Nutrição Básica|6|3|IQB356||45
EQB068|Tecnologia de Frutas e Hortaliças|7|4|EQB363,IQB351||60
EQB371|Tecnologia de Leite e Derivados|7|4|EQB363,IQB356||60
EQB470|Fundamentos de Engenharia Bioquímica|7|3|EQB363||45
EQE400|Modelagem Dinâmica de Processos|7|3|EQE358||45
EQE470|Administração e Organização Industrial|7|3|EQE360||45
EQE473|Operações Unitárias I|7|4|EQE357,EQE359||60
EQE476|Transferência de Massa|7|3|EQE357,EQE359|EQE368|45
EQWY07|Atividade Complementar VII|7|1|||45
EQB486|Aditivos e Coadjuvantes na Indústria de Alimentos|8|2|EQB068||30
EQB487|Tecnologia de Bebidas|8|4|EQB363,IQB351||60
EQE477|Operações Unitárias na Indústria de Alimentos|8|4|||60
EQE486|Planejamento e Avaliação de Projetos|8|3|EQE470||45
EQE487|Controle e Instrumentação de Processos|8|4|EQE400||60
EQE489|Engenharia de Processos|8|4|EQE400||60
ER2|Escolha Restrita II|8|3|||45
EQB485|Engenharia do Meio Ambiente|9|4|EQB363||60
EQB598|Legislação e Segurança de Alimentos|9|4|||60
EQE491|Laboratório de Engenharia de Alimentos|9|2|||45
EQWX08|Projeto Final|9|1|||60
EQWU95|Estágio Supervisionado Obrigatório|10|2|||0`,
 "eb":`EEG111|Fundamentos de Desenho Técnico|1|3|||45
EQB061|Biossegurança|1|2|||45
EQB111|Introdução à Engenharia de Bioprocessos|1|2|||45
EQE112|Introdução a Cálculo de Processos|1|3|||45
IQG115|Química Geral EQ|1|4|||60
MAC118|Cálculo Diferencial e Integral I|1|6|||90
CDR001|Escolha Restrita I|2|2|||45
EQB121|Bioanálises Exp.|2|3|||45
FIS111|Física Experimental I|2|1||FIT112|30
FIT112|Física I-A|2|4||MAC118|60
IQA121|Química Analítica|2|4|IQG115||60
IQG121|Química Geral II|2|4|IQG115||60
IQG231|Química Experimental EQ|2|2|IQG115||60
IQO128|Química Orgânica I EQ|2|4|IQG115||60
MAC128|Cálculo Diferencial e Integral II|2|4|MAC118||60
BMH230|Biologia Celular|3|3|||45
CFB632|Biofísica|3|3|||45
FIM230|Física III-A|3|4|FIT112,MAC128||60
FIN231|Física Experimental III|3|1|FIS111|FIM230|30
IQF241|Termodinâmica Clássica|3|4|MAC128,IQG115||60
IQO130|Química Orgânica Exp. I EQ|3|2||IQO128|45
IQO235|Química Orgânica II EQ|3|4|IQO128||60
MAC238|Cálculo Diferencial e Integral III|3|4|MAC128||60
EQO241|Análise Orgânica Instrumental|4|3|IQO235||60
IQB358|Bioquímica I|4|4|IQG121,IQO235||45
IQF353|Equilíbrio de Fases Multicomponentes|4|2|IQF241||30
IQF362|Fenômenos de Superfície e Eletroquímica|4|3|IQF241||45
IQO243|Química de Biomoléculas|4|2|IQO235||30
MAC248|Cálculo Diferencial e Integral IV|4|4|MAC238||60
MAE245|Álgebra Linear II EQ|4|4|MAC128||60
EQE357|Mecânica dos Fluidos|5|4|MAC238,FIT112||60
EQE358|Métodos Numéricos Aplicados a Proc. Químicos|5|3|MAC128|MAE245|45
EQI365|Ciência dos Materiais|5|4|IQO235,IQF362||60
EQO593|Processos Químicos de Biomassa e Derivados|5|3|IQO235||45
IQB362|Bioquímica II|5|2|IQB358,IQF241||30
IQF367|Físico-Química Exp.|5|1|IQG231,IQF241||30
MAD469|Estatística|5|4|MAC128||60
EQB362|Microbiologia Aplicada a Bioprocessos|6|5|IQB362||90
EQB365|Biotecnologia Ambiental|6|4|IQB362||60
EQB472|Processos Metabólicos e Biomoléculas|6|3|IQB362||45
EQE360|Ciências Sociais Int. Economia|6|3|||45
EQE368|Transferência de Calor|6|4|EQE357,EQE358||60
EQE473|Operações Unitárias I|6|4|EQE357||60
EQO361|Processamento de Biomassas Exp.|6|2|EQO593||45
EQB073|Ciências Ômicas e Pós-Genômica|7|3|EQB472||45
EQB470|Fundamentos de Engenharia Bioquímica|7|3|EQB362||45
EQE400|Modelagem Dinâmica de Processos|7|3|EQE358||45
EQE470|Administração e Organização Industrial|7|3|EQE360||45
EQE476|Transferência de Massa|7|3|EQE357|EQE368|45
EQE492|Operações Unitárias de Bioprocessos|7|4|||60
IQB478|Biologia Molecular|7|4|EQB362||60
EQB480|Engenharia de Biorreatores|8|3|EQB470||45
EQB488|Engenharia Bioquímica Exp. I|8|1|EQB470||30
EQB489|Engenharia de Reações Enzimáticas|8|3|IQB362||45
EQE486|Planejamento e Avaliação de Projetos|8|3|EQE470||45
EQE487|Controle e Instrumentação de Processos|8|4|EQE400||60
EQE489|Engenharia de Processos|8|4|EQE400||60
EQWY07|Atividade Complementar VII|8|1|||45
IQB484|Biotecnologia Vegetal|8|4|IQB362||75
EQB590|Engenharia Bioquímica II|9|2|EQB470||45
EQE592|Segurança e Prevenção de Perdas|9|3|EQE489||45
EQE595|Modelagem e Simulação Molecular|9|3|||45
EQI590|Biomateriais e Biocorrosão|9|2|||30
EQWX09|Projeto ou Monografia (Escolha Restrita III)|9|1|||60
ER2|Escolha Restrita II|9|3|||45
EQWU97|Estágio Supervisionado Obrigatório|10|2|||0`,
};
/* cursos disponíveis; metas de créditos das eletivas vêm do quadro "Especificação curricular" de cada grade */
const CURSOS={
 eq:{n:'Engenharia Química',s:'Eng. Química',cats:{er:7,cond:12,livre:8}},
 'qi-int':{n:'Química Industrial · Integral (grade 2024)',s:'Química Industrial',cats:{er:6,cond:9,livre:3}},
 'qi-not':{n:'Química Industrial · Noturno (grade 2024)',s:'Química Industrial',cats:{er:6,cond:9,livre:3}},
 'qi-int04':{n:'Química Industrial · Integral (grade até 2024/2)',s:'Química Industrial',cats:{er:7,cond:12,livre:8}},
 'qi-not04':{n:'Química Industrial · Noturno (grade até 2024/2)',s:'Química Industrial',cats:{er:7,cond:12,livre:8}},
 ea:{n:'Engenharia de Alimentos',s:'Eng. de Alimentos',cats:{er:5,cond:10,livre:7}},
 eb:{n:'Engenharia de Bioprocessos',s:'Eng. de Bioprocessos',cats:{er:8,cond:9,livre:4}}};
const EQ_PL=PL.map(x=>Object.assign({},x,{pre:x.pre.slice(),co:x.co.slice()}));
const cursoK=()=>{const k=S&&S.me&&S.me.curso;return CURSOS[k]?k:'eq'};
const cursoNome=(k=cursoK())=>CURSOS[k].n;
const cursoCurto=(k=cursoK())=>CURSOS[k].s;
let NPER=10,CURSO_ATUAL='';
/* troca a grade em uso sem recarregar: PL, PM, horas, setas do mapa e metas de créditos */
function applyCurso(k){k=CURSOS[k]?k:'eq';
 const L=k=='eq'?EQ_PL.map(x=>Object.assign({},x,{pre:x.pre.slice(),co:x.co.slice()})):CURSO_PL[k].split('\n').map(l=>{const a=l.split('|');return{c:a[0],n:a[1],p:+a[2],cr:+a[3],pre:a[4]?a[4].split(','):[],co:a[5]?a[5].split(','):[],ch:+a[6]||0}});
 PL.length=0;L.forEach(x=>PL.push(x));Object.keys(PM).forEach(c=>delete PM[c]);PL.forEach(x=>PM[x.c]=x);
 NPER=Math.max(10,...PL.map(x=>x.p));CURSO_ATUAL=k;
 if(typeof CH_OB=='object')PL.forEach(x=>{if(x.ch&&!CH_OB[x.c])CH_OB[x.c]=x.ch});
 if(typeof HIVE_PRE!='undefined'){HIVE_PRE.length=0;PL.forEach(x=>x.pre.forEach(p=>{if(PM[p])HIVE_PRE.push([p,x.c])}))}
 if(typeof CATS=='object'){const c=CURSOS[k].cats;CATS.ob[1]=PL.filter(x=>!['CDR001','ER2','PROJ'].includes(x.c)).reduce((a,x)=>a+x.cr,0);CATS.er[1]=c.er;CATS.cond[1]=c.cond;CATS.livre[1]=c.livre}}
applyCurso(cursoK());
