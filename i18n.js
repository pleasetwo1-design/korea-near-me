// Korea Near Me - 화면 문구 (10개 언어)
// en 영어, ja 일본어, zh-CN 중국어 간체, zh-TW 중국어 번체, fr 프랑스어,
// es 스페인어, pt 포르투갈어, de 독일어, ru 러시아어, ko 한국어
window.LANGS = [
  ["en", "English"], ["ja", "日本語"], ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"],
  ["fr", "Français"], ["es", "Español"], ["pt", "Português"], ["de", "Deutsch"],
  ["ru", "Русский"], ["ko", "한국어"],
];

window.I18N = {
  en: {
    tagline: "Toilets, pharmacies, clinics & free Wi-Fi around you",
    cat_wifi: "Free Wi-Fi", cat_medical: "Clinics & Hospitals", cat_pharmacy: "Pharmacies",
    cat_restaurant: "Tourist Restaurants", cat_stay: "Guesthouses",
    near_me: "Near me", locating: "Finding your location…",
    loc_denied: "Location is off. Showing central Seoul. Move the map to explore.",
    zoom_in: "Zoom in to see places", no_results: "Nothing nearby in the selected categories.",
    nearby: "Nearby", call: "Call", directions: "Directions", show_driver: "Show to taxi driver",
    driver_note: "Please take me to this place.", close: "Close", ssid: "Network name",
    ap_count: "access points", departments: "Departments", updated: "Data updated",
    source: "Source: Ministry of the Interior and Safety (Korea) public data; Seoul Metro (station names); Korea Tourism Organization (festival names)",
    language: "Language", loading: "Loading…",
    t_clinic: "Clinic", t_dental: "Dental clinic", t_kmed: "Korean medicine",
    t_health_center: "Public health center", t_general_hospital: "General hospital",
    t_hospital: "Hospital", t_care_hospital: "Long-term care hospital",
    t_mental_hospital: "Psychiatric hospital", t_midwife: "Midwifery", t_pharmacy: "Pharmacy",
    t_wifi: "Free Wi-Fi", t_restaurant: "Tourist restaurant", t_homestay: "Guesthouse",
    t_hanok: "Hanok stay",
  },
  ja: {
    tagline: "近くのトイレ・薬局・病院・無料Wi-Fi",
    cat_wifi: "無料Wi-Fi", cat_medical: "病院・医院", cat_pharmacy: "薬局",
    cat_restaurant: "観光レストラン", cat_stay: "ゲストハウス",
    near_me: "現在地", locating: "現在地を確認しています…",
    loc_denied: "位置情報がオフです。ソウル中心部を表示しています。地図を動かして探せます。",
    zoom_in: "拡大すると場所が表示されます", no_results: "選んだカテゴリーの場所が近くにありません。",
    nearby: "近くの場所", call: "電話", directions: "道案内", show_driver: "タクシー運転手に見せる",
    driver_note: "この場所まで行ってください。", close: "閉じる", ssid: "ネットワーク名",
    ap_count: "台のアクセスポイント", departments: "診療科", updated: "データ更新",
    source: "出典：韓国 行政安全部 公共データ、ソウル交通公社（駅名）、韓国観光公社（お祭りの名前）", language: "言語", loading: "読み込み中…",
    t_clinic: "医院", t_dental: "歯科", t_kmed: "韓医院（韓方）", t_health_center: "保健所",
    t_general_hospital: "総合病院", t_hospital: "病院", t_care_hospital: "療養病院",
    t_mental_hospital: "精神科病院", t_midwife: "助産院", t_pharmacy: "薬局", t_wifi: "無料Wi-Fi",
    t_restaurant: "観光レストラン", t_homestay: "ゲストハウス", t_hanok: "韓屋ステイ",
  },
  "zh-CN": {
    tagline: "附近的厕所、药店、诊所和免费Wi-Fi",
    cat_wifi: "免费Wi-Fi", cat_medical: "诊所和医院", cat_pharmacy: "药店",
    cat_restaurant: "旅游餐厅", cat_stay: "民宿",
    near_me: "我的位置", locating: "正在获取您的位置…",
    loc_denied: "定位未开启，正在显示首尔市中心。可拖动地图查看。",
    zoom_in: "放大地图即可查看地点", no_results: "附近没有所选类别的地点。",
    nearby: "附近", call: "拨打电话", directions: "路线", show_driver: "出示给出租车司机",
    driver_note: "请带我去这个地方。", close: "关闭", ssid: "网络名称",
    ap_count: "个接入点", departments: "诊疗科目", updated: "数据更新",
    source: "来源：韩国行政安全部公共数据、首尔交通公社（站名）、韩国旅游发展局（庆典名称）", language: "语言", loading: "加载中…",
    t_clinic: "诊所", t_dental: "牙科", t_kmed: "韩医院（中医）", t_health_center: "保健所",
    t_general_hospital: "综合医院", t_hospital: "医院", t_care_hospital: "疗养医院",
    t_mental_hospital: "精神科医院", t_midwife: "助产院", t_pharmacy: "药店", t_wifi: "免费Wi-Fi",
    t_restaurant: "旅游餐厅", t_homestay: "民宿", t_hanok: "韩屋住宿",
  },
  "zh-TW": {
    tagline: "附近的廁所、藥局、診所和免費Wi-Fi",
    cat_wifi: "免費Wi-Fi", cat_medical: "診所和醫院", cat_pharmacy: "藥局",
    cat_restaurant: "觀光餐廳", cat_stay: "民宿",
    near_me: "我的位置", locating: "正在取得您的位置…",
    loc_denied: "定位未開啟，正在顯示首爾市中心。可拖曳地圖查看。",
    zoom_in: "放大地圖即可查看地點", no_results: "附近沒有所選類別的地點。",
    nearby: "附近", call: "撥打電話", directions: "路線", show_driver: "出示給計程車司機",
    driver_note: "請帶我去這個地方。", close: "關閉", ssid: "網路名稱",
    ap_count: "個存取點", departments: "診療科目", updated: "資料更新",
    source: "來源：韓國行政安全部公共資料、首爾交通公社（站名）、韓國觀光公社（慶典名稱）", language: "語言", loading: "載入中…",
    t_clinic: "診所", t_dental: "牙科", t_kmed: "韓醫院（中醫）", t_health_center: "保健所",
    t_general_hospital: "綜合醫院", t_hospital: "醫院", t_care_hospital: "療養醫院",
    t_mental_hospital: "精神科醫院", t_midwife: "助產院", t_pharmacy: "藥局", t_wifi: "免費Wi-Fi",
    t_restaurant: "觀光餐廳", t_homestay: "民宿", t_hanok: "韓屋住宿",
  },
  fr: {
    tagline: "Toilettes, pharmacies, cliniques et Wi-Fi gratuit autour de vous",
    cat_wifi: "Wi-Fi gratuit", cat_medical: "Cliniques et hôpitaux", cat_pharmacy: "Pharmacies",
    cat_restaurant: "Restaurants touristiques", cat_stay: "Maisons d'hôtes",
    near_me: "Autour de moi", locating: "Recherche de votre position…",
    loc_denied: "Localisation désactivée. Affichage du centre de Séoul. Déplacez la carte pour explorer.",
    zoom_in: "Zoomez pour voir les lieux", no_results: "Aucun lieu à proximité pour ces catégories.",
    nearby: "À proximité", call: "Appeler", directions: "Itinéraire", show_driver: "Montrer au chauffeur de taxi",
    driver_note: "Emmenez-moi à cet endroit, s'il vous plaît.", close: "Fermer", ssid: "Nom du réseau",
    ap_count: "points d'accès", departments: "Spécialités", updated: "Données mises à jour",
    source: "Source : données publiques du ministère coréen de l'Intérieur et de la Sécurité ; Seoul Metro (noms des stations) ; Korea Tourism Organization (noms des festivals)",
    language: "Langue", loading: "Chargement…",
    t_clinic: "Clinique", t_dental: "Cabinet dentaire", t_kmed: "Médecine coréenne",
    t_health_center: "Centre de santé public", t_general_hospital: "Hôpital général",
    t_hospital: "Hôpital", t_care_hospital: "Hôpital de soins de longue durée",
    t_mental_hospital: "Hôpital psychiatrique", t_midwife: "Sage-femme", t_pharmacy: "Pharmacie",
    t_wifi: "Wi-Fi gratuit", t_restaurant: "Restaurant touristique", t_homestay: "Maison d'hôtes",
    t_hanok: "Séjour en hanok",
  },
  es: {
    tagline: "Baños, farmacias, clínicas y Wi-Fi gratis cerca de ti",
    cat_wifi: "Wi-Fi gratis", cat_medical: "Clínicas y hospitales", cat_pharmacy: "Farmacias",
    cat_restaurant: "Restaurantes turísticos", cat_stay: "Casas de huéspedes",
    near_me: "Cerca de mí", locating: "Buscando tu ubicación…",
    loc_denied: "La ubicación está desactivada. Mostrando el centro de Seúl. Mueve el mapa para explorar.",
    zoom_in: "Acerca el mapa para ver lugares", no_results: "No hay lugares cercanos en las categorías elegidas.",
    nearby: "Cerca", call: "Llamar", directions: "Cómo llegar", show_driver: "Mostrar al taxista",
    driver_note: "Por favor, lléveme a este lugar.", close: "Cerrar", ssid: "Nombre de la red",
    ap_count: "puntos de acceso", departments: "Especialidades", updated: "Datos actualizados",
    source: "Fuente: datos públicos del Ministerio del Interior y Seguridad de Corea; Seoul Metro (nombres de estaciones); Korea Tourism Organization (nombres de festivales)",
    language: "Idioma", loading: "Cargando…",
    t_clinic: "Clínica", t_dental: "Clínica dental", t_kmed: "Medicina coreana",
    t_health_center: "Centro de salud público", t_general_hospital: "Hospital general",
    t_hospital: "Hospital", t_care_hospital: "Hospital de larga estancia",
    t_mental_hospital: "Hospital psiquiátrico", t_midwife: "Partería", t_pharmacy: "Farmacia",
    t_wifi: "Wi-Fi gratis", t_restaurant: "Restaurante turístico", t_homestay: "Casa de huéspedes",
    t_hanok: "Estancia en hanok",
  },
  pt: {
    tagline: "Banheiros, farmácias, clínicas e Wi-Fi grátis perto de você",
    cat_wifi: "Wi-Fi grátis", cat_medical: "Clínicas e hospitais", cat_pharmacy: "Farmácias",
    cat_restaurant: "Restaurantes turísticos", cat_stay: "Pousadas",
    near_me: "Perto de mim", locating: "Procurando sua localização…",
    loc_denied: "A localização está desativada. Mostrando o centro de Seul. Mova o mapa para explorar.",
    zoom_in: "Aproxime o mapa para ver os locais", no_results: "Nenhum local por perto nas categorias escolhidas.",
    nearby: "Por perto", call: "Ligar", directions: "Como chegar", show_driver: "Mostrar ao taxista",
    driver_note: "Por favor, leve-me a este lugar.", close: "Fechar", ssid: "Nome da rede",
    ap_count: "pontos de acesso", departments: "Especialidades", updated: "Dados atualizados",
    source: "Fonte: dados públicos do Ministério do Interior e Segurança da Coreia; Seoul Metro (nomes das estações); Korea Tourism Organization (nomes dos festivais)",
    language: "Idioma", loading: "Carregando…",
    t_clinic: "Clínica", t_dental: "Clínica odontológica", t_kmed: "Medicina coreana",
    t_health_center: "Centro de saúde público", t_general_hospital: "Hospital geral",
    t_hospital: "Hospital", t_care_hospital: "Hospital de cuidados prolongados",
    t_mental_hospital: "Hospital psiquiátrico", t_midwife: "Parteira", t_pharmacy: "Farmácia",
    t_wifi: "Wi-Fi grátis", t_restaurant: "Restaurante turístico", t_homestay: "Pousada",
    t_hanok: "Hospedagem em hanok",
  },
  de: {
    tagline: "Toiletten, Apotheken, Arztpraxen und kostenloses WLAN in deiner Nähe",
    cat_wifi: "Gratis-WLAN", cat_medical: "Praxen & Kliniken", cat_pharmacy: "Apotheken",
    cat_restaurant: "Touristenrestaurants", cat_stay: "Gästehäuser",
    near_me: "In meiner Nähe", locating: "Standort wird ermittelt…",
    loc_denied: "Standort ist aus. Das Zentrum von Seoul wird angezeigt. Verschieben Sie die Karte, um zu suchen.",
    zoom_in: "Hineinzoomen, um Orte zu sehen", no_results: "Keine Orte der gewählten Kategorien in der Nähe.",
    nearby: "In der Nähe", call: "Anrufen", directions: "Route", show_driver: "Dem Taxifahrer zeigen",
    driver_note: "Bitte bringen Sie mich zu diesem Ort.", close: "Schließen", ssid: "Netzwerkname",
    ap_count: "Zugangspunkte", departments: "Fachrichtungen", updated: "Daten aktualisiert",
    source: "Quelle: Öffentliche Daten des koreanischen Innenministeriums; Seoul Metro (Stationsnamen); Korea Tourism Organization (Festnamen)",
    language: "Sprache", loading: "Wird geladen…",
    t_clinic: "Arztpraxis", t_dental: "Zahnarztpraxis", t_kmed: "Koreanische Medizin",
    t_health_center: "Gesundheitsamt", t_general_hospital: "Allgemeinkrankenhaus",
    t_hospital: "Krankenhaus", t_care_hospital: "Pflegekrankenhaus",
    t_mental_hospital: "Psychiatrische Klinik", t_midwife: "Hebamme", t_pharmacy: "Apotheke",
    t_wifi: "Gratis-WLAN", t_restaurant: "Touristenrestaurant", t_homestay: "Gästehaus",
    t_hanok: "Hanok-Unterkunft",
  },
  ru: {
    tagline: "Туалеты, аптеки, клиники и бесплатный Wi-Fi рядом с вами",
    cat_wifi: "Бесплатный Wi-Fi", cat_medical: "Клиники и больницы", cat_pharmacy: "Аптеки",
    cat_restaurant: "Туристические рестораны", cat_stay: "Гостевые дома",
    near_me: "Рядом со мной", locating: "Определяем ваше местоположение…",
    loc_denied: "Геолокация выключена. Показан центр Сеула. Передвигайте карту для поиска.",
    zoom_in: "Приблизьте карту, чтобы увидеть места", no_results: "Рядом нет мест выбранных категорий.",
    nearby: "Рядом", call: "Позвонить", directions: "Маршрут", show_driver: "Показать таксисту",
    driver_note: "Пожалуйста, отвезите меня сюда.", close: "Закрыть", ssid: "Имя сети",
    ap_count: "точек доступа", departments: "Отделения", updated: "Данные обновлены",
    source: "Источник: открытые данные Министерства внутренних дел и безопасности Кореи; Seoul Metro (названия станций); Korea Tourism Organization (названия фестивалей)",
    language: "Язык", loading: "Загрузка…",
    t_clinic: "Клиника", t_dental: "Стоматология", t_kmed: "Корейская медицина",
    t_health_center: "Государственный медпункт", t_general_hospital: "Многопрофильная больница",
    t_hospital: "Больница", t_care_hospital: "Больница длительного ухода",
    t_mental_hospital: "Психиатрическая больница", t_midwife: "Акушерский пункт", t_pharmacy: "Аптека",
    t_wifi: "Бесплатный Wi-Fi", t_restaurant: "Туристический ресторан", t_homestay: "Гостевой дом",
    t_hanok: "Проживание в ханоке",
  },
  ko: {
    tagline: "내 주변 화장실·약국·병원·무료 와이파이",
    cat_wifi: "무료 와이파이", cat_medical: "병원·의원", cat_pharmacy: "약국",
    cat_restaurant: "관광식당", cat_stay: "외국인 민박·한옥",
    near_me: "내 위치", locating: "위치를 찾는 중…",
    loc_denied: "위치 사용이 꺼져 있어 서울 중심을 보여줍니다. 지도를 움직여 찾아보세요.",
    zoom_in: "지도를 확대하면 장소가 보입니다", no_results: "선택한 분류의 장소가 근처에 없습니다.",
    nearby: "주변", call: "전화", directions: "길찾기", show_driver: "택시 기사에게 보여주기",
    driver_note: "이곳으로 가 주세요.", close: "닫기", ssid: "와이파이 이름",
    ap_count: "개 공유기", departments: "진료과목", updated: "데이터 갱신",
    source: "출처: 행정안전부 공공데이터, 서울교통공사(역 이름), 한국관광공사(축제 영문 이름)", language: "언어", loading: "불러오는 중…",
    t_clinic: "의원", t_dental: "치과", t_kmed: "한의원", t_health_center: "보건소",
    t_general_hospital: "종합병원", t_hospital: "병원", t_care_hospital: "요양병원",
    t_mental_hospital: "정신병원", t_midwife: "조산원", t_pharmacy: "약국", t_wifi: "무료 와이파이",
    t_restaurant: "관광식당", t_homestay: "외국인관광 민박", t_hanok: "한옥체험",
  },
};

// 진료과목 번역 (한국어 이름 → 각 언어). 없는 과목은 영어 → 한국어 순으로 보여줌
// 순서: en, ja, zh-CN, zh-TW, fr, es, pt, de, ru
window.DEPT = {
  "내과": ["Internal medicine", "内科", "内科", "內科", "Médecine interne", "Medicina interna", "Clínica médica", "Innere Medizin", "Терапия"],
  "외과": ["Surgery", "外科", "外科", "外科", "Chirurgie", "Cirugía", "Cirurgia", "Chirurgie", "Хирургия"],
  "소아청소년과": ["Pediatrics", "小児科", "儿科", "兒科", "Pédiatrie", "Pediatría", "Pediatria", "Kinderheilkunde", "Педиатрия"],
  "산부인과": ["Obstetrics & gynecology", "産婦人科", "妇产科", "婦產科", "Gynécologie-obstétrique", "Ginecología y obstetricia", "Ginecologia e obstetrícia", "Frauenheilkunde", "Акушерство и гинекология"],
  "이비인후과": ["ENT (ear, nose, throat)", "耳鼻咽喉科", "耳鼻喉科", "耳鼻喉科", "ORL", "Otorrinolaringología", "Otorrinolaringologia", "HNO", "ЛОР"],
  "안과": ["Ophthalmology (eyes)", "眼科", "眼科", "眼科", "Ophtalmologie", "Oftalmología", "Oftalmologia", "Augenheilkunde", "Офтальмология"],
  "피부과": ["Dermatology (skin)", "皮膚科", "皮肤科", "皮膚科", "Dermatologie", "Dermatología", "Dermatologia", "Dermatologie", "Дерматология"],
  "정형외과": ["Orthopedics", "整形外科", "骨科", "骨科", "Orthopédie", "Traumatología", "Ortopedia", "Orthopädie", "Ортопедия"],
  "신경외과": ["Neurosurgery", "脳神経外科", "神经外科", "神經外科", "Neurochirurgie", "Neurocirugía", "Neurocirurgia", "Neurochirurgie", "Нейрохирургия"],
  "신경과": ["Neurology", "神経内科", "神经内科", "神經內科", "Neurologie", "Neurología", "Neurologia", "Neurologie", "Неврология"],
  "정신건강의학과": ["Psychiatry", "精神科", "精神科", "精神科", "Psychiatrie", "Psiquiatría", "Psiquiatria", "Psychiatrie", "Психиатрия"],
  "비뇨의학과": ["Urology", "泌尿器科", "泌尿外科", "泌尿科", "Urologie", "Urología", "Urologia", "Urologie", "Урология"],
  "비뇨기과": ["Urology", "泌尿器科", "泌尿外科", "泌尿科", "Urologie", "Urología", "Urologia", "Urologie", "Урология"],
  "성형외과": ["Plastic surgery", "形成外科", "整形外科", "整形外科", "Chirurgie plastique", "Cirugía plástica", "Cirurgia plástica", "Plastische Chirurgie", "Пластическая хирургия"],
  "가정의학과": ["Family medicine", "家庭医学科", "家庭医学科", "家庭醫學科", "Médecine générale", "Medicina familiar", "Medicina de família", "Allgemeinmedizin", "Семейная медицина"],
  "재활의학과": ["Rehabilitation medicine", "リハビリテーション科", "康复医学科", "復健科", "Rééducation", "Rehabilitación", "Reabilitação", "Rehabilitationsmedizin", "Реабилитация"],
  "마취통증의학과": ["Anesthesiology & pain", "麻酔科・ペインクリニック", "麻醉疼痛科", "麻醉疼痛科", "Anesthésie et douleur", "Anestesiología y dolor", "Anestesiologia e dor", "Anästhesie & Schmerz", "Анестезиология"],
  "영상의학과": ["Radiology", "放射線科", "放射科", "放射科", "Radiologie", "Radiología", "Radiologia", "Radiologie", "Радиология"],
  "응급의학과": ["Emergency medicine", "救急科", "急诊科", "急診科", "Urgences", "Urgencias", "Emergência", "Notfallmedizin", "Неотложная помощь"],
  "심장혈관흉부외과": ["Cardiothoracic surgery", "心臓血管外科", "心胸外科", "心臟血管外科", "Chirurgie cardiothoracique", "Cirugía cardiotorácica", "Cirurgia cardiotorácica", "Herz-Thorax-Chirurgie", "Кардиохирургия"],
  "결핵과": ["Tuberculosis", "結核科", "结核科", "結核科", "Tuberculose", "Tuberculosis", "Tuberculose", "Tuberkulose", "Фтизиатрия"],
  "직업환경의학과": ["Occupational medicine", "産業医学科", "职业医学科", "職業醫學科", "Médecine du travail", "Medicina laboral", "Medicina do trabalho", "Arbeitsmedizin", "Профпатология"],
  "치과": ["Dentistry", "歯科", "牙科", "牙科", "Dentaire", "Odontología", "Odontologia", "Zahnmedizin", "Стоматология"],
  "통합치의학과": ["General dentistry", "総合歯科", "综合牙科", "綜合牙科", "Dentisterie générale", "Odontología general", "Odontologia geral", "Allgemeine Zahnmedizin", "Общая стоматология"],
  "치과교정과": ["Orthodontics", "矯正歯科", "正畸科", "齒顎矯正科", "Orthodontie", "Ortodoncia", "Ortodontia", "Kieferorthopädie", "Ортодонтия"],
  "소아치과": ["Pediatric dentistry", "小児歯科", "儿童牙科", "兒童牙科", "Dentisterie pédiatrique", "Odontopediatría", "Odontopediatria", "Kinderzahnheilkunde", "Детская стоматология"],
  "치과보철과": ["Prosthodontics", "補綴歯科", "修复科", "贋復牙科", "Prothèse dentaire", "Prostodoncia", "Prótese dentária", "Prothetik", "Ортопедическая стоматология"],
  "치주과": ["Periodontics (gums)", "歯周病科", "牙周科", "牙周病科", "Parodontologie", "Periodoncia", "Periodontia", "Parodontologie", "Пародонтология"],
  "치과보존과": ["Conservative dentistry", "保存歯科", "牙体牙髓科", "牙體復形科", "Dentisterie conservatrice", "Odontología conservadora", "Dentística", "Zahnerhaltung", "Терапевтическая стоматология"],
  "구강악안면외과": ["Oral & maxillofacial surgery", "口腔外科", "口腔颌面外科", "口腔顎面外科", "Chirurgie maxillo-faciale", "Cirugía maxilofacial", "Cirurgia bucomaxilofacial", "Mund-Kiefer-Gesichtschirurgie", "Челюстно-лицевая хирургия"],
  "한방내과": ["Korean medicine (internal)", "韓方内科", "韩医内科", "韓醫內科", "Médecine coréenne interne", "Medicina coreana interna", "Medicina coreana interna", "Koreanische Innere Medizin", "Корейская медицина (терапия)"],
  "침구과": ["Acupuncture", "鍼灸科", "针灸科", "針灸科", "Acupuncture", "Acupuntura", "Acupuntura", "Akupunktur", "Иглоукалывание"],
  "한방재활의학과": ["Korean medicine rehab", "韓方リハビリ科", "韩医康复科", "韓醫復健科", "Rééducation (médecine coréenne)", "Rehabilitación (medicina coreana)", "Reabilitação (medicina coreana)", "Koreanische Reha-Medizin", "Корейская реабилитация"],
  "보건소": ["Public health center", "保健所", "保健所", "保健所", "Centre de santé public", "Centro de salud público", "Centro de saúde público", "Gesundheitsamt", "Медпункт"],
};

// 12/15 추가 문구 (화장실·축제·행사·맛집, 한 종류씩 보기)
(function () {
  const add = {
    en: { cat_toilet: "Toilets", cat_events: "Festivals & Events", cat_food: "Restaurants", t_toilet: "Public toilet", t_festival: "Festival", t_event: "Event", t_food: "Restaurant",
      f_korean: "Korean", f_chinese: "Chinese", f_japanese: "Japanese", f_western: "Western", f_snack: "Snacks", f_buffet: "Buffet",
      nearest: "Nearest {n}", now_on: "Now on", no_events: "No festivals or events here in the next 90 days.", open_hours: "Open hours", closed_now: "Closed now", accessible: "Wheelchair accessible", diaper: "Baby changing table",
      dates: "Dates", time: "Time", place: "Venue", fee: "Admission", about: "About (Korean)", menu: "Main menu (Korean)", translate: "Translate", website: "Website" },
    ja: { cat_toilet: "トイレ", cat_events: "お祭り・イベント", cat_food: "飲食店", t_toilet: "公衆トイレ", t_festival: "お祭り", t_event: "イベント", t_food: "飲食店",
      f_korean: "韓国料理", f_chinese: "中華料理", f_japanese: "日本料理", f_western: "洋食", f_snack: "軽食", f_buffet: "ビュッフェ",
      nearest: "近い順に{n}件", now_on: "開催中", no_events: "この地域で90日以内のお祭り・イベントはありません。", open_hours: "利用時間", closed_now: "現在は利用不可", accessible: "車いす対応", diaper: "おむつ交換台",
      dates: "日程", time: "時間", place: "会場", fee: "料金", about: "内容（韓国語）", menu: "主なメニュー（韓国語）", translate: "翻訳", website: "ウェブサイト" },
    "zh-CN": { cat_toilet: "厕所", cat_events: "庆典·活动", cat_food: "餐厅", t_toilet: "公共厕所", t_festival: "庆典", t_event: "活动", t_food: "餐厅",
      f_korean: "韩餐", f_chinese: "中餐", f_japanese: "日料", f_western: "西餐", f_snack: "小吃", f_buffet: "自助餐",
      nearest: "最近的{n}个", now_on: "进行中", no_events: "此区域90天内没有庆典或活动。", open_hours: "开放时间", closed_now: "现在不开放", accessible: "无障碍", diaper: "婴儿护理台",
      dates: "日期", time: "时间", place: "地点", fee: "费用", about: "介绍（韩语）", menu: "主要菜单（韩语）", translate: "翻译", website: "网站" },
    "zh-TW": { cat_toilet: "廁所", cat_events: "慶典·活動", cat_food: "餐廳", t_toilet: "公共廁所", t_festival: "慶典", t_event: "活動", t_food: "餐廳",
      f_korean: "韓式料理", f_chinese: "中式料理", f_japanese: "日式料理", f_western: "西式料理", f_snack: "小吃", f_buffet: "自助餐",
      nearest: "最近的{n}個", now_on: "進行中", no_events: "此區域90天內沒有慶典或活動。", open_hours: "開放時間", closed_now: "現在不開放", accessible: "無障礙", diaper: "尿布台",
      dates: "日期", time: "時間", place: "地點", fee: "費用", about: "介紹（韓文）", menu: "主要菜單（韓文）", translate: "翻譯", website: "網站" },
    fr: { cat_toilet: "Toilettes", cat_events: "Festivals et événements", cat_food: "Restaurants", t_toilet: "Toilettes publiques", t_festival: "Festival", t_event: "Événement", t_food: "Restaurant",
      f_korean: "Coréen", f_chinese: "Chinois", f_japanese: "Japonais", f_western: "Occidental", f_snack: "Snack", f_buffet: "Buffet",
      nearest: "Les {n} plus proches", now_on: "En cours", no_events: "Aucun festival ni événement ici dans les 90 prochains jours.", open_hours: "Horaires", closed_now: "Fermé maintenant", accessible: "Accessible en fauteuil", diaper: "Table à langer",
      dates: "Dates", time: "Heure", place: "Lieu", fee: "Entrée", about: "Description (coréen)", menu: "Menu principal (coréen)", translate: "Traduire", website: "Site web" },
    es: { cat_toilet: "Baños", cat_events: "Festivales y eventos", cat_food: "Restaurantes", t_toilet: "Baño público", t_festival: "Festival", t_event: "Evento", t_food: "Restaurante",
      f_korean: "Coreana", f_chinese: "China", f_japanese: "Japonesa", f_western: "Occidental", f_snack: "Comida rápida", f_buffet: "Bufé",
      nearest: "Los {n} más cercanos", now_on: "Ahora", no_events: "No hay festivales ni eventos aquí en los próximos 90 días.", open_hours: "Horario", closed_now: "Cerrado ahora", accessible: "Accesible en silla de ruedas", diaper: "Cambiador de bebé",
      dates: "Fechas", time: "Hora", place: "Lugar", fee: "Entrada", about: "Descripción (coreano)", menu: "Menú principal (coreano)", translate: "Traducir", website: "Sitio web" },
    pt: { cat_toilet: "Banheiros", cat_events: "Festivais e eventos", cat_food: "Restaurantes", t_toilet: "Banheiro público", t_festival: "Festival", t_event: "Evento", t_food: "Restaurante",
      f_korean: "Coreana", f_chinese: "Chinesa", f_japanese: "Japonesa", f_western: "Ocidental", f_snack: "Lanches", f_buffet: "Bufê",
      nearest: "Os {n} mais próximos", now_on: "Acontecendo", no_events: "Nenhum festival ou evento aqui nos próximos 90 dias.", open_hours: "Horário", closed_now: "Fechado agora", accessible: "Acessível para cadeira de rodas", diaper: "Trocador de fraldas",
      dates: "Datas", time: "Horário", place: "Local", fee: "Entrada", about: "Descrição (coreano)", menu: "Menu principal (coreano)", translate: "Traduzir", website: "Site" },
    de: { cat_toilet: "Toiletten", cat_events: "Feste & Events", cat_food: "Restaurants", t_toilet: "Öffentliche Toilette", t_festival: "Fest", t_event: "Veranstaltung", t_food: "Restaurant",
      f_korean: "Koreanisch", f_chinese: "Chinesisch", f_japanese: "Japanisch", f_western: "Westlich", f_snack: "Imbiss", f_buffet: "Buffet",
      nearest: "Die {n} nächsten", now_on: "Läuft", no_events: "Hier gibt es in den nächsten 90 Tagen keine Feste oder Events.", open_hours: "Öffnungszeiten", closed_now: "Jetzt geschlossen", accessible: "Rollstuhlgerecht", diaper: "Wickeltisch",
      dates: "Datum", time: "Uhrzeit", place: "Ort", fee: "Eintritt", about: "Beschreibung (Koreanisch)", menu: "Hauptgerichte (Koreanisch)", translate: "Übersetzen", website: "Website",
      tagline: "Kostenloses WLAN, Ärzte & Apotheken in der Nähe" },
    ru: { cat_toilet: "Туалеты", cat_events: "Фестивали и события", cat_food: "Рестораны", t_toilet: "Общественный туалет", t_festival: "Фестиваль", t_event: "Событие", t_food: "Ресторан",
      f_korean: "Корейская", f_chinese: "Китайская", f_japanese: "Японская", f_western: "Европейская", f_snack: "Закусочная", f_buffet: "Шведский стол",
      nearest: "Ближайшие {n}", now_on: "Сейчас", no_events: "Здесь нет фестивалей и событий в ближайшие 90 дней.", open_hours: "Часы работы", closed_now: "Сейчас закрыто", accessible: "Доступно для колясок", diaper: "Пеленальный столик",
      dates: "Даты", time: "Время", place: "Место", fee: "Вход", about: "Описание (на корейском)", menu: "Основное меню (на корейском)", translate: "Перевести", website: "Сайт" },
    ko: { cat_toilet: "화장실", cat_events: "축제·행사", cat_food: "맛집(모범음식점)", t_toilet: "공중화장실", t_festival: "축제", t_event: "공연·행사", t_food: "음식점",
      f_korean: "한식", f_chinese: "중식", f_japanese: "일식", f_western: "양식", f_snack: "분식", f_buffet: "뷔페",
      nearest: "가까운 {n}곳", now_on: "진행 중", no_events: "이 지역에는 90일 안에 열리는 축제·행사가 없습니다.", open_hours: "개방 시간", closed_now: "지금 닫힘", accessible: "장애인 화장실", diaper: "기저귀 교환대",
      dates: "기간", time: "시간", place: "장소", fee: "요금", about: "소개", menu: "주요 메뉴", translate: "번역", website: "홈페이지" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/15 추가 2: 부탁 카드·지도 연결
(function () {
  const add = {
    en: { help_btn: "Ask", help_title: "Show to a Korean", help_note: "Pick a situation. A big Korean sentence appears — show it to staff or someone nearby.", help_show: "👆 Show this screen to a Korean nearby", copy_ko: "Copy Korean name & address", copied: "Copied" },
    ja: { help_btn: "頼む", help_title: "韓国人に見せる", help_note: "場面を選ぶと韓国語の文が大きく表示されます。店員や近くの人に見せてください。", help_show: "👆 この画面を近くの韓国人に見せてください", copy_ko: "韓国語の名前・住所をコピー", copied: "コピーしました" },
    "zh-CN": { help_btn: "求助", help_title: "给韩国人看", help_note: "选择场景后会显示大号韩语句子，给店员或旁边的人看即可。", help_show: "👆 请把这个画面给附近的韩国人看", copy_ko: "复制韩语名称和地址", copied: "已复制" },
    "zh-TW": { help_btn: "求助", help_title: "給韓國人看", help_note: "選擇情境後會顯示大字韓文句子，給店員或旁邊的人看即可。", help_show: "👆 請把這個畫面給附近的韓國人看", copy_ko: "複製韓文名稱和地址", copied: "已複製" },
    fr: { help_btn: "Aide", help_title: "Montrer à un Coréen", help_note: "Choisissez une situation : une phrase en coréen s'affiche en grand. Montrez-la au personnel ou à quelqu'un à côté.", help_show: "👆 Montrez cet écran à un Coréen à proximité", copy_ko: "Copier le nom et l'adresse en coréen", copied: "Copié" },
    es: { help_btn: "Ayuda", help_title: "Mostrar a un coreano", help_note: "Elige una situación y aparecerá una frase grande en coreano. Muéstrala al personal o a alguien cerca.", help_show: "👆 Muestra esta pantalla a un coreano cercano", copy_ko: "Copiar nombre y dirección en coreano", copied: "Copiado" },
    pt: { help_btn: "Ajuda", help_title: "Mostrar a um coreano", help_note: "Escolha uma situação e aparecerá uma frase grande em coreano. Mostre aos funcionários ou a alguém por perto.", help_show: "👆 Mostre esta tela a um coreano por perto", copy_ko: "Copiar nome e endereço em coreano", copied: "Copiado" },
    de: { help_btn: "Hilfe", help_title: "Einem Koreaner zeigen", help_note: "Wählen Sie eine Situation – ein großer koreanischer Satz erscheint. Zeigen Sie ihn dem Personal oder jemandem in der Nähe.", help_show: "👆 Zeigen Sie diesen Bildschirm einem Koreaner in der Nähe", copy_ko: "Koreanischen Namen & Adresse kopieren", copied: "Kopiert" },
    ru: { help_btn: "Помощь", help_title: "Показать корейцу", help_note: "Выберите ситуацию — появится крупная фраза на корейском. Покажите её персоналу или прохожему.", help_show: "👆 Покажите этот экран корейцу рядом", copy_ko: "Копировать название и адрес по-корейски", copied: "Скопировано" },
    ko: { help_btn: "부탁 카드", help_title: "한국인에게 보여주기", help_note: "상황을 고르면 한국어 문장이 크게 나옵니다. (외국인 손님용 화면)", help_show: "", copy_ko: "이름·주소 복사", copied: "복사됨" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/15 추가 3: 구글맵 안내 (구글이 도보·자동차 길찾기를 열면 이 문구와 배너를 빼면 됨)
(function () {
  const add = {
    en: { gmap_note: "Tip: In Korea, Google Maps currently shows only public-transit directions — no walking or driving routes. For walking, use Naver Map or Kakao Map (buttons on each place).", ok: "Got it" },
    ja: { gmap_note: "ヒント：韓国では現在、Googleマップは公共交通の経路案内のみで、徒歩・車のルートは使えません。徒歩はNAVER地図かカカオマップを使ってください（各場所にボタンがあります）。", ok: "わかりました" },
    "zh-CN": { gmap_note: "提示：目前在韩国，谷歌地图只能查公共交通路线，不能查步行和驾车路线。步行请用 Naver 地图或 Kakao 地图（每个地点都有按钮）。", ok: "知道了" },
    "zh-TW": { gmap_note: "提示：目前在韓國，Google 地圖只能查大眾運輸路線，不能查步行和開車路線。步行請用 Naver 地圖或 Kakao 地圖（每個地點都有按鈕）。", ok: "知道了" },
    fr: { gmap_note: "Astuce : en Corée, Google Maps n'affiche actuellement que les itinéraires en transports en commun, pas à pied ni en voiture. À pied, utilisez Naver Map ou Kakao Map (boutons sur chaque lieu).", ok: "Compris" },
    es: { gmap_note: "Consejo: en Corea, Google Maps actualmente solo da rutas en transporte público, no a pie ni en coche. Para caminar, usa Naver Map o Kakao Map (botones en cada lugar).", ok: "Entendido" },
    pt: { gmap_note: "Dica: na Coreia, o Google Maps atualmente só mostra rotas de transporte público, não a pé nem de carro. Para caminhar, use o Naver Map ou o Kakao Map (botões em cada local).", ok: "Entendi" },
    de: { gmap_note: "Tipp: In Korea zeigt Google Maps derzeit nur Routen mit öffentlichen Verkehrsmitteln – keine Fuß- oder Autorouten. Zu Fuß nutzen Sie Naver Map oder Kakao Map (Buttons bei jedem Ort).", ok: "Verstanden" },
    ru: { gmap_note: "Совет: в Корее Google Карты сейчас показывают только маршруты на общественном транспорте — без пеших и автомобильных. Для прогулок используйте Naver Map или Kakao Map (кнопки у каждого места).", ok: "Понятно" },
    ko: { gmap_note: "안내: 한국에서는 현재 구글 지도로 대중교통 길찾기만 되고 도보·자동차 길찾기는 안 됩니다. 걸어갈 때는 네이버 지도나 카카오맵을 쓰세요(장소마다 버튼이 있습니다).", ok: "확인" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/15 추가 4: 숙소 (호텔·한옥 기본 + 가정집 민박 따로)
(function () {
  const add = {
    en: { cat_stay: "Hotels & Hanok", t_hotel: "Hotel", t_hostel: "Hostel", t_homestay: "Homestay (private home)", stay_hotels: "Show hotels & hanok only", stay_home_show: "Also show homestays in private homes",
      homestay_warn: "This is a registered homestay inside someone's home. There is usually no sign, and it may not accept walk-in guests. Book online or call first if a phone number is listed.",
      rooms: "Rooms", no_phone: "No phone number in public data.", check_rooms: "Check rooms online" },
    ja: { cat_stay: "ホテル・韓屋", t_hotel: "ホテル", t_hostel: "ホステル", t_homestay: "民泊（一般住宅）", stay_hotels: "ホテル・韓屋だけ表示", stay_home_show: "一般住宅の民泊も表示",
      homestay_warn: "一般の住宅の中にある登録民泊です。看板がないことが多く、予約なしでは泊まれない場合があります。ネットで予約するか、電話番号があれば先に電話してください。",
      rooms: "客室数", no_phone: "公共データに電話番号がありません。", check_rooms: "空室をネットで確認" },
    "zh-CN": { cat_stay: "酒店·韩屋", t_hotel: "酒店", t_hostel: "青年旅舍", t_homestay: "民宿（普通住宅）", stay_hotels: "只看酒店·韩屋", stay_home_show: "也显示普通住宅里的民宿",
      homestay_warn: "这是开在普通住宅里的登记民宿。通常没有招牌，没预订可能不接待。请先在网上预订，有电话的话先打电话。",
      rooms: "客房数", no_phone: "公共数据中没有电话号码。", check_rooms: "在网上查空房" },
    "zh-TW": { cat_stay: "飯店·韓屋", t_hotel: "飯店", t_hostel: "青年旅館", t_homestay: "民宿（一般住宅）", stay_hotels: "只看飯店·韓屋", stay_home_show: "也顯示一般住宅裡的民宿",
      homestay_warn: "這是開在一般住宅裡的登記民宿。通常沒有招牌，沒預約可能不接待。請先在網路上預約，有電話的話先打電話。",
      rooms: "客房數", no_phone: "公共資料中沒有電話號碼。", check_rooms: "上網查空房" },
    fr: { cat_stay: "Hôtels et hanok", t_hotel: "Hôtel", t_hostel: "Auberge", t_homestay: "Chambre chez l'habitant", stay_hotels: "Afficher seulement hôtels et hanok", stay_home_show: "Afficher aussi les chambres chez l'habitant",
      homestay_warn: "Logement déclaré dans une maison privée. Souvent sans enseigne, il peut refuser les clients sans réservation. Réservez en ligne ou appelez d'abord si un numéro est indiqué.",
      rooms: "Chambres", no_phone: "Pas de numéro dans les données publiques.", check_rooms: "Voir les chambres en ligne" },
    es: { cat_stay: "Hoteles y hanok", t_hotel: "Hotel", t_hostel: "Hostal", t_homestay: "Alojamiento en casa particular", stay_hotels: "Ver solo hoteles y hanok", stay_home_show: "Ver también alojamientos en casas particulares",
      homestay_warn: "Es un alojamiento registrado dentro de una vivienda. Suele no tener letrero y puede no aceptar huéspedes sin reserva. Reserva en línea o llama primero si hay teléfono.",
      rooms: "Habitaciones", no_phone: "No hay teléfono en los datos públicos.", check_rooms: "Ver habitaciones en línea" },
    pt: { cat_stay: "Hotéis e hanok", t_hotel: "Hotel", t_hostel: "Hostel", t_homestay: "Hospedagem em casa particular", stay_hotels: "Mostrar só hotéis e hanok", stay_home_show: "Mostrar também hospedagens em casas",
      homestay_warn: "É uma hospedagem registrada dentro de uma residência. Normalmente não tem placa e pode não aceitar hóspedes sem reserva. Reserve online ou ligue antes se houver telefone.",
      rooms: "Quartos", no_phone: "Sem telefone nos dados públicos.", check_rooms: "Ver quartos online" },
    de: { cat_stay: "Hotels & Hanok", t_hotel: "Hotel", t_hostel: "Hostel", t_homestay: "Privatunterkunft", stay_hotels: "Nur Hotels & Hanok zeigen", stay_home_show: "Auch Privatunterkünfte zeigen",
      homestay_warn: "Registrierte Unterkunft in einem Privathaus. Meist ohne Schild; ohne Buchung wird man evtl. nicht aufgenommen. Online buchen oder vorher anrufen, falls eine Nummer angegeben ist.",
      rooms: "Zimmer", no_phone: "Keine Telefonnummer in den öffentlichen Daten.", check_rooms: "Zimmer online prüfen" },
    ru: { cat_stay: "Отели и ханок", t_hotel: "Отель", t_hostel: "Хостел", t_homestay: "Жильё в частном доме", stay_hotels: "Только отели и ханок", stay_home_show: "Показать и жильё в частных домах",
      homestay_warn: "Это зарегистрированное жильё в частном доме. Обычно без вывески, без брони могут не принять. Забронируйте онлайн или сначала позвоните, если есть номер.",
      rooms: "Номеров", no_phone: "В открытых данных нет телефона.", check_rooms: "Проверить номера онлайн" },
    ko: { cat_stay: "호텔·한옥", t_hotel: "호텔", t_hostel: "호스텔", t_homestay: "외국인관광 민박(가정집)", stay_hotels: "호텔·한옥만 보기", stay_home_show: "가정집 민박도 보기",
      homestay_warn: "가정집 안에 등록된 민박입니다. 간판이 없는 경우가 많고 예약 없이 찾아가면 받지 않을 수 있습니다. 온라인으로 예약하거나 전화번호가 있으면 먼저 전화하세요.",
      rooms: "객실 수", no_phone: "공공데이터에 전화번호가 없습니다.", check_rooms: "빈방 온라인 확인" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/16 추가: 긴급(범죄·사고) 화면, 숙소 종류(모텔·생활숙박)
(function () {
  const add = {
    en: { sos_title: "Emergency help", sos_112: "Police (crime, theft)", sos_119: "Ambulance · fire", sos_1330: "Travel helpline · interpreter",
      sos_note: "The call button opens your phone app. The call starts only after you press call there. Calls to 112 and 119 are free. 1330 may be charged at your carrier's normal rate. 112, 119 and 1330 can help in English and other languages.",
      sos_theft: "Pickpocketed or lost something", sos_theft_do: "Call 112 or go to the nearest police box and ask for a theft/loss report (you may need it for insurance). Lost on a taxi or subway? Keep your receipt or card record and call 1330.",
      sos_assault: "Attacked or threatened", sos_assault_do: "Move to a safe, bright place with people and call 112. If you are hurt, call 119. Take photos and note the time and place.",
      sos_passport: "Lost passport", sos_passport_do: "Report the loss to the police (112 or a police box) and get a report, then contact your embassy for a new or emergency passport.",
      sos_overcharge: "Overcharged (taxi, shop)", sos_overcharge_do: "Ask for a receipt and note the taxi number or shop name, then call 1330 to report it.",
      sos_card: "Show the police: I need to report / interpreter",
      t_motel: "Motel", t_residence: "Serviced residence" },
    ja: { sos_title: "緊急のとき", sos_112: "警察（犯罪・盗難）", sos_119: "救急・消防", sos_1330: "観光案内・通訳",
      sos_note: "通話ボタンをタップすると、電話アプリが開きます。そこで「通話」をタップして初めて、通話が開始されます。112および119への通話は無料です。1330への通話については、ご利用の通信事業者の通常料金が適用される場合があります。112・119・1330は外国語でも対応します。",
      sos_theft: "スリ・紛失", sos_theft_do: "112に電話するか近くの交番で盗難・紛失届を出してください（保険請求に必要なことがあります）。タクシーや地下鉄での忘れ物は、領収書やカード記録を持って1330へ。",
      sos_assault: "暴力・脅迫を受けた", sos_assault_do: "人のいる明るい場所へ移動して112へ。けがをしたら119へ。写真を撮り、時間と場所を記録してください。",
      sos_passport: "パスポートをなくした", sos_passport_do: "警察（112または交番）で紛失届を出し、証明をもらってから自国の大使館に連絡してください。",
      sos_overcharge: "ぼったくり（タクシー・店）", sos_overcharge_do: "領収書をもらい、タクシー番号や店名を控えて1330に通報してください。",
      sos_card: "警察に見せる：届け出・通訳が必要",
      t_motel: "モーテル", t_residence: "レジデンス" },
    "zh-CN": { sos_title: "紧急求助", sos_112: "警察（犯罪、被盗）", sos_119: "急救·消防", sos_1330: "旅游热线·翻译",
      sos_note: "“呼叫”按钮会打开您的电话应用。只有在您点击该应用中的“呼叫”按钮后，通话才会开始。拨打112和119的电话免费。拨打1330可能按您运营商的标准资费收费。112、119、1330 都能用外语沟通。",
      sos_theft: "被偷或丢东西", sos_theft_do: "拨打 112 或去附近派出所开被盗/遗失证明（保险理赔可能需要）。在出租车或地铁上丢了东西，请带着收据或刷卡记录打 1330。",
      sos_assault: "遭到殴打或威胁", sos_assault_do: "先到有人、明亮的安全地方，再拨打 112。受伤请拨 119。拍照并记下时间和地点。",
      sos_passport: "护照丢了", sos_passport_do: "先到警察（112 或派出所）报失并拿证明，再联系本国大使馆补办或办临时护照。",
      sos_overcharge: "被宰（出租车、商店）", sos_overcharge_do: "索要收据，记下车牌号或店名，打 1330 举报。",
      sos_card: "给警察看：我要报案/需要翻译",
      t_motel: "汽车旅馆", t_residence: "公寓式酒店" },
    "zh-TW": { sos_title: "緊急求助", sos_112: "警察（犯罪、被偷）", sos_119: "救護·消防", sos_1330: "旅遊熱線·翻譯",
      sos_note: "「通話」按鈕會開啟您的電話應用程式。只有在您於該處按下「通話」後，通話才會開始。撥打 112 和 119 均為免費。撥打 1330 可能會按您的電信業者之標準費率收費。112、119、1330 都能用外語溝通。",
      sos_theft: "被偷或遺失物品", sos_theft_do: "撥打 112 或到附近派出所開被竊/遺失證明（保險理賠可能需要）。在計程車或地鐵上遺失物品，請帶收據或刷卡紀錄打 1330。",
      sos_assault: "遭到毆打或威脅", sos_assault_do: "先到有人、明亮的安全地方，再撥打 112。受傷請撥 119。拍照並記下時間和地點。",
      sos_passport: "護照遺失", sos_passport_do: "先向警察（112 或派出所）報失並取得證明，再聯絡本國駐韓機構補辦或申請緊急護照。",
      sos_overcharge: "被坑（計程車、商店）", sos_overcharge_do: "索取收據，記下車號或店名，打 1330 檢舉。",
      sos_card: "給警察看：我要報案／需要翻譯",
      t_motel: "汽車旅館", t_residence: "公寓式飯店" },
    fr: { sos_title: "Urgence", sos_112: "Police (crime, vol)", sos_119: "Ambulance · pompiers", sos_1330: "Info touristique · interprète",
      sos_note: "Le bouton d'appel ouvre l'application Téléphone. L'appel ne démarre qu'une fois que vous avez appuyé sur le bouton « Appeler » dans cette application. Les appels vers le 112 et le 119 sont gratuits. Les appels vers le 1330 peuvent être facturés au tarif normal de votre opérateur. Le 112, le 119 et le 1330 parlent anglais et d'autres langues.",
      sos_theft: "Vol ou objet perdu", sos_theft_do: "Appelez le 112 ou allez au poste de police le plus proche pour une déclaration de vol/perte (utile pour l'assurance). Oubli dans un taxi ou le métro : gardez le reçu ou le relevé de carte et appelez le 1330.",
      sos_assault: "Agression ou menace", sos_assault_do: "Allez dans un endroit éclairé avec du monde et appelez le 112. Si vous êtes blessé, appelez le 119. Prenez des photos et notez l'heure et le lieu.",
      sos_passport: "Passeport perdu", sos_passport_do: "Déclarez la perte à la police (112 ou poste de police), gardez la déclaration, puis contactez votre ambassade.",
      sos_overcharge: "Prix abusif (taxi, magasin)", sos_overcharge_do: "Demandez un reçu, notez le numéro du taxi ou le nom du magasin, puis appelez le 1330.",
      sos_card: "Montrer à la police : déclaration / interprète",
      t_motel: "Motel", t_residence: "Résidence hôtelière" },
    es: { sos_title: "Emergencias", sos_112: "Policía (delito, robo)", sos_119: "Ambulancia · bomberos", sos_1330: "Info turística · intérprete",
      sos_note: "El botón de llamada abre la aplicación del teléfono. La llamada solo se inicia después de pulsar «Llamar» en esa aplicación. Las llamadas al 112 y al 119 son gratuitas. Las llamadas al 1330 pueden facturarse según la tarifa habitual de tu operador. El 112, el 119 y el 1330 atienden en inglés y otros idiomas.",
      sos_theft: "Robo o pérdida", sos_theft_do: "Llama al 112 o ve a la comisaría más cercana y pide un informe de robo/pérdida (puede servir para el seguro). Si lo perdiste en un taxi o en el metro, guarda el recibo o el registro de la tarjeta y llama al 1330.",
      sos_assault: "Agresión o amenaza", sos_assault_do: "Ve a un lugar iluminado y con gente y llama al 112. Si estás herido, llama al 119. Toma fotos y anota hora y lugar.",
      sos_passport: "Pasaporte perdido", sos_passport_do: "Denuncia la pérdida a la policía (112 o comisaría), guarda el informe y contacta con tu embajada.",
      sos_overcharge: "Cobro abusivo (taxi, tienda)", sos_overcharge_do: "Pide recibo, anota el número del taxi o el nombre de la tienda y llama al 1330.",
      sos_card: "Mostrar a la policía: denuncia / intérprete",
      t_motel: "Motel", t_residence: "Apartahotel" },
    pt: { sos_title: "Emergência", sos_112: "Polícia (crime, furto)", sos_119: "Ambulância · bombeiros", sos_1330: "Info turística · intérprete",
      sos_note: "O botão de chamada abre o aplicativo de telefone. A chamada só é iniciada depois que você clicar em “Ligar” nesse aplicativo. As chamadas para o 112 e o 119 são gratuitas. As chamadas para o 1330 podem ser cobradas à tarifa normal da sua operadora. O 112, o 119 e o 1330 atendem em inglês e outros idiomas.",
      sos_theft: "Furto ou perda", sos_theft_do: "Ligue 112 ou vá à delegacia mais próxima e peça um boletim de furto/perda (pode ser útil para o seguro). Perdeu no táxi ou metrô? Guarde o recibo ou o registro do cartão e ligue 1330.",
      sos_assault: "Agressão ou ameaça", sos_assault_do: "Vá para um lugar iluminado e com pessoas e ligue 112. Se estiver ferido, ligue 119. Tire fotos e anote hora e local.",
      sos_passport: "Passaporte perdido", sos_passport_do: "Registre a perda na polícia (112 ou delegacia), guarde o comprovante e contate sua embaixada.",
      sos_overcharge: "Cobrança abusiva (táxi, loja)", sos_overcharge_do: "Peça recibo, anote o número do táxi ou o nome da loja e ligue 1330.",
      sos_card: "Mostrar à polícia: registrar ocorrência / intérprete",
      t_motel: "Motel", t_residence: "Apart-hotel" },
    de: { sos_title: "Notfall", sos_112: "Polizei (Straftat, Diebstahl)", sos_119: "Rettungsdienst · Feuerwehr", sos_1330: "Touristen-Hotline · Dolmetscher",
      sos_note: "Die Anruftaste öffnet Ihre Telefon-App. Der Anruf wird erst gestartet, wenn Sie dort auf „Anrufen“ tippen. Anrufe unter den Nummern 112 und 119 sind kostenlos. Für Anrufe unter der Nummer 1330 fallen möglicherweise die üblichen Gebühren Ihres Netzbetreibers an. 112, 119 und 1330 helfen auf Englisch und in anderen Sprachen.",
      sos_theft: "Bestohlen oder etwas verloren", sos_theft_do: "Rufen Sie 112 an oder gehen Sie zur nächsten Polizeiwache und lassen Sie eine Diebstahl-/Verlustanzeige aufnehmen (oft für die Versicherung nötig). Im Taxi oder in der U-Bahn verloren? Beleg oder Kartenzahlung aufheben und 1330 anrufen.",
      sos_assault: "Angegriffen oder bedroht", sos_assault_do: "Gehen Sie an einen hellen Ort mit Menschen und rufen Sie 112 an. Bei Verletzungen 119. Machen Sie Fotos und notieren Sie Zeit und Ort.",
      sos_passport: "Pass verloren", sos_passport_do: "Melden Sie den Verlust bei der Polizei (112 oder Wache), lassen Sie sich eine Bestätigung geben und kontaktieren Sie Ihre Botschaft.",
      sos_overcharge: "Abgezockt (Taxi, Laden)", sos_overcharge_do: "Lassen Sie sich eine Quittung geben, notieren Sie Taxinummer oder Ladenname und rufen Sie 1330 an.",
      sos_card: "Der Polizei zeigen: Anzeige / Dolmetscher",
      t_motel: "Motel", t_residence: "Apartmenthotel" },
    ru: { sos_title: "Экстренная помощь", sos_112: "Полиция (преступление, кража)", sos_119: "Скорая · пожарные", sos_1330: "Турлиния · переводчик",
      sos_note: "Кнопка «Вызов» открывает приложение «Телефон». Звонок начинается только после того, как вы нажмете кнопку «Вызов» в этом приложении. Звонки по номерам 112 и 119 бесплатны. За звонки по номеру 1330 может взиматься плата по стандартному тарифу вашего оператора. На 112, 119 и 1330 помогут на английском и других языках.",
      sos_theft: "Кража или потеря вещей", sos_theft_do: "Позвоните 112 или идите в ближайший полицейский пост и попросите справку о краже/потере (может понадобиться для страховки). Забыли в такси или метро — сохраните чек или запись оплаты картой и звоните 1330.",
      sos_assault: "Нападение или угрозы", sos_assault_do: "Перейдите в светлое место, где есть люди, и звоните 112. Если ранены — 119. Сфотографируйте и запишите время и место.",
      sos_passport: "Потерян паспорт", sos_passport_do: "Заявите о потере в полицию (112 или пост), получите справку и свяжитесь со своим посольством.",
      sos_overcharge: "Обсчитали (такси, магазин)", sos_overcharge_do: "Возьмите чек, запишите номер такси или название магазина и позвоните 1330.",
      sos_card: "Показать полиции: заявление / переводчик",
      t_motel: "Мотель", t_residence: "Апарт-отель" },
    ko: { sos_title: "긴급 도움", sos_112: "경찰 (범죄·도난)", sos_119: "구급·소방", sos_1330: "관광안내·통역",
      sos_note: "전화 단추를 누르면 전화 앱이 열립니다. 거기서 통화를 한 번 더 눌러야 걸립니다. 112·119 통화는 무료입니다. 1330은 통신사 요금이 나올 수 있어요. 112·119·1330은 외국어로도 도와줍니다.",
      sos_theft: "소매치기·분실", sos_theft_do: "112에 전화하거나 가까운 지구대·파출소에서 도난·분실 신고를 하세요(보험 청구에 필요할 수 있음). 택시·지하철 분실물은 영수증이나 카드 결제 기록을 가지고 1330에 문의하세요.",
      sos_assault: "폭행·위협", sos_assault_do: "사람이 있는 밝은 곳으로 피한 뒤 112에 전화하세요. 다쳤으면 119. 사진을 찍고 시간·장소를 적어 두세요.",
      sos_passport: "여권 분실", sos_passport_do: "경찰(112 또는 지구대)에 분실 신고를 하고 확인서를 받은 뒤 자국 대사관에 연락하세요.",
      sos_overcharge: "바가지요금 (택시·가게)", sos_overcharge_do: "영수증을 받고 택시 번호나 가게 이름을 적어 1330에 신고하세요.",
      sos_card: "경찰에게 보여주기: 신고·통역 필요",
      t_motel: "모텔", t_residence: "생활숙박" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/16 추가 2: SOS 펼침 화면
(function () {
  const add = {
    en: { sos_call: "Call {n} now", sos_note: "The call button opens your phone app. The call starts only after you press call there. Calls to 112 and 119 are free. 1330 may be charged at your carrier's normal rate. 112, 119 and 1330 can help in English and other languages.",
      sos_sick: "Sick or injured", sos_sick_do: "For an emergency, call 119 — an ambulance is free. If it is not urgent, find a clinic or pharmacy nearby with the buttons above.",
      sos_interp: "I need an interpreter", sos_interp_do: "Call 1330. An interpreter can talk to staff, a driver or the police for you on a three-way call.",
      sos_med: "🏥 Clinics & hospitals nearby", sos_pharm: "💊 Pharmacies nearby" },
    ja: { sos_call: "{n}に電話する", sos_note: "通話ボタンをタップすると、電話アプリが開きます。そこで「通話」をタップして初めて、通話が開始されます。112および119への通話は無料です。1330への通話については、ご利用の通信事業者の通常料金が適用される場合があります。112・119・1330は外国語でも対応します。",
      sos_sick: "病気・けが", sos_sick_do: "緊急なら119へ（救急車は無料）。急がない場合は上のボタンで近くの病院・薬局を探してください。",
      sos_interp: "通訳が必要", sos_interp_do: "1330に電話してください。通訳が店員・運転手・警察との会話を3者通話で手伝います。",
      sos_med: "🏥 近くの病院・医院", sos_pharm: "💊 近くの薬局" },
    "zh-CN": { sos_call: "拨打 {n}", sos_note: "“呼叫”按钮会打开您的电话应用。只有在您点击该应用中的“呼叫”按钮后，通话才会开始。拨打112和119的电话免费。拨打1330可能按您运营商的标准资费收费。112、119、1330 都能用外语沟通。",
      sos_sick: "生病或受伤", sos_sick_do: "紧急情况拨打 119（救护车免费）。不紧急的话，用上面的按钮找附近的医院或药店。",
      sos_interp: "需要翻译", sos_interp_do: "拨打 1330。翻译可以通过三方通话帮您和店员、司机或警察沟通。",
      sos_med: "🏥 附近的医院·诊所", sos_pharm: "💊 附近的药店" },
    "zh-TW": { sos_call: "撥打 {n}", sos_note: "「通話」按鈕會開啟您的電話應用程式。只有在您於該處按下「通話」後，通話才會開始。撥打 112 和 119 均為免費。撥打 1330 可能會按您的電信業者之標準費率收費。112、119、1330 都能用外語溝通。",
      sos_sick: "生病或受傷", sos_sick_do: "緊急情況撥打 119（救護車免費）。不緊急的話，用上面的按鈕找附近的醫院或藥局。",
      sos_interp: "需要翻譯", sos_interp_do: "撥打 1330。翻譯可以透過三方通話幫您和店員、司機或警察溝通。",
      sos_med: "🏥 附近的醫院·診所", sos_pharm: "💊 附近的藥局" },
    fr: { sos_call: "Appeler le {n}", sos_note: "Le bouton d'appel ouvre l'application Téléphone. L'appel ne démarre qu'une fois que vous avez appuyé sur le bouton « Appeler » dans cette application. Les appels vers le 112 et le 119 sont gratuits. Les appels vers le 1330 peuvent être facturés au tarif normal de votre opérateur. Le 112, le 119 et le 1330 parlent anglais et d'autres langues.",
      sos_sick: "Malade ou blessé", sos_sick_do: "En urgence, appelez le 119 (ambulance gratuite). Sinon, trouvez une clinique ou une pharmacie proche avec les boutons ci-dessus.",
      sos_interp: "J'ai besoin d'un interprète", sos_interp_do: "Appelez le 1330. Un interprète parle pour vous au personnel, au chauffeur ou à la police en appel à trois.",
      sos_med: "🏥 Cliniques et hôpitaux proches", sos_pharm: "💊 Pharmacies proches" },
    es: { sos_call: "Llamar al {n}", sos_note: "El botón de llamada abre la aplicación del teléfono. La llamada solo se inicia después de pulsar «Llamar» en esa aplicación. Las llamadas al 112 y al 119 son gratuitas. Las llamadas al 1330 pueden facturarse según la tarifa habitual de tu operador. El 112, el 119 y el 1330 atienden en inglés y otros idiomas.",
      sos_sick: "Enfermo o herido", sos_sick_do: "En una emergencia, llama al 119 (la ambulancia es gratis). Si no es urgente, busca una clínica o farmacia cercana con los botones de arriba.",
      sos_interp: "Necesito intérprete", sos_interp_do: "Llama al 1330. Un intérprete habla por ti con el personal, el conductor o la policía en llamada a tres.",
      sos_med: "🏥 Clínicas y hospitales cerca", sos_pharm: "💊 Farmacias cerca" },
    pt: { sos_call: "Ligar para {n}", sos_note: "O botão de chamada abre o aplicativo de telefone. A chamada só é iniciada depois que você clicar em “Ligar” nesse aplicativo. As chamadas para o 112 e o 119 são gratuitas. As chamadas para o 1330 podem ser cobradas à tarifa normal da sua operadora. O 112, o 119 e o 1330 atendem em inglês e outros idiomas.",
      sos_sick: "Doente ou ferido", sos_sick_do: "Em emergência, ligue 119 (ambulância grátis). Se não for urgente, encontre uma clínica ou farmácia perto com os botões acima.",
      sos_interp: "Preciso de intérprete", sos_interp_do: "Ligue 1330. Um intérprete fala por você com funcionários, motorista ou polícia numa chamada a três.",
      sos_med: "🏥 Clínicas e hospitais perto", sos_pharm: "💊 Farmácias perto" },
    de: { sos_call: "{n} anrufen", sos_note: "Die Anruftaste öffnet Ihre Telefon-App. Der Anruf wird erst gestartet, wenn Sie dort auf „Anrufen“ tippen. Anrufe unter den Nummern 112 und 119 sind kostenlos. Für Anrufe unter der Nummer 1330 fallen möglicherweise die üblichen Gebühren Ihres Netzbetreibers an. 112, 119 und 1330 helfen auf Englisch und in anderen Sprachen.",
      sos_sick: "Krank oder verletzt", sos_sick_do: "Im Notfall 119 anrufen (Rettungswagen kostenlos). Wenn es nicht dringend ist, finden Sie mit den Knöpfen oben eine Praxis oder Apotheke in der Nähe.",
      sos_interp: "Ich brauche einen Dolmetscher", sos_interp_do: "Rufen Sie 1330 an. Ein Dolmetscher spricht per Dreiergespräch für Sie mit Personal, Fahrer oder Polizei.",
      sos_med: "🏥 Praxen & Kliniken in der Nähe", sos_pharm: "💊 Apotheken in der Nähe" },
    ru: { sos_call: "Позвонить {n}", sos_note: "Кнопка «Вызов» открывает приложение «Телефон». Звонок начинается только после того, как вы нажмете кнопку «Вызов» в этом приложении. Звонки по номерам 112 и 119 бесплатны. За звонки по номеру 1330 может взиматься плата по стандартному тарифу вашего оператора. На 112, 119 и 1330 помогут на английском и других языках.",
      sos_sick: "Заболели или травма", sos_sick_do: "В экстренном случае звоните 119 (скорая бесплатно). Если не срочно, найдите клинику или аптеку рядом кнопками выше.",
      sos_interp: "Нужен переводчик", sos_interp_do: "Позвоните 1330. Переводчик поговорит за вас с персоналом, водителем или полицией в режиме конференции.",
      sos_med: "🏥 Клиники и больницы рядом", sos_pharm: "💊 Аптеки рядом" },
    ko: { sos_call: "{n} 전화 걸기", sos_note: "전화 단추를 누르면 전화 앱이 열립니다. 거기서 통화를 한 번 더 눌러야 걸립니다. 112·119 통화는 무료입니다. 1330은 통신사 요금이 나올 수 있어요. 112·119·1330은 외국어로도 도와줍니다.",
      sos_sick: "아프거나 다쳤을 때", sos_sick_do: "급하면 119에 전화하세요(구급차 무료). 급하지 않으면 위 버튼으로 가까운 병원·약국을 찾으세요.",
      sos_interp: "통역이 필요할 때", sos_interp_do: "1330에 전화하세요. 통역사가 3자 통화로 직원·기사·경찰과의 대화를 도와줍니다.",
      sos_med: "🏥 가까운 병원·의원", sos_pharm: "💊 가까운 약국" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/16 추가 3: 지도 안 전체 표시·대화 번역 앱
(function () {
  const add = {
    en: { in_view: "{n} on the map", show_more: "Show more", show_all: "Back to all on the map", conv_title: "Talk with a translator app", conv_note: "Opens Papago or Google Translate. Use its Conversation (microphone) mode — each person speaks in their own language.", conv_translate: "Translate" },
    ja: { in_view: "地図内 {n}件", show_more: "もっと見る", show_all: "地図内のすべてに戻る", conv_title: "翻訳アプリで会話", conv_note: "PapagoかGoogle翻訳が開きます。会話（マイク）モードを使うと、それぞれ自分の言葉で話せます。", conv_translate: "翻訳" },
    "zh-CN": { in_view: "地图内 {n} 处", show_more: "显示更多", show_all: "返回地图内全部", conv_title: "用翻译App对话", conv_note: "会打开 Papago 或 Google 翻译。使用对话（麦克风）模式，双方各说自己的语言即可。", conv_translate: "翻译" },
    "zh-TW": { in_view: "地圖內 {n} 處", show_more: "顯示更多", show_all: "回到地圖內全部", conv_title: "用翻譯App對話", conv_note: "會開啟 Papago 或 Google 翻譯。使用對話（麥克風）模式，雙方各說自己的語言即可。", conv_translate: "翻譯" },
    fr: { in_view: "{n} sur la carte", show_more: "Voir plus", show_all: "Revenir à tous", conv_title: "Parler avec une app de traduction", conv_note: "Ouvre Papago ou Google Traduction. Utilisez le mode Conversation (micro) : chacun parle sa langue.", conv_translate: "Traduction" },
    es: { in_view: "{n} en el mapa", show_more: "Ver más", show_all: "Volver a todos", conv_title: "Hablar con una app de traducción", conv_note: "Abre Papago o Google Traductor. Usa el modo Conversación (micrófono): cada uno habla en su idioma.", conv_translate: "Traductor" },
    pt: { in_view: "{n} no mapa", show_more: "Ver mais", show_all: "Voltar para todos", conv_title: "Conversar com app de tradução", conv_note: "Abre o Papago ou o Google Tradutor. Use o modo Conversa (microfone): cada um fala no seu idioma.", conv_translate: "Tradutor" },
    de: { in_view: "{n} auf der Karte", show_more: "Mehr anzeigen", show_all: "Zurück zu allen", conv_title: "Mit Übersetzer-App sprechen", conv_note: "Öffnet Papago oder Google Übersetzer. Nutzen Sie den Unterhaltungsmodus (Mikrofon) – jeder spricht in seiner Sprache.", conv_translate: "Übersetzer" },
    ru: { in_view: "На карте: {n}", show_more: "Показать ещё", show_all: "Вернуться ко всем", conv_title: "Разговор через переводчик", conv_note: "Откроется Papago или Google Переводчик. Включите режим разговора (микрофон) — каждый говорит на своём языке.", conv_translate: "Переводчик" },
    ko: { in_view: "지도 안 {n}곳", show_more: "더 보기", show_all: "지도 안 전체로 돌아가기", conv_title: "번역 앱으로 대화하기", conv_note: "파파고나 구글 번역이 열립니다. 대화(마이크) 모드를 쓰면 서로 자기 말로 이야기할 수 있습니다.", conv_translate: "번역" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/16 추가 4: 공원·경찰·관공서·대사관
(function () {
  const L = {
    //       공원, 경찰, 관공서, 대사관, 경찰서, 지구대·파출소, 경찰, 시청·구청, 주민센터, 대사관, 공원, 어린이공원, 소공원, 근린공원, 체육공원, 역사공원, 문화공원, 수변공원, 묘지공원, 농업공원, 자연공원
    en: ["Parks", "Police", "Public offices", "Embassies", "Police station", "Police box", "Police", "City/district hall", "Community center", "Embassy", "Park", "Children's park", "Small park", "Neighborhood park", "Sports park", "Historic park", "Cultural park", "Waterside park", "Cemetery park", "Urban farm park", "Nature park"],
    ja: ["公園", "警察", "役所", "大使館", "警察署", "交番", "警察", "市役所・区役所", "住民センター", "大使館", "公園", "児童公園", "小公園", "近隣公園", "運動公園", "歴史公園", "文化公園", "水辺公園", "墓地公園", "農業公園", "自然公園"],
    "zh-CN": ["公园", "警察", "政府机关", "大使馆", "警察署", "派出所", "警察", "市政厅·区厅", "居民中心", "大使馆", "公园", "儿童公园", "小公园", "社区公园", "体育公园", "历史公园", "文化公园", "滨水公园", "墓园公园", "农业公园", "自然公园"],
    "zh-TW": ["公園", "警察", "公家機關", "大使館", "警察署", "派出所", "警察", "市政府·區廳", "居民中心", "大使館", "公園", "兒童公園", "小公園", "社區公園", "運動公園", "歷史公園", "文化公園", "水岸公園", "墓園公園", "農業公園", "自然公園"],
    fr: ["Parcs", "Police", "Services publics", "Ambassades", "Commissariat", "Poste de police", "Police", "Mairie", "Centre communautaire", "Ambassade", "Parc", "Parc pour enfants", "Petit parc", "Parc de quartier", "Parc sportif", "Parc historique", "Parc culturel", "Parc au bord de l'eau", "Parc cimetière", "Parc agricole", "Parc naturel"],
    es: ["Parques", "Policía", "Oficinas públicas", "Embajadas", "Comisaría", "Puesto de policía", "Policía", "Ayuntamiento", "Centro comunitario", "Embajada", "Parque", "Parque infantil", "Parque pequeño", "Parque de barrio", "Parque deportivo", "Parque histórico", "Parque cultural", "Parque ribereño", "Parque cementerio", "Parque agrícola", "Parque natural"],
    pt: ["Parques", "Polícia", "Repartições públicas", "Embaixadas", "Delegacia", "Posto policial", "Polícia", "Prefeitura", "Centro comunitário", "Embaixada", "Parque", "Parque infantil", "Pequeno parque", "Parque de bairro", "Parque esportivo", "Parque histórico", "Parque cultural", "Parque à beira d'água", "Parque cemitério", "Parque agrícola", "Parque natural"],
    de: ["Parks", "Polizei", "Ämter", "Botschaften", "Polizeirevier", "Polizeiposten", "Polizei", "Rathaus/Bezirksamt", "Bürgerzentrum", "Botschaft", "Park", "Kinderspielpark", "Kleiner Park", "Stadtteilpark", "Sportpark", "Historischer Park", "Kulturpark", "Uferpark", "Friedhofspark", "Gartenpark", "Naturpark"],
    ru: ["Парки", "Полиция", "Госучреждения", "Посольства", "Полицейский участок", "Полицейский пост", "Полиция", "Мэрия / управа", "Центр жителей", "Посольство", "Парк", "Детский парк", "Сквер", "Районный парк", "Спортивный парк", "Исторический парк", "Культурный парк", "Парк у воды", "Мемориальный парк", "Агропарк", "Природный парк"],
    ko: ["공원", "경찰", "관공서", "대사관", "경찰서", "지구대·파출소", "경찰", "시청·구청", "주민센터", "대사관", "공원", "어린이공원", "소공원", "근린공원", "체육공원", "역사공원", "문화공원", "수변공원", "묘지공원", "도시농업공원", "자연공원"],
  };
  const K = ["cat_park", "cat_police", "cat_office", "cat_embassy", "t_pol_station", "t_pol_box", "t_pol_police", "t_off_cityhall", "t_off_community", "t_embassy",
    "t_park_park", "t_park_kids", "t_park_small", "t_park_neighborhood", "t_park_sports", "t_park_history", "t_park_culture", "t_park_waterside", "t_park_cemetery", "t_park_farm", "t_park_nature"];
  for (const l in L) K.forEach((k, i) => { window.I18N[l][k] = L[l][i]; });
})();

// 12/16 진료과목 추가 번역
Object.assign(window.DEPT, {
  "한방부인과": ["Korean medicine (women's health)", "韓方婦人科", "韩医妇科", "韓醫婦科", "Médecine coréenne (gynécologie)", "Medicina coreana (ginecología)", "Medicina coreana (ginecologia)", "Koreanische Medizin (Frauen)", "Корейская медицина (гинекология)"],
  "한방소아과": ["Korean medicine (children)", "韓方小児科", "韩医儿科", "韓醫兒科", "Médecine coréenne (enfants)", "Medicina coreana (niños)", "Medicina coreana (crianças)", "Koreanische Medizin (Kinder)", "Корейская медицина (дети)"],
  "한방안이비인후피부과": ["Korean medicine (eye, ENT, skin)", "韓方眼・耳鼻・皮膚科", "韩医眼耳鼻喉皮肤科", "韓醫眼耳鼻喉皮膚科", "Médecine coréenne (yeux, ORL, peau)", "Medicina coreana (ojos, ORL, piel)", "Medicina coreana (olhos, ORL, pele)", "Koreanische Medizin (Augen, HNO, Haut)", "Корейская медицина (глаза, ЛОР, кожа)"],
  "한방신경정신과": ["Korean medicine (neuropsychiatry)", "韓方神経精神科", "韩医神经精神科", "韓醫神經精神科", "Médecine coréenne (neuropsychiatrie)", "Medicina coreana (neuropsiquiatría)", "Medicina coreana (neuropsiquiatria)", "Koreanische Medizin (Neuropsychiatrie)", "Корейская медицина (психоневрология)"],
  "사상체질과": ["Sasang constitutional medicine", "四象体質科", "四象体质科", "四象體質科", "Médecine constitutionnelle Sasang", "Medicina constitucional Sasang", "Medicina constitucional Sasang", "Sasang-Konstitutionsmedizin", "Медицина Сасан"],
  "침구과": ["Acupuncture & moxibustion", "鍼灸科", "针灸科", "針灸科", "Acupuncture et moxibustion", "Acupuntura y moxibustión", "Acupuntura e moxabustão", "Akupunktur & Moxibustion", "Иглорефлексотерапия"],
  "한방재활의학과": ["Korean medicine (rehabilitation)", "韓方リハビリ科", "韩医康复科", "韓醫復健科", "Médecine coréenne (rééducation)", "Medicina coreana (rehabilitación)", "Medicina coreana (reabilitação)", "Koreanische Medizin (Reha)", "Корейская медицина (реабилитация)"],
  "한방응급과": ["Korean medicine (emergency)", "韓方救急科", "韩医急诊科", "韓醫急診科", "Médecine coréenne (urgences)", "Medicina coreana (urgencias)", "Medicina coreana (emergência)", "Koreanische Medizin (Notfall)", "Корейская медицина (неотложная)"],
  "구강내과": ["Oral medicine", "口腔内科", "口腔内科", "口腔內科", "Médecine buccale", "Medicina oral", "Medicina oral", "Orale Medizin", "Стоматология (терапия)"],
  "예방치과": ["Preventive dentistry", "予防歯科", "预防牙科", "預防牙科", "Dentisterie préventive", "Odontología preventiva", "Odontologia preventiva", "Präventive Zahnmedizin", "Профилактическая стоматология"],
  "영상치의학과": ["Dental radiology", "歯科放射線科", "口腔影像科", "口腔影像科", "Radiologie dentaire", "Radiología dental", "Radiologia odontológica", "Zahnärztliche Radiologie", "Стоматологическая рентгенология"],
  "구강악안면방사선과": ["Dental radiology", "歯科放射線科", "口腔影像科", "口腔影像科", "Radiologie dentaire", "Radiología dental", "Radiologia odontológica", "Zahnärztliche Radiologie", "Стоматологическая рентгенология"],
  "구강병리과": ["Oral pathology", "口腔病理科", "口腔病理科", "口腔病理科", "Pathologie buccale", "Patología oral", "Patologia oral", "Orale Pathologie", "Патология полости рта"],
  "진단검사의학과": ["Laboratory medicine", "検査医学科", "检验医学科", "檢驗醫學科", "Biologie médicale", "Laboratorio clínico", "Medicina laboratorial", "Labormedizin", "Лабораторная диагностика"],
  "병리과": ["Pathology", "病理科", "病理科", "病理科", "Anatomopathologie", "Patología", "Patologia", "Pathologie", "Патология"],
  "핵의학과": ["Nuclear medicine", "核医学科", "核医学科", "核醫學科", "Médecine nucléaire", "Medicina nuclear", "Medicina nuclear", "Nuklearmedizin", "Ядерная медицина"],
  "방사선종양학과": ["Radiation oncology", "放射線腫瘍科", "放射肿瘤科", "放射腫瘤科", "Radiothérapie", "Oncología radioterápica", "Radioterapia", "Strahlentherapie", "Лучевая терапия"],
  "예방의학과": ["Preventive medicine", "予防医学科", "预防医学科", "預防醫學科", "Médecine préventive", "Medicina preventiva", "Medicina preventiva", "Präventivmedizin", "Профилактическая медицина"],
  "작업환경의학과": ["Occupational medicine", "産業医学科", "职业医学科", "職業醫學科", "Médecine du travail", "Medicina del trabajo", "Medicina do trabalho", "Arbeitsmedizin", "Профпатология"],
  "흉부외과": ["Thoracic surgery", "胸部外科", "胸外科", "胸腔外科", "Chirurgie thoracique", "Cirugía torácica", "Cirurgia torácica", "Thoraxchirurgie", "Торакальная хирургия"],
});

// 12/17 앱 안 브라우저 위치 안내
(function () {
  const add = {
    en: ["This in-app browser can't share your location. Open in your phone's browser.", "Open in browser"],
    ja: ["このアプリ内ブラウザでは現在地を使えません。スマホのブラウザで開いてください。", "ブラウザで開く"],
    "zh-CN": ["此应用内浏览器无法获取位置。请用手机浏览器打开。", "用浏览器打开"],
    "zh-TW": ["此應用程式內瀏覽器無法取得位置。請用手機瀏覽器開啟。", "用瀏覽器開啟"],
    fr: ["Ce navigateur intégré ne peut pas partager votre position. Ouvrez la page dans votre navigateur.", "Ouvrir dans le navigateur"],
    es: ["Este navegador integrado no puede compartir tu ubicación. Ábrelo en el navegador del móvil.", "Abrir en el navegador"],
    pt: ["Este navegador do app não compartilha sua localização. Abra no navegador do celular.", "Abrir no navegador"],
    de: ["Dieser In-App-Browser kann Ihren Standort nicht teilen. Öffnen Sie die Seite im Browser.", "Im Browser öffnen"],
    ru: ["Встроенный браузер не может определить местоположение. Откройте в браузере телефона.", "Открыть в браузере"],
    ko: ["이 앱 안 브라우저에서는 위치를 찾을 수 없어요. 휴대폰 브라우저(크롬 등)로 열어 주세요.", "브라우저로 열기"],
  };
  for (const l in add) { window.I18N[l].loc_inapp = add[l][0]; window.I18N[l].open_browser = add[l][1]; }
})();

// 12/17 도보 원·위치 차단 안내
(function () {
  const add = {
    en: ["{n} min walk", "To allow: browser menu → Settings → Site settings → Location → allow this site."],
    ja: ["徒歩{n}分", "許可するには：ブラウザのメニュー → 設定 → サイトの設定 → 位置情報 → このサイトを許可。"],
    "zh-CN": ["步行{n}分钟", "开启方法：浏览器菜单 → 设置 → 网站设置 → 位置 → 允许本网站。"],
    "zh-TW": ["步行{n}分鐘", "開啟方法：瀏覽器選單 → 設定 → 網站設定 → 位置 → 允許本網站。"],
    fr: ["{n} min à pied", "Pour autoriser : menu du navigateur → Paramètres → Paramètres des sites → Position → autoriser ce site."],
    es: ["{n} min a pie", "Para permitir: menú del navegador → Configuración → Configuración de sitios → Ubicación → permitir este sitio."],
    pt: ["{n} min a pé", "Para permitir: menu do navegador → Configurações → Configurações do site → Local → permitir este site."],
    de: ["{n} Min. zu Fuß", "Erlauben: Browsermenü → Einstellungen → Website-Einstellungen → Standort → diese Website erlauben."],
    ru: ["{n} мин пешком", "Как разрешить: меню браузера → Настройки → Настройки сайтов → Местоположение → разрешить этот сайт."],
    ko: ["걸어서 {n}분", "허용 방법: 브라우저 메뉴 → 설정 → 사이트 설정 → 위치 → 이 사이트 허용."],
  };
  for (const l in add) { window.I18N[l].walk_min = add[l][0]; window.I18N[l].loc_howto = add[l][1]; }
})();

// 12/18 관공서 → 은행 ATM
(function () {
  const L = {
    //       분류, ATM, 은행(ATM 있음)
    en: ["ATMs", "ATM", "Bank (ATM)"],
    ja: ["ATM", "ATM", "銀行（ATMあり）"],
    "zh-CN": ["ATM", "ATM", "银行（有ATM）"],
    "zh-TW": ["ATM", "ATM", "銀行（有ATM）"],
    fr: ["Distributeurs", "Distributeur", "Banque (distributeur)"],
    es: ["Cajeros", "Cajero automático", "Banco (cajero)"],
    pt: ["Caixas eletrônicos", "Caixa eletrônico", "Banco (caixa eletrônico)"],
    de: ["Geldautomaten", "Geldautomat", "Bank (Geldautomat)"],
    ru: ["Банкоматы", "Банкомат", "Банк (банкомат)"],
    ko: ["ATM", "ATM", "은행(ATM)"],
  };
  const K = ["cat_atm", "t_atm_atm", "t_atm_bank"];
  for (const l in L) if (window.I18N[l]) K.forEach((k, i) => { window.I18N[l][k] = L[l][i]; });
})();

// 12/20 숙소 예약 제휴 링크(아고다). 문구는 DeepL 번역
(function () {
  const L = {
    en: ["Book on Agoda", "Booking links may earn us a small commission. Your price stays the same."],
    ja: ["Agodaで予約する", "予約リンクから予約いただくと、当サイトに少額の手数料が入る場合があります。お客様の支払額に変更はありません。"],
    "zh-CN": ["在Agoda上预订", "通过预订链接，我们可能会获得少量佣金。您支付的价格保持不变。"],
    "zh-TW": ["透過 Agoda 預訂", "透過預訂連結進行預訂，我們可能會獲得一小筆佣金。您支付的價格維持不變。"],
    fr: ["Réserver sur Agoda", "Les liens de réservation peuvent nous rapporter une petite commission. Le prix reste le même pour vous."],
    es: ["Reservar en Agoda", "Los enlaces de reserva pueden generarnos una pequeña comisión. El precio para usted sigue siendo el mismo."],
    pt: ["Reserve na Agoda", "Os links de reserva podem nos render uma pequena comissão. O preço para você continua o mesmo."],
    de: ["Auf Agoda buchen", "Über Buchungslinks erhalten wir möglicherweise eine kleine Provision. Der Preis für Sie bleibt unverändert."],
    ru: ["Забронировать на Agoda", "Ссылки на бронирование могут принести нам небольшую комиссию. Цена для вас останется прежней."],
    ko: ["아고다에서 예약하기", "예약 링크를 통해 저희가 소정의 수수료를 받을 수 있습니다. 내시는 가격은 같습니다."],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].book_agoda = L[l][0]; window.I18N[l].aff_note = L[l][1]; }
})();

// 12/21 추가: 이름 검색(벤치마킹 1, 사장님 승인)
(function () {
  const add = {
    en: { today_hours: "Today", closed_today: "Closed today", has_er: "Emergency room", search_ph: "Search by name or address", search_none: "No matches nearby. Try another spelling.", search_n: "{n} found" },
    ja: { today_hours: "今日", closed_today: "本日休み", has_er: "救急外来あり", search_ph: "名前・住所で検索", search_none: "近くに見つかりません。別のつづりで試してください。", search_n: "{n}件見つかりました" },
    "zh-CN": { today_hours: "今天", closed_today: "今天休息", has_er: "设有急诊", search_ph: "按名称或地址搜索", search_none: "附近没有结果，请换个拼写试试。", search_n: "找到 {n} 处" },
    "zh-TW": { today_hours: "今天", closed_today: "今天休息", has_er: "設有急診", search_ph: "依名稱或地址搜尋", search_none: "附近沒有結果，請換個拼法試試。", search_n: "找到 {n} 處" },
    fr: { today_hours: "Aujourd’hui", closed_today: "Fermé aujourd’hui", has_er: "Urgences", search_ph: "Rechercher par nom ou adresse", search_none: "Aucun résultat à proximité. Essayez une autre orthographe.", search_n: "{n} résultats" },
    es: { today_hours: "Hoy", closed_today: "Cerrado hoy", has_er: "Urgencias", search_ph: "Buscar por nombre o dirección", search_none: "No hay resultados cerca. Prueba otra forma de escribirlo.", search_n: "{n} resultados" },
    pt: { today_hours: "Hoje", closed_today: "Fechado hoje", has_er: "Pronto-socorro", search_ph: "Buscar por nome ou endereço", search_none: "Nada encontrado por perto. Tente outra grafia.", search_n: "{n} resultados" },
    de: { today_hours: "Heute", closed_today: "Heute geschlossen", has_er: "Notaufnahme", search_ph: "Nach Name oder Adresse suchen", search_none: "In der Nähe nichts gefunden. Andere Schreibweise versuchen.", search_n: "{n} Treffer" },
    ru: { today_hours: "Сегодня", closed_today: "Сегодня закрыто", has_er: "Есть приёмный покой", search_ph: "Поиск по названию или адресу", search_none: "Рядом ничего не найдено. Попробуйте другое написание.", search_n: "Найдено: {n}" },
    ko: { today_hours: "오늘", closed_today: "오늘 쉼", has_er: "응급실 있음", search_ph: "이름·주소로 찾기", search_none: "근처에 없습니다. 다른 글자로 찾아 보세요.", search_n: "{n}곳 찾음" },
  };
  for (const l in add) Object.assign(window.I18N[l], add[l]);
})();

// 12/22 뒤로 두 번 종료(공통 v4.1) 안내 문구. 예전 exit-guard.js의 같은 문장을 옮김
(function () {
  const L = { ko: "뒤로가기를 한 번 더 누르면 종료됩니다", en: "Tap Back once more to exit.", ja: "もう一度「戻る」を押すと終了します", "zh-CN": "再按一次“返回”即可退出", "zh-TW": "再按一次「返回」即可結束", fr: "Appuyez encore une fois sur « Retour » pour quitter.", es: "Pulsa «Atrás» una vez más para salir.", pt: "Toque em “Voltar” mais uma vez para sair.", de: "Noch einmal auf „Zurück“ tippen, um die App zu beenden.", ru: "Нажмите «Назад» ещё раз, чтобы выйти." };
  for (const l in L) if (window.I18N[l]) window.I18N[l].exit_again = L[l];
})();

// 12/22 예상 택시 요금(택시 기사에게 보여주기 화면). 문구는 DeepL 번역
(function () {
  const L = {
    en: ["Estimated taxi fare: about ₩{a}–{b}", "Based on Seoul meter rates and distance from you. Night rates included when it applies. Fares in other cities differ.", "Ask the driver to use the meter. If you were overcharged, ask for a receipt and call 1330."],
    ja: ["タクシー料金の目安：約₩{a}～{b}", "ソウル市のメーター料金と現在地からの距離で計算しています。夜間は夜間料金で計算します。他の都市では料金が異なります。", "運転手にメーターを使うよう頼んでください。もし過剰請求された場合は、領収書を受け取り、1330に電話してください。"],
    "zh-CN": ["预计出租车费：约₩{a}–{b}", "根据首尔的计价器费率以及您所在位置的距离计算。如适用，将包含夜间费率。其他城市的车费有所不同。", "请司机打表。如果被多收了车费，请索要收据并拨打1330。"],
    "zh-TW": ["預估計程車費：約 ₩{a}–{b}", "根據首爾的計程車費率及您所在位置的距離計算。如適用，已包含夜間費率。其他城市的車資有所不同。", "請要求司機使用計程錶。若您被多收了車資，請索取收據並撥打 1330。"],
    fr: ["Course en taxi estimée : environ ₩{a}–{b}", "Calcul selon les tarifs au compteur de Séoul et la distance depuis votre position. Tarif de nuit inclus le cas échéant. Les tarifs varient selon les villes.", "Demandez au chauffeur d'utiliser le taximètre. Si on vous a fait payer trop cher, demandez un reçu et appelez le 1330."],
    es: ["Precio estimado del taxi: unos ₩{a}–{b}", "Según las tarifas del taxímetro de Seúl y la distancia desde tu ubicación. Se incluyen las tarifas nocturnas cuando corresponda. Las tarifas en otras ciudades varían.", "Pide al conductor que utilice el taxímetro. Si te han cobrado de más, pide un recibo y llama al 1330."],
    pt: ["Valor estimado do táxi: cerca de ₩{a}–{b}", "Com base nas tarifas do taxímetro de Seul e na distância até você. Tarifas noturnas incluídas quando aplicável. As tarifas em outras cidades podem variar.", "Peça ao motorista para ligar o taxímetro. Se você pagou a mais, peça um recibo e ligue para o 1330."],
    de: ["Geschätzter Taxipreis: ca. ₩{a}–{b}", "Berechnet nach den Taxitarifen in Seoul und der Entfernung von Ihrem Standort. Nachttarife sind gegebenenfalls enthalten. In anderen Städten gelten andere Preise.", "Bitten Sie den Fahrer, den Taxameter einzuschalten. Falls Ihnen zu viel berechnet wurde, verlangen Sie eine Quittung und rufen Sie die 1330 an."],
    ru: ["Примерная стоимость такси: около ₩{a}–{b}", "Расчёт по тарифам таксометра Сеула и расстоянию от вас. Ночной тариф учитывается, если действует. В других городах цены отличаются.", "Попросите водителя включить таксометр. Если с вас взяли больше положенного, попросите чек и позвоните по номеру 1330."],
    ko: ["예상 택시 요금: 약 ₩{a}–{b}", "서울 미터 요금과 지금 위치에서의 거리로 계산했습니다. 심야에는 심야 요금으로 계산합니다. 다른 도시는 요금이 다릅니다.", "기사님께 미터기를 켜 달라고 하세요. 요금을 더 냈다면 영수증을 받고 1330에 전화하세요."],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].fare_est = L[l][0]; window.I18N[l].fare_how = L[l][1]; window.I18N[l].fare_meter = L[l][2]; }
})();

// 12/22 저장한 곳(이 휴대폰에만 저장). 문구는 DeepL 번역
(function () {
  const L = {
    en: ["Save", "Saved", "Saved places", "Saved only on this phone. Tap a place to open it."],
    ja: ["保存", "保存済み", "保存した場所", "このスマホにだけ保存されます。場所をタップすると開きます。"],
    "zh-CN": ["收藏", "已收藏", "收藏的地点", "仅保存在这部手机上。点击地点即可打开。"],
    "zh-TW": ["儲存", "已儲存", "已儲存的地點", "只儲存在這支手機裡。點選地點即可開啟。"],
    fr: ["Enregistrer", "Enregistré", "Lieux enregistrés", "Enregistrés uniquement sur ce téléphone. Touchez un lieu pour l'ouvrir."],
    es: ["Guardar", "Guardado", "Lugares guardados", "Se guardan solo en este teléfono. Toca un lugar para abrirlo."],
    pt: ["Salvar", "Salvo", "Locais salvos", "Salvos apenas neste celular. Toque em um local para abri-lo."],
    de: ["Merken", "Gemerkt", "Gemerkte Orte", "Nur auf diesem Handy gespeichert. Tippen Sie auf einen Ort, um ihn zu öffnen."],
    ru: ["Сохранить", "Сохранено", "Сохранённые места", "Хранятся только на этом телефоне. Нажмите на место, чтобы открыть его."],
    ko: ["저장", "저장됨", "저장한 곳", "이 휴대폰에만 저장됩니다. 장소를 누르면 열립니다."],
  };
  for (const l in L) if (window.I18N[l]) { const v = L[l]; Object.assign(window.I18N[l], { save: v[0], saved: v[1], saved_title: v[2], saved_note: v[3] }); }
})();

// 12/22 기획실장·법무 조건: 위치는 기기 안에서만, 실제 요금은 미터기 기준, 교통카드 기계는 역마다 다름. 문구는 DeepL 번역
(function () {
  const L = {
    en: ["Your exact location is not sent anywhere. We only load the map and places for the area you are viewing.", "The actual fare is set by the meter and can vary with the route and traffic.", "Machines and accepted cards may differ by station."],
    ja: ["正確な位置情報はどこにも送信されません。表示中のエリアの地図と場所だけを読み込みます。", "実際の運賃はメーターで決まり、ルートや交通状況によって変わることがあります。", "機械や使えるカードは駅によって異なる場合があります。"],
    "zh-CN": ["您的确切位置不会被发送至任何地方。我们仅加载您正在查看的区域的地图和地点。", "实际车费以计价器为准，会因路线和交通状况而不同。", "各站的售票机和可用的卡可能不同。"],
    "zh-TW": ["您的確切位置不會被傳送至任何地方。我們僅會載入您正在瀏覽區域的地圖及地點。", "實際車資以計程錶為準，會因路線及交通狀況而不同。", "各站的售票機及可用的卡片可能不同。"],
    fr: ["Votre position exacte n'est transmise à personne. Nous ne chargeons que la carte et les lieux de la zone que vous consultez.", "Le prix réel est fixé par le taximètre et peut varier selon l'itinéraire et la circulation.", "Les machines et les cartes acceptées peuvent varier selon la station."],
    es: ["Tu ubicación exacta no se envía a ningún sitio. Solo cargamos el mapa y los lugares de la zona que estás viendo.", "La tarifa real la marca el taxímetro y puede variar según el trayecto y el tráfico.", "Las máquinas y las tarjetas aceptadas pueden variar según la estación."],
    pt: ["Sua localização exata não é enviada para lugar nenhum. Só carregamos o mapa e os locais da área que você está vendo.", "A tarifa real é definida pelo taxímetro e pode variar conforme o trajeto e o trânsito.", "As máquinas e os cartões aceitos podem variar conforme a estação."],
    de: ["Ihr genauer Standort wird an niemanden übermittelt. Wir laden nur die Karte und die Orte für den Bereich, den Sie gerade ansehen.", "Der tatsächliche Fahrpreis richtet sich nach dem Taxameter und kann je nach Strecke und Verkehr abweichen.", "Automaten und akzeptierte Karten können je nach Station unterschiedlich sein."],
    ru: ["Ваше точное местоположение никуда не отправляется. Мы загружаем только карту и места для района, который вы просматриваете.", "Фактическая стоимость определяется таксометром и может зависеть от маршрута и пробок.", "Автоматы и принимаемые карты могут отличаться на разных станциях."],
    ko: ["정확한 위치는 어디에도 보내지 않습니다. 보고 있는 지역의 지도와 장소만 불러옵니다.", "실제 요금은 미터기 기준이며 길과 교통 상황에 따라 달라질 수 있습니다.", "기계와 쓸 수 있는 카드는 역마다 다를 수 있습니다."],
  };
  for (const l in L) if (window.I18N[l]) Object.assign(window.I18N[l], { loc_private: L[l][0], fare_vary: L[l][1], tip_vary: L[l][2] });
})();

// 12/23 '지금 문 연 곳만'(사장님 승인 "3번 나")과 자료 날짜 표현(법무). DeepL 번역을 짧게 다듬음, 원어민 확인 없음
(function () {
  const K = ["open_only", "closes_in", "hours_unknown", "unknown_more", "open_none", "open_zoom", "hours_note", "call_first", "record_date", "updated", "er_only", "er_note"];
  const L = {
    "en": ["Open now", "Closes in {n} min", "Hours unknown", "Show {n} more places with unknown hours", "No places listed as open now in this area. Try zooming out.", "Zoom in to see only the places open now", "Hours come from public records and may have changed.", "Call before you go.", "Date of this record", "Data last checked", "Clinic closed · Has ER", "ER information comes from public records. Call ahead to check. In an emergency, call 119."],
    "ko": ["지금 문 연 곳만", "{n}분 뒤 닫음", "시간 모름", "시간을 모르는 곳 {n}곳 더 보기", "이 근처에 지금 문 연 것으로 나온 곳이 없습니다. 지도를 넓혀 보세요.", "지도를 확대하면 지금 문 연 곳만 보입니다", "여는 시간은 공공 기록이라 바뀌었을 수 있습니다.", "가기 전에 전화해 보세요.", "기록 기준일", "자료 확인일", "외래 닫힘 · 응급실 있음", "응급실 정보는 공공 기록입니다. 가기 전에 전화로 확인하고, 위급하면 119에 전화하세요."],
    "ja": ["今開いている", "あと{n}分で終了", "営業時間不明", "営業時間が不明な場所をさらに{n}件表示", "このエリアに現在開いている場所は見つかりません。地図を縮小してみてください。", "地図を拡大すると、今開いている場所だけが表示されます", "営業時間は公的記録に基づくもので、変更されている可能性があります。", "お出かけの前に電話してください。", "この記録の日付", "データの最終確認", "外来は休診・救急外来あり", "救急外来の情報は公的記録に基づいています。事前に電話で確認してください。緊急の場合は119番に電話してください。"],
    "zh-CN": ["现在开放", "{n}分钟后关门", "营业时间不详", "再显示 {n} 个营业时间不详的地点", "该区域目前没有显示为开放的地点。请尝试缩小地图。", "放大地图，仅查看现在开放的地点", "营业时间来自公共记录，可能已发生变更。", "出发前请先打电话。", "本记录的日期", "数据最后核查", "门诊已关 · 设有急诊", "急诊信息来自公共记录。请提前致电确认。紧急情况下请拨打119。"],
    "zh-TW": ["現在開放", "{n}分鐘後關門", "營業時間不詳", "再顯示 {n} 個營業時間不詳的地點", "此區域目前沒有顯示為開放的地點。請嘗試縮小地圖。", "放大地圖，只顯示現在開放的地點", "營業時間取自公共紀錄，可能已有變更。", "出發前請先致電。", "本紀錄的日期", "資料最後查核", "門診已關 · 設有急診", "急診資訊來自公共紀錄。請事先致電確認。緊急情況下請撥打119。"],
    "fr": ["Ouvert maintenant", "Ferme dans {n} min", "Horaires inconnus", "Afficher {n} autres lieux aux horaires inconnus", "Aucun lieu indiqué comme ouvert actuellement dans cette zone. Essayez de dézoomer.", "Zoomez pour ne voir que les lieux ouverts actuellement", "Les horaires proviennent de sources publiques et peuvent avoir changé.", "Appelez avant de partir.", "Date de cet enregistrement", "Dernière vérification des données", "Consultations fermées · Urgences sur place", "Les informations sur les urgences proviennent de sources publiques. Appelez à l'avance pour vérifier. En cas d'urgence, composez le 119."],
    "es": ["Abierto ahora", "Cierra en {n} min", "Horario desconocido", "Mostrar {n} lugares más con horario desconocido", "No hay lugares que figuren como abiertos ahora en esta zona. Prueba a alejar el mapa.", "Acerca el mapa para ver solo los lugares abiertos ahora", "Los horarios proceden de registros públicos y pueden haber cambiado.", "Llama antes de ir.", "Fecha de este registro", "Última verificación de los datos", "Consultas cerradas · Tiene urgencias", "La información sobre urgencias procede de registros públicos. Llama antes para comprobarlo. En caso de emergencia, llama al 119."],
    "pt": ["Aberto agora", "Fecha em {n} min", "Horário desconhecido", "Mostrar mais {n} locais com horário desconhecido", "Não há locais listados como abertos agora nesta área. Tente diminuir o zoom.", "Amplie o mapa para ver apenas os locais abertos agora", "Os horários vêm de registros públicos e podem ter mudado.", "Ligue antes de ir.", "Data deste registro", "Última verificação dos dados", "Ambulatório fechado · Tem pronto-socorro", "As informações sobre o pronto-socorro vêm de registros públicos. Ligue antes para confirmar. Em caso de emergência, ligue para o 119."],
    "de": ["Jetzt geöffnet", "Schließt in {n} Min.", "Öffnungszeiten unbekannt", "{n} weitere Orte mit unbekannten Öffnungszeiten anzeigen", "In dieser Gegend sind derzeit keine geöffneten Orte aufgeführt. Verkleinere die Karte.", "Vergrößere die Karte, um nur jetzt geöffnete Orte zu sehen", "Die Öffnungszeiten stammen aus öffentlichen Daten und können sich geändert haben.", "Ruf an, bevor du losgehst.", "Datum dieses Eintrags", "Daten zuletzt geprüft", "Sprechstunde geschlossen · Hat Notaufnahme", "Die Angaben zur Notaufnahme stammen aus öffentlichen Daten. Ruf vorher an. Im Notfall wähle die 119."],
    "ru": ["Открыто сейчас", "Закроется через {n} мин", "Часы работы неизвестны", "Показать ещё места с неизвестными часами работы: {n}", "В этом районе нет мест, отмеченных как открытые сейчас. Уменьшите масштаб карты.", "Увеличьте карту, чтобы видеть только открытые сейчас места", "Часы работы взяты из открытых государственных данных и могли измениться.", "Позвоните, прежде чем идти.", "Дата этой записи", "Данные проверены", "Приём закрыт · Есть неотложная помощь", "Сведения о неотложной помощи взяты из открытых государственных данных. Позвоните заранее, чтобы уточнить. В экстренных случаях звоните 119."],
  };
  for (const l in L) K.forEach((k, i) => { window.I18N[l][k] = L[l][i]; });
})();

// 12/23 SOS: 거짓 신고 안내(12/16 승인분, DeepL 번역·원어민 확인 없음). 근거: 112신고처리법 4조 2항·18조 1항, 소방기본법 56조 1항 1호, 119법 30조 1항(법무 12/23)
(function () {
  const add = {
    "en": "Call 112 or 119 whenever you need urgent help. Deliberately false reports can lead to an administrative fine.",
    "ko": "급할 때는 망설이지 말고 112나 119에 전화하세요. 일부러 거짓 신고를 하면 과태료가 나올 수 있습니다.",
    "ja": "緊急の助けが必要な場合は、112または119番に通報してください。故意に虚偽の通報をすると、過料が科されることがあります。",
    "zh-CN": "如需紧急帮助，请拨打112或119。故意虚假报警可能会被处以行政罚款。",
    "zh-TW": "如需緊急協助，請撥打 112 或 119。蓄意虛假報案可能會被處以行政罰款。",
    "fr": "Appelez le 112 ou le 119 dès que vous avez besoin d'une aide d'urgence. Les fausses alertes délibérées peuvent entraîner une amende administrative.",
    "es": "Llama al 112 o al 119 siempre que necesites ayuda urgente. Las llamadas falsas realizadas a sabiendas pueden acarrear una multa administrativa.",
    "pt": "Ligue para o 112 ou 119 sempre que precisar de ajuda urgente. Denúncias deliberadamente falsas podem resultar em multa administrativa.",
    "de": "Rufen Sie die 112 oder 119 an, wenn Sie dringend Hilfe benötigen. Vorsätzlich falsche Meldungen können zu einem Bußgeld führen.",
    "ru": "Звоните по номеру 112 или 119, если вам требуется срочная помощь. Намеренные ложные вызовы могут повлечь за собой административный штраф.",
  };
  for (const l in add) window.I18N[l].sos_false = add[l];
})();

// 12/23 지도를 못 불러왔을 때 안내. 영어를 DeepL로 번역(한국어는 직접 씀)
(function () {
  const L = {
    en: ["The map couldn't be loaded. SOS, search and the list of places still work.", "Try again", "Showing places near central Seoul because your location is unknown."],
    ko: ["지도만 불러오지 못했습니다. SOS, 검색, 장소 목록은 쓸 수 있습니다.", "다시 시도", "지금 위치를 몰라 서울 시청 근처를 보여 드립니다."],
    ja: ["地図を読み込めませんでした。SOS、検索、および場所の一覧は引き続き利用可能です。", "もう一度試す", "現在地が不明なため、ソウル中心部周辺の場所を表示しています。"],
    "zh-CN": ["无法加载地图。SOS、搜索和地点列表功能仍可正常使用。", "重试", "由于无法确定您的位置，因此显示首尔市中心附近的地点。"],
    "zh-TW": ["無法載入地圖。SOS、搜尋功能以及地點清單仍可正常使用。", "再試一次", "由於無法確定您的位置，因此顯示首爾市中心附近的地點。"],
    es: ["No se ha podido cargar el mapa. Las funciones SOS, búsqueda y la lista de lugares siguen funcionando.", "Inténtalo de nuevo", "Se muestran lugares cercanos al centro de Seúl, ya que se desconoce tu ubicación."],
    fr: ["La carte n'a pas pu être chargée. Les fonctions SOS, recherche et liste des lieux fonctionnent toujours.", "Réessayer", "Affichage des lieux situés près du centre de Séoul, car votre position n'est pas connue."],
    de: ["Die Karte konnte nicht geladen werden. SOS, die Suche und die Liste der Orte funktionieren weiterhin.", "Erneut versuchen", "Es werden Orte in der Nähe des Zentrums von Seoul angezeigt, da Ihr Standort unbekannt ist."],
    pt: ["Não foi possível carregar o mapa. As funções SOS, busca e a lista de locais continuam funcionando.", "Tente novamente", "Exibindo locais próximos ao centro de Seul, pois sua localização é desconhecida."],
    ru: ["Карту не удалось загрузить. Функции SOS, поиска и список мест по-прежнему работают.", "Попробуйте ещё раз", "Показываются места вблизи центра Сеула, так как ваше местоположение неизвестно."],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].map_fail = L[l][0]; window.I18N[l].map_retry = L[l][1]; window.I18N[l].map_seoul = L[l][2]; }
})();

// 12/23 제미나이 후기: 검색 칸에 보이는 짧은 글(search_ph는 화면 읽기용), SOS '할 일', 네이버 지도 '주소 찾기'
(function () {
  const L = {
    en: ["Name, address", "What to do", "Find this address"],
    ja: ["名前・住所", "どうすればいいか", "この住所を検索する"],
    "zh-CN": ["名称或地址", "该怎么办", "查找此地址"],
    "zh-TW": ["名稱或地址", "該怎麼做", "尋找這個地址"],
    fr: ["Nom, adresse", "Que faire ?", "Trouver cette adresse"],
    es: ["Nombre, dirección", "Qué hacer", "Busca esta dirección"],
    pt: ["Nome, endereço", "O que fazer", "Encontre este endereço"],
    de: ["Name, Adresse", "Was ist zu tun?", "Diese Adresse finden"],
    ru: ["Название, адрес", "Что делать", "Найти этот адрес"],
    ko: ["이름·주소", "이럴 때 할 일", "이 주소 찾기"],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].search_short = L[l][0]; window.I18N[l].sos_do = L[l][1]; window.I18N[l].find_addr = L[l][2]; }
})();
// 12/24 목록 크게 보기: 단추 글(짧은 것)과 화면 읽기용 이름. 12/29: 지도를 덮지 않으므로 '작게'
(function () {
  const L = {
    en: ["List", "List", "Larger list", "Smaller list"],
    ja: ["一覧", "一覧", "一覧を大きく表示", "一覧を小さくする"],
    "zh-CN": ["列表", "列表", "放大列表", "缩小列表"],
    "zh-TW": ["清單", "清單", "放大清單", "縮小清單"],
    fr: ["Liste", "Liste", "Agrandir la liste", "Réduire la liste"],
    es: ["Lista", "Lista", "Ampliar la lista", "Reducir la lista"],
    pt: ["Lista", "Lista", "Ampliar a lista", "Reduzir a lista"],
    de: ["Liste", "Liste", "Liste vergrößern", "Liste verkleinern"],
    ru: ["Список", "Список", "Увеличить список", "Уменьшить список"],
    ko: ["목록 크게", "목록 작게", "목록 크게 보기", "목록 작게 보기"],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].to_list = L[l][0]; window.I18N[l].to_map = L[l][1]; window.I18N[l].to_list_long = L[l][2]; window.I18N[l].to_map_long = L[l][3]; }
})();
// 12/24 화장실 상태 단추: 질문, 깨끗, 잠김, 최근 7일, 안내, 고맙습니다, 취소, 합친 횟수
(function () {
  const K = ["tl_q", "tl_clean", "tl_locked", "tl_week", "tl_note", "tl_thanks", "tl_undo", "tl_same"];
  const L = {
    en: ["How was this toilet?", "It was clean", "It was locked", "Last 7 days", "Reports from visitors. We have not verified them.", "Thank you", "Undo", "This count covers all the toilets at this place together."],
    ja: ["このトイレはどうでしたか？", "きれいだった", "鍵がかかっていた", "過去7日間", "訪問者からの報告です。当方ではその真偽を確認しておりません。", "ありがとうございます", "元に戻す", "この数には、この場所にあるすべてのトイレが含まれています。"],
    "zh-CN": ["这个厕所怎么样？", "厕所很干净", "厕所门锁着", "过去7天", "访客提供的报告。我们尚未核实这些报告。", "谢谢", "撤销", "该统计数字涵盖了该场所内所有卫生间。"],
    "zh-TW": ["這間廁所怎麼樣？", "廁所很乾淨", "廁所門被鎖上了", "過去 7 天", "訪客提供的報告。我們尚未核實這些報告。", "謝謝", "撤銷", "此統計數字涵蓋了此處的所有廁所。"],
    es: ["¿Qué tal estaba este baño?", "Estaba limpio", "Estaba cerrado con llave", "Últimos 7 días", "Testimonios de visitantes. No los hemos verificado.", "Gracias", "Deshacer", "Este recuento incluye todos los aseos de este lugar en su conjunto."],
    fr: ["Comment étaient ces toilettes ?", "C'était propre", "C'était fermé à clé", "7 derniers jours", "Témoignages de visiteurs. Nous ne les avons pas vérifiés.", "Merci", "Annuler", "Ce décompte prend en compte l'ensemble des toilettes de cet établissement."],
    de: ["Wie war diese Toilette?", "Es war sauber", "Es war verschlossen", "Letzte 7 Tage", "Berichte von Besuchern. Wir haben diese nicht überprüft.", "Vielen Dank", "Rückgängig", "Diese Zählung umfasst alle Toiletten an diesem Ort insgesamt."],
    pt: ["O que você achou desse banheiro?", "Estava limpo", "Estava trancado", "Últimos 7 dias", "Relatos de visitantes. Não os verificamos.", "Obrigado", "Desfazer", "Essa contagem inclui todos os banheiros deste local."],
    ru: ["Как вам этот туалет?", "Там было чисто", "Дверь была заперта", "Последние 7 дней", "Отзывы посетителей. Мы их не проверяли.", "Спасибо", "Отменить", "Это число включает в себя все туалеты, расположенные в этом месте."],
    ko: ["이 화장실 어땠나요?", "깨끗했어요", "잠겨 있었어요", "최근 7일", "방문객이 누른 것으로, 저희가 확인한 것은 아닙니다.", "고맙습니다", "취소", "이 장소의 화장실을 합친 횟수입니다."],
  };
  for (const l in L) if (window.I18N[l]) K.forEach((k, i) => { window.I18N[l][k] = L[l][i]; });
})();

// 자료의 위치와 주소가 크게 다른 화장실(12/25)
(() => {
  const T = {
    "en": "The location of this toilet on the map may be wrong. Please go by the address.",
    "ko": "지도에 표시된 이 화장실의 위치가 틀릴 수 있어요. 주소를 보고 찾아가세요.",
    "ja": "地図上のこのトイレの位置は間違っている可能性があります。住所を参考にしてください。",
    "zh-CN": "地图上标注的这个厕所位置可能有误。请根据地址前往。",
    "zh-TW": "地圖上這間廁所的位置可能有誤。請依地址前往。",
    "fr": "L'emplacement de ces toilettes sur la carte est peut-être erroné. Veuillez vous fier à l'adresse.",
    "es": "Es posible que la ubicación de este aseo en el mapa sea incorrecta. Por favor, guíate por la dirección.",
    "pt": "A localização deste banheiro no mapa pode estar incorreta. Por favor, siga o endereço.",
    "de": "Die Lage dieser Toilette auf der Karte ist möglicherweise falsch. Bitte orientieren Sie sich an der Adresse.",
    "ru": "Местоположение этого туалета на карте может быть указано неверно. Пожалуйста, ориентируйтесь по адресу.",
  };
  for (const k in T) if (window.I18N[k]) window.I18N[k].loc_unsure = T[k];
})();

// 12/26 ATM 화면의 해외 카드 안내
(function () {
  const L = {
    en: "Not every ATM accepts foreign cards. Look for a “Global ATM” sign and your card's logo (Visa, Mastercard, etc.).",
    ko: "모든 ATM에서 해외 카드가 되는 것은 아닙니다. ‘Global ATM’ 표시와 내 카드 로고(Visa, Mastercard 등)를 확인하세요.",
    ja: "すべてのATMで海外発行カードが使えるわけではありません。「Global ATM」の表示と、お持ちのカードのロゴ（Visa、Mastercardなど）を確認してください。",
    "zh-CN": "并非所有ATM都支持境外银行卡。请确认是否有“Global ATM”标识以及您卡片的标志（Visa、Mastercard等）。",
    "zh-TW": "並非所有ATM都支援海外發行的卡片。請確認是否有「Global ATM」標示，以及您卡片的標誌（Visa、Mastercard等）。",
    es: "No todos los cajeros aceptan tarjetas extranjeras. Busque el cartel «Global ATM» y el logotipo de su tarjeta (Visa, Mastercard, etc.).",
    fr: "Tous les distributeurs n’acceptent pas les cartes étrangères. Cherchez la mention « Global ATM » et le logo de votre carte (Visa, Mastercard, etc.).",
    de: "Nicht jeder Geldautomat akzeptiert ausländische Karten. Achten Sie auf das Schild „Global ATM“ und das Logo Ihrer Karte (Visa, Mastercard usw.).",
    pt: "Nem todos os caixas eletrônicos aceitam cartões estrangeiros. Procure a indicação “Global ATM” e o logotipo do seu cartão (Visa, Mastercard etc.).",
    ru: "Не все банкоматы принимают иностранные карты. Ищите надпись «Global ATM» и логотип вашей карты (Visa, Mastercard и т. д.).",
  };
  for (const l in L) if (window.I18N[l]) window.I18N[l].atm_foreign = L[l];
  const U = {
    en: "ATM (bank name not confirmed)", ko: "ATM (은행 이름 확인 안 됨)", ja: "ATM（銀行名未確認）",
    "zh-CN": "ATM（银行名称未确认）", "zh-TW": "ATM（銀行名稱未確認）", es: "Cajero (banco sin confirmar)",
    fr: "Distributeur (banque non confirmée)", de: "Geldautomat (Bank nicht bestätigt)",
    pt: "Caixa eletrônico (banco não confirmado)", ru: "Банкомат (банк не подтверждён)",
  };
  for (const l in U) if (window.I18N[l]) window.I18N[l].atm_unknown = U[l];
})();

// ATM 화면의 달러 환율 한 줄
(() => {
  const L = {
    "en": "1 USD = ₩{r} ({d}). Your actual rate may differ.",
    "ko": "1달러 = {r}원 ({d}). 실제 내는 돈은 다를 수 있어요.",
    "ja": "1米ドル = {r}ウォン（{d}）。実際のレートは異なる場合があります。",
    "zh-CN": "1美元 = {r}韩元（{d}）。实际汇率可能不同。",
    "zh-TW": "1美元 = {r}韓元（{d}）。實際匯率可能不同。",
    "es": "1 USD = ₩{r} ({d}). El cambio real puede variar.",
    "fr": "1 USD = ₩{r} ({d}). Le taux réel peut différer.",
    "de": "1 USD = ₩{r} ({d}). Ihr tatsächlicher Kurs kann abweichen.",
    "pt": "1 USD = ₩{r} ({d}). A taxa real pode ser diferente.",
    "ru": "1 USD = ₩{r} ({d}). Фактический курс может отличаться."
  };
  for (const l in L) if (window.I18N[l]) window.I18N[l].usd_rate = L[l];
})();

// 12/27 새 메뉴와 박물관 문구(병원·숙소 이름도 여기서 바꿈)
(() => {
  const L = {
    "en": {"cat_medical": "Hospitals", "cat_stay": "Stays", "cat_see": "Things to do", "cat_safety": "Police & Embassy", "cat_museum": "Museums", "more": "More", "menu_all": "All menus", "menu_order": "Reorder", "menu_done": "Done", "menu_note": "The top {n} appear in the first row. Saved on this phone only.", "menu_reset": "Reset order", "t_museum": "Museum", "t_gallery": "Art gallery", "closed_days": "Closed", "hol_hours": "Holiday hours", "free": "Free"},
    "ko": {"cat_medical": "병원", "cat_stay": "숙소", "cat_see": "볼거리", "cat_safety": "경찰·대사관", "cat_museum": "박물관", "more": "더보기", "menu_all": "전체 메뉴", "menu_order": "순서 바꾸기", "menu_done": "완료", "menu_note": "위에서 {n}개가 첫 줄에 나옵니다. 이 휴대폰에만 저장됩니다.", "menu_reset": "기본 순서로", "t_museum": "박물관", "t_gallery": "미술관", "closed_days": "휴관일", "hol_hours": "공휴일 시간", "free": "무료"},
    "ja": {"cat_medical": "病院", "cat_stay": "宿泊", "cat_see": "見どころ", "cat_safety": "警察・大使館", "cat_museum": "博物館", "more": "もっと見る", "menu_all": "すべてのメニュー", "menu_order": "並べ替え", "menu_done": "完了", "menu_note": "上の{n}件が最初の列に表示されます。この端末にのみ保存されます。", "menu_reset": "元の順に戻す", "t_museum": "博物館", "t_gallery": "美術館", "closed_days": "休館日", "hol_hours": "祝日の時間", "free": "無料"},
    "zh-CN": {"cat_medical": "医院", "cat_stay": "住宿", "cat_see": "景点活动", "cat_safety": "警察·使馆", "cat_museum": "博物馆", "more": "更多", "menu_all": "全部菜单", "menu_order": "调整顺序", "menu_done": "完成", "menu_note": "前{n}项显示在第一行，仅保存在本机。", "menu_reset": "恢复默认", "t_museum": "博物馆", "t_gallery": "美术馆", "closed_days": "休馆日", "hol_hours": "节假日时间", "free": "免费"},
    "zh-TW": {"cat_medical": "醫院", "cat_stay": "住宿", "cat_see": "景點活動", "cat_safety": "警察·使館", "cat_museum": "博物館", "more": "更多", "menu_all": "全部選單", "menu_order": "調整順序", "menu_done": "完成", "menu_note": "前{n}項顯示在第一列，僅儲存在本機。", "menu_reset": "恢復預設", "t_museum": "博物館", "t_gallery": "美術館", "closed_days": "休館日", "hol_hours": "假日時間", "free": "免費"},
    "fr": {"cat_medical": "Hôpitaux", "cat_stay": "Hébergement", "cat_see": "À voir", "cat_safety": "Police et ambassade", "cat_museum": "Musées", "more": "Plus", "menu_all": "Tous les menus", "menu_order": "Réorganiser", "menu_done": "OK", "menu_note": "Les {n} premiers apparaissent sur la première ligne. Enregistré sur ce téléphone.", "menu_reset": "Ordre par défaut", "t_museum": "Musée", "t_gallery": "Galerie d'art", "closed_days": "Fermeture", "hol_hours": "Horaires fériés", "free": "Gratuit"},
    "es": {"cat_medical": "Hospitales", "cat_stay": "Alojamiento", "cat_see": "Qué ver", "cat_safety": "Policía y embajada", "cat_museum": "Museos", "more": "Más", "menu_all": "Todos los menús", "menu_order": "Reordenar", "menu_done": "Listo", "menu_note": "Los {n} primeros salen en la primera fila. Se guarda solo en este teléfono.", "menu_reset": "Orden inicial", "t_museum": "Museo", "t_gallery": "Galería de arte", "closed_days": "Cierra", "hol_hours": "Horario festivo", "free": "Gratis"},
    "pt": {"cat_medical": "Hospitais", "cat_stay": "Hospedagem", "cat_see": "O que ver", "cat_safety": "Polícia e embaixada", "cat_museum": "Museus", "more": "Mais", "menu_all": "Todos os menus", "menu_order": "Reordenar", "menu_done": "Concluir", "menu_note": "Os {n} primeiros aparecem na primeira linha. Salvo só neste telefone.", "menu_reset": "Ordem padrão", "t_museum": "Museu", "t_gallery": "Galeria de arte", "closed_days": "Fechado", "hol_hours": "Horário em feriados", "free": "Grátis"},
    "de": {"cat_medical": "Krankenhäuser", "cat_stay": "Unterkünfte", "cat_see": "Sehenswertes", "cat_safety": "Polizei & Botschaft", "cat_museum": "Museen", "more": "Mehr", "menu_all": "Alle Menüs", "menu_order": "Sortieren", "menu_done": "Fertig", "menu_note": "Die ersten {n} stehen in der ersten Zeile. Nur auf diesem Handy gespeichert.", "menu_reset": "Standardreihenfolge", "t_museum": "Museum", "t_gallery": "Kunstgalerie", "closed_days": "Ruhetage", "hol_hours": "Feiertagszeiten", "free": "Kostenlos"},
    "ru": {"cat_medical": "Больницы", "cat_stay": "Жильё", "cat_see": "Что посмотреть", "cat_safety": "Полиция и посольства", "cat_museum": "Музеи", "more": "Ещё", "menu_all": "Все разделы", "menu_order": "Порядок", "menu_done": "Готово", "menu_note": "Первые {n} показаны в верхней строке. Сохраняется только на этом телефоне.", "menu_reset": "Как было", "t_museum": "Музей", "t_gallery": "Художественная галерея", "closed_days": "Выходные", "hol_hours": "В праздники", "free": "Бесплатно"}
  };
  for (const l in L) if (window.I18N[l]) Object.assign(window.I18N[l], L[l]);
})();
Object.entries({"en": "Wi-Fi", "ko": "와이파이", "ja": "Wi-Fi", "zh-CN": "Wi-Fi", "zh-TW": "Wi-Fi", "fr": "Wi-Fi", "es": "Wi-Fi", "pt": "Wi-Fi", "de": "WLAN", "ru": "Wi-Fi"}).forEach(([l, v]) => { if (window.I18N[l]) window.I18N[l].chip_wifi = v; });
// 12/27 다음 묶음: 짧은 걷는 길 안내, 박물관 설명 화면
(function () {
  const L = {"en": {"gmap_note": "No walking directions on Google Maps here. Use Naver or Kakao.", "about_museum": "About", "read_more": "Read more", "audio_guide": "Audio guide", "exhibit_note": "Exhibits may not be on display now.", "kto_src": "Source: Korea Tourism Organization"}, "ko": {"gmap_note": "구글 지도는 걷는 길 안내가 안 됩니다. 네이버·카카오를 쓰세요.", "about_museum": "소개", "read_more": "더 읽기", "audio_guide": "오디오 해설", "exhibit_note": "지금은 전시 중이 아닐 수 있어요.", "kto_src": "출처: 한국관광공사"}, "ja": {"gmap_note": "Googleマップは徒歩の道案内ができません。NaverかKakaoを。", "about_museum": "紹介", "read_more": "続きを読む", "audio_guide": "音声ガイド", "exhibit_note": "展示物は現在展示されていない場合があります。", "kto_src": "出典：韓国観光公社"}, "zh-CN": {"gmap_note": "谷歌地图在韩国没有步行导航，请用Naver或Kakao。", "about_museum": "简介", "read_more": "展开全文", "audio_guide": "语音导览", "exhibit_note": "展品目前可能未在展出。", "kto_src": "来源：韩国观光公社"}, "zh-TW": {"gmap_note": "Google地圖在韓國沒有步行導航，請用Naver或Kakao。", "about_museum": "簡介", "read_more": "閱讀更多", "audio_guide": "語音導覽", "exhibit_note": "展品目前可能未展出。", "kto_src": "來源：韓國觀光公社"}, "fr": {"gmap_note": "Google Maps ne guide pas à pied ici. Utilisez Naver ou Kakao.", "about_museum": "Présentation", "read_more": "Lire la suite", "audio_guide": "Audioguide", "exhibit_note": "Les objets peuvent ne pas être exposés actuellement.", "kto_src": "Source : Office du tourisme de Corée"}, "es": {"gmap_note": "Google Maps no guía a pie aquí. Usa Naver o Kakao.", "about_museum": "Presentación", "read_more": "Leer más", "audio_guide": "Audioguía", "exhibit_note": "Las piezas pueden no estar expuestas ahora.", "kto_src": "Fuente: Organización de Turismo de Corea"}, "pt": {"gmap_note": "O Google Maps não guia a pé aqui. Use Naver ou Kakao.", "about_museum": "Sobre", "read_more": "Ler mais", "audio_guide": "Audioguia", "exhibit_note": "As peças podem não estar em exposição agora.", "kto_src": "Fonte: Organização de Turismo da Coreia"}, "de": {"gmap_note": "Google Maps zeigt hier keine Fußwege. Nutze Naver oder Kakao.", "about_museum": "Über das Museum", "read_more": "Mehr lesen", "audio_guide": "Audioguide", "exhibit_note": "Exponate sind derzeit eventuell nicht ausgestellt.", "kto_src": "Quelle: Korea Tourism Organization"}, "ru": {"gmap_note": "Google Карты здесь не строят пеший путь. Есть Naver и Kakao.", "about_museum": "О музее", "read_more": "Читать дальше", "audio_guide": "Аудиогид", "exhibit_note": "Экспонаты сейчас могут не выставляться.", "kto_src": "Источник: Организация туризма Кореи"}};
  for (const l in L) if (window.I18N[l]) Object.assign(window.I18N[l], L[l]);
})();

// 12/27 박물관 쉬는 날
(function () {
  const L = {"en": {"cl_seollal": "Lunar New Year", "cl_seollal_h": "Lunar New Year holidays", "cl_chuseok": "Chuseok (Korean Thanksgiving)", "cl_chuseok_h": "Chuseok holidays", "cl_ph": "Public holidays", "cl_weekend": "Weekends", "cl_none": "Open all year"}, "ko": {"cl_seollal": "설날", "cl_seollal_h": "설 연휴", "cl_chuseok": "추석", "cl_chuseok_h": "추석 연휴", "cl_ph": "공휴일", "cl_weekend": "주말", "cl_none": "연중무휴"}, "ja": {"cl_seollal": "旧正月", "cl_seollal_h": "旧正月の連休", "cl_chuseok": "秋夕（チュソク）", "cl_chuseok_h": "秋夕の連休", "cl_ph": "祝日", "cl_weekend": "週末", "cl_none": "年中無休"}, "zh-CN": {"cl_seollal": "春节", "cl_seollal_h": "春节连休", "cl_chuseok": "中秋节", "cl_chuseok_h": "中秋节连休", "cl_ph": "法定节假日", "cl_weekend": "周末", "cl_none": "全年无休"}, "zh-TW": {"cl_seollal": "春節", "cl_seollal_h": "春節連假", "cl_chuseok": "中秋節", "cl_chuseok_h": "中秋節連假", "cl_ph": "國定假日", "cl_weekend": "週末", "cl_none": "全年無休"}, "fr": {"cl_seollal": "Nouvel An lunaire", "cl_seollal_h": "Congés du Nouvel An lunaire", "cl_chuseok": "Chuseok (fête des moissons)", "cl_chuseok_h": "Congés de Chuseok", "cl_ph": "Jours fériés", "cl_weekend": "Week-ends", "cl_none": "Ouvert toute l'année"}, "es": {"cl_seollal": "Año Nuevo Lunar", "cl_seollal_h": "Festivos de Año Nuevo Lunar", "cl_chuseok": "Chuseok (fiesta de la cosecha)", "cl_chuseok_h": "Festivos de Chuseok", "cl_ph": "Festivos", "cl_weekend": "Fines de semana", "cl_none": "Abierto todo el año"}, "pt": {"cl_seollal": "Ano Novo Lunar", "cl_seollal_h": "Feriado do Ano Novo Lunar", "cl_chuseok": "Chuseok (festa da colheita)", "cl_chuseok_h": "Feriado de Chuseok", "cl_ph": "Feriados", "cl_weekend": "Fins de semana", "cl_none": "Aberto o ano todo"}, "de": {"cl_seollal": "Mondneujahr", "cl_seollal_h": "Feiertage zum Mondneujahr", "cl_chuseok": "Chuseok (Erntedankfest)", "cl_chuseok_h": "Chuseok-Feiertage", "cl_ph": "Feiertage", "cl_weekend": "Wochenenden", "cl_none": "Ganzjährig geöffnet"}, "ru": {"cl_seollal": "Лунный Новый год", "cl_seollal_h": "Праздники Лунного Нового года", "cl_chuseok": "Чхусок (праздник урожая)", "cl_chuseok_h": "Праздники Чхусок", "cl_ph": "Праздничные дни", "cl_weekend": "Выходные", "cl_none": "Без выходных"}};
  for (const l in L) if (window.I18N[l]) Object.assign(window.I18N[l], L[l]);
})();
Object.entries({"en": "Exhibit guide", "ko": "전시 해설", "ja": "展示解説", "zh-CN": "展品讲解", "zh-TW": "展品解說", "fr": "Guide des collections", "es": "Guía de la exposición", "pt": "Guia da exposição", "de": "Ausstellungsführer", "ru": "Путеводитель по экспозиции"}).forEach(([l, v]) => { if (window.I18N[l]) window.I18N[l].exhibit_guide = v; });
Object.entries({"en": "see details", "ko": "쉬는 날은 상세에서", "ja": "詳細を確認", "zh-CN": "详情请看", "zh-TW": "詳情請看", "fr": "voir détails", "es": "ver detalles", "pt": "ver detalhes", "de": "Details ansehen", "ru": "см. подробно"}).forEach(([l, v]) => { if (window.I18N[l]) window.I18N[l].see_details = v; });
Object.entries({"en": ["We don't have a street address for this place. Show the driver the map.", "The map could not load. Please try again."], "ko": ["자료에 주소가 없는 곳입니다. 기사님께 지도를 보여 주세요.", "지도를 불러오지 못했습니다. 다시 해 주세요."], "ja": ["この場所の住所データがありません。運転手に地図を見せてください。", "地図を読み込めませんでした。もう一度お試しください。"], "zh-CN": ["我们没有此地点的街道地址。请把地图给司机看。", "地图无法加载，请重试。"], "zh-TW": ["我們沒有此地點的街道地址。請把地圖給司機看。", "地圖無法載入，請再試一次。"], "fr": ["Nous n'avons pas l'adresse de ce lieu. Montrez la carte au chauffeur.", "La carte n'a pas pu se charger. Veuillez réessayer."], "es": ["No tenemos la dirección de este lugar. Muestre el mapa al conductor.", "No se pudo cargar el mapa. Inténtelo de nuevo."], "pt": ["Não temos o endereço deste local. Mostre o mapa ao motorista.", "Não foi possível carregar o mapa. Tente novamente."], "de": ["Für diesen Ort haben wir keine Straßenadresse. Zeigen Sie dem Fahrer die Karte.", "Die Karte konnte nicht geladen werden. Bitte erneut versuchen."], "ru": ["У нас нет адреса этого места. Покажите водителю карту.", "Не удалось загрузить карту. Попробуйте ещё раз."]}).forEach(([l, v]) => { if (window.I18N[l]) { window.I18N[l].driver_noaddr = v[0]; window.I18N[l].driver_nomap = v[1]; } });

// 12/29 부탁 카드의 '지금 곤란하세요?' (사장님 승인 시안 '나')
(function () {
  const L = {"ko": {"st_q": "지금 곤란하세요?", "st_sick": "배가 아파요", "st_lost": "길을 잃었어요", "st_item": "잃어버렸어요", "st_shop": "가게·숙소에서", "tr_sick": "", "tr_lost": "", "tr_item": "", "st_119": "구급", "st_1330": "통역", "st_112": "경찰", "st_theft": "도난일 때", "st_info": "가까운 곳은 공공자료로 찾은 것이며 추천이 아니에요. 문을 닫았을 수 있으니 먼저 전화해 보세요. 많이 아프면 119, 위험하면 112에 전화하세요. 이 앱은 의료 조언을 하지 않아요."}, "en": {"st_q": "Need help right now?", "st_sick": "My stomach hurts", "st_lost": "I'm lost", "st_item": "I lost something", "st_shop": "In shops and hotels", "tr_sick": "My stomach hurts. Please tell me where the nearest clinic or hospital is.", "tr_lost": "I'm lost. Please tell me where I am.", "tr_item": "I lost my belongings. I would like to report it.", "st_119": "Ambulance", "st_1330": "Interpreter", "st_112": "Police", "st_theft": "If stolen", "st_info": "These nearby places were found in public data and are not recommendations. They may be closed, so please call first. If you feel very ill, call 119. If you are in danger, call 112. This app does not give medical advice."}, "ja": {"st_q": "今すぐサポートが必要ですか？", "st_sick": "お腹が痛い", "st_lost": "道に迷ってしまった", "st_item": "物をなくしました", "st_shop": "お店やホテルでは", "tr_sick": "お腹が痛いです。一番近い診療所や病院がどこにあるか教えてください。", "tr_lost": "道に迷ってしまいました。今どこにいるのか教えてください。", "tr_item": "持ち物をなくしてしまいました。紛失届を出したいのですが。", "st_119": "救急車", "st_1330": "通訳者", "st_112": "警察", "st_theft": "盗難に遭った場合", "st_info": "これらの近隣の場所は公開データから見つかったものであり、推奨するものではありません。休業している可能性もありますので、事前に電話でご確認ください。体調が著しく悪い場合は119番へ、危険な状況にある場合は112番へ通報してください。このアプリは医療上のアドバイスを提供するものではありません。"}, "zh-CN": {"st_q": "现在需要帮助吗？", "st_sick": "我肚子疼", "st_lost": "我迷路了", "st_item": "我弄丢了东西", "st_shop": "在商店和酒店里", "tr_sick": "我肚子疼。请告诉我最近的诊所或医院在哪里。", "tr_lost": "我迷路了。请告诉我我在哪里。", "tr_item": "我丢了东西，想报失。", "st_119": "救护车", "st_1330": "口译员", "st_112": "警察", "st_theft": "若被盗", "st_info": "这些附近地点来自公开数据，并非推荐。它们可能已关闭，因此请先致电确认。若感觉身体极度不适，请拨打119；若身处危险之中，请拨打112。本应用不提供医疗建议。"}, "zh-TW": {"st_q": "現在需要幫助嗎？", "st_sick": "我的肚子痛", "st_lost": "我迷路了", "st_item": "我弄丟了某樣東西", "st_shop": "在商店和飯店裡", "tr_sick": "我肚子痛。請告訴我最近的診所或醫院在哪裡。", "tr_lost": "我迷路了。請告訴我現在在哪裡。", "tr_item": "我弄丟了隨身物品，想報失。", "st_119": "救護車", "st_1330": "口譯員", "st_112": "警方", "st_theft": "若遭竊", "st_info": "這些鄰近地點是從公開資料中搜尋到的，並非推薦資訊。這些場所可能已關閉，請先致電確認。若您感到病情嚴重，請撥打 119；若您身處危險之中，請撥打 112。本應用程式不提供醫療建議。"}, "fr": {"st_q": "Vous avez besoin d'aide tout de suite ?", "st_sick": "J'ai mal au ventre", "st_lost": "J'ai perdu mon chemin", "st_item": "J'ai perdu quelque chose", "st_shop": "Dans les magasins et les hôtels", "tr_sick": "J'ai mal au ventre. Pouvez-vous m'indiquer où se trouve le cabinet médical ou l'hôpital le plus proche ?", "tr_lost": "Je ne trouve pas mon chemin. Pouvez-vous me dire où je suis ?", "tr_item": "J'ai perdu mes affaires. Je voudrais faire une déclaration de perte.", "st_119": "Ambulance", "st_1330": "Interprète (anglais)", "st_112": "Police", "st_theft": "En cas de vol", "st_info": "Ces lieux situés à proximité ont été identifiés à partir de données publiques et ne constituent pas des recommandations. Il se peut qu'ils soient fermés ; veuillez donc appeler au préalable. Si vous vous sentez très mal, composez le 119. Si vous êtes en danger, composez le 112. Cette application ne fournit aucun conseil médical."}, "es": {"st_q": "¿Necesitas ayuda ahora mismo?", "st_sick": "Me duele el estómago", "st_lost": "No encuentro el camino", "st_item": "He perdido algo", "st_shop": "En tiendas y hoteles", "tr_sick": "Me duele el estómago. Por favor, dime dónde está la clínica o el hospital más cercano.", "tr_lost": "No encuentro el camino. Por favor, dime dónde estoy.", "tr_item": "He perdido mis pertenencias. Me gustaría denunciarlo.", "st_119": "Ambulancia", "st_1330": "Intérprete (inglés)", "st_112": "Policía", "st_theft": "En caso de robo", "st_info": "Estos lugares cercanos se han encontrado en bases de datos públicas y no constituyen recomendaciones. Es posible que estén cerrados, así que llama antes de acudir. Si te encuentras muy mal, llama al 119. Si estás en peligro, llama al 112. Esta aplicación no ofrece asesoramiento médico."}, "pt": {"st_q": "Precisa de ajuda agora mesmo?", "st_sick": "Meu estômago está doendo", "st_lost": "Não sei onde estou", "st_item": "Perdi uma coisa", "st_shop": "Em lojas e hotéis", "tr_sick": "Estou com dor de estômago. Por favor, me diga onde fica a clínica ou o hospital mais próximo.", "tr_lost": "Não consigo achar o caminho. Por favor, me diga onde estou.", "tr_item": "Perdi meus pertences. Gostaria de registrar a ocorrência.", "st_119": "Ambulância", "st_1330": "Intérprete (inglês)", "st_112": "Polícia", "st_theft": "Em caso de roubo", "st_info": "Esses locais próximos foram encontrados em bancos de dados públicos e não constituem recomendações. Eles podem estar fechados; portanto, ligue antes de ir. Se você estiver se sentindo muito mal, ligue para o 119. Se estiver em perigo, ligue para o 112. Este aplicativo não oferece orientação médica."}, "de": {"st_q": "Brauchen Sie gerade Hilfe?", "st_sick": "Ich habe Bauchschmerzen", "st_lost": "Ich weiß nicht, wo ich bin", "st_item": "Ich habe etwas verloren", "st_shop": "In Geschäften und Hotels", "tr_sick": "Ich habe Bauchschmerzen. Bitte sagen Sie mir, wo die nächste Praxis oder das nächste Krankenhaus ist.", "tr_lost": "Ich habe mich verlaufen. Bitte sagen Sie mir, wo ich bin.", "tr_item": "Ich habe meine Sachen verloren. Ich möchte dies melden.", "st_119": "Krankenwagen", "st_1330": "Dolmetscher (Englisch)", "st_112": "Polizei", "st_theft": "Im Falle eines Diebstahls", "st_info": "Diese Orte in Ihrer Nähe wurden anhand öffentlich zugänglicher Daten ermittelt und stellen keine Empfehlungen dar. Möglicherweise sind sie geschlossen; bitte rufen Sie daher vorher an. Wenn Sie sich sehr unwohl fühlen, wählen Sie 119. Wenn Sie in Gefahr sind, wählen Sie 112. Diese App bietet keine medizinische Beratung."}, "ru": {"st_q": "Нужна помощь прямо сейчас?", "st_sick": "У меня болит живот", "st_lost": "Не могу найти дорогу", "st_item": "У меня пропала вещь", "st_shop": "В магазинах и отелях", "tr_sick": "У меня болит живот. Скажите, пожалуйста, где находится ближайшая поликлиника или больница.", "tr_lost": "Не могу найти дорогу. Скажите, пожалуйста, где я нахожусь.", "tr_item": "У меня пропали вещи. Мне нужно подать заявление о пропаже.", "st_119": "Скорая помощь", "st_1330": "Переводчик", "st_112": "Полиция", "st_theft": "В случае кражи", "st_info": "Эти близлежащие места были найдены в открытых источниках и не являются рекомендациями. Они могут быть закрыты, поэтому, пожалуйста, позвоните заранее. Если вы чувствуете себя очень плохо, звоните по номеру 119. Если вы находитесь в опасности, звоните по номеру 112. Это приложение не предоставляет медицинских рекомендаций. Линия 1330 на русском языке: с 08:00 до 19:00."}};
  for (const l in L) if (window.I18N[l]) Object.assign(window.I18N[l], L[l]);
})();

/* 12/29 점검 1: 인터넷이 끊겨 못 받았을 때 */
(function () {
  const L = {
    en: "No connection. Couldn’t load places.", ko: "연결이 끊겨 불러오지 못했어요.", ja: "接続が切れて読み込めませんでした。",
    "zh-CN": "网络已断开，无法加载。", "zh-TW": "網路中斷，無法載入。", fr: "Pas de connexion. Chargement impossible.",
    es: "Sin conexión. No se pudo cargar.", pt: "Sem conexão. Não foi possível carregar.", de: "Keine Verbindung. Laden fehlgeschlagen.",
    ru: "Нет связи. Не удалось загрузить.",
  };
  for (const l in L) if (window.I18N[l]) window.I18N[l].net_fail = L[l];
})();

/* 12/29 첫 화면 '가': 목록 머리줄의 짧은 개수 */
(function () {
  const L = { en: "{n}", ja: "{n}件", "zh-CN": "{n} 处", "zh-TW": "{n} 處", fr: "{n}", es: "{n}", pt: "{n}", de: "{n}", ru: "{n}", ko: "{n}곳" };
  for (const l in L) if (window.I18N[l]) window.I18N[l].count_n = L[l];
})();

/* 12/29 점검 7·8: 지도 안에 없을 때, 한국 밖에서 열었을 때 */
(function () {
  const L = {
    en: ["None on the map. Showing the closest ones.", "You’re outside Korea, so here is Seoul."],
    ko: ["지도 안에는 없어 가까운 곳을 보여 줘요.", "한국 밖이라 서울을 보여 줘요."],
    ja: ["地図内にはないため、近くの場所を表示します。", "韓国国外のため、ソウルを表示します。"],
    "zh-CN": ["地图内没有，显示附近的地点。", "您不在韩国，现显示首尔。"],
    "zh-TW": ["地圖內沒有，顯示附近的地點。", "您不在韓國，現顯示首爾。"],
    fr: ["Rien sur la carte. Voici les plus proches.", "Vous êtes hors de Corée : voici Séoul."],
    es: ["No hay en el mapa. Estos son los más cercanos.", "Estás fuera de Corea: te mostramos Seúl."],
    pt: ["Nada no mapa. Veja os mais próximos.", "Você está fora da Coreia: mostrando Seul."],
    de: ["Nichts auf der Karte. Hier die nächsten Orte.", "Sie sind außerhalb Koreas: hier ist Seoul."],
    ru: ["На карте нет. Показываем ближайшие.", "Вы не в Корее — показываем Сеул."],
  };
  for (const l in L) if (window.I18N[l]) { window.I18N[l].none_in_view = L[l][0]; window.I18N[l].abroad = L[l][1]; }
})();
