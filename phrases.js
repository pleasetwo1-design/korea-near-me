// "한국인에게 보여주기" 부탁 카드
// ko: 한국인이 읽을 문장(크게 표시), 나머지: 여행자가 읽는 뜻
// 순서: en, ja, zh-CN, zh-TW, fr, es, pt, de, ru
window.PHRASES = [
  {
    id: "room", icon: "🛏️",
    title: ["Room for tonight?", "今夜、空室はありますか", "今晚有空房吗", "今晚有空房嗎", "Une chambre pour ce soir ?", "¿Hay habitación esta noche?", "Tem quarto para hoje?", "Zimmer für heute Nacht?", "Есть номер на сегодня?"],
    ko: "오늘 밤 빈방 있나요?\n1박에 얼마예요?",
    tr: ["Do you have a room for tonight? How much is one night?", "今夜、空いている部屋はありますか？1泊いくらですか？", "今晚有空房吗？住一晚多少钱？", "今晚有空房嗎？住一晚多少錢？", "Avez-vous une chambre pour ce soir ? Combien coûte une nuit ?", "¿Tiene una habitación para esta noche? ¿Cuánto cuesta la noche?", "Tem um quarto para hoje à noite? Quanto custa a diária?", "Haben Sie ein Zimmer für heute Nacht? Was kostet eine Nacht?", "Есть свободный номер на сегодня? Сколько стоит ночь?"],
  },
  {
    id: "waitlist", icon: "📋",
    title: ["Restaurant waiting list", "お店の順番待ち登録", "餐厅排队登记", "餐廳排隊登記", "Liste d'attente au restaurant", "Lista de espera del restaurante", "Lista de espera do restaurante", "Warteliste im Restaurant", "Очередь в ресторан"],
    ko: "한국 휴대폰 번호가 없어요.\n대기 등록을 대신 해 주실 수 있나요?",
    tr: ["I don't have a Korean phone number. Could you put me on the waiting list?", "韓国の電話番号がありません。順番待ちの登録をしていただけますか？", "我没有韩国手机号。可以帮我登记排队吗？", "我沒有韓國手機號碼。可以幫我登記排隊嗎？", "Je n'ai pas de numéro coréen. Pouvez-vous m'inscrire sur la liste d'attente ?", "No tengo número de teléfono coreano. ¿Puede ponerme en la lista de espera?", "Não tenho número de telefone coreano. Pode me colocar na lista de espera?", "Ich habe keine koreanische Telefonnummer. Können Sie mich auf die Warteliste setzen?", "У меня нет корейского номера. Не могли бы вы записать меня в очередь?"],
  },
  {
    id: "card", icon: "💳",
    title: ["Paying with a foreign card", "海外カードで支払い", "用境外卡付款", "用海外卡付款", "Payer avec une carte étrangère", "Pagar con tarjeta extranjera", "Pagar com cartão estrangeiro", "Mit ausländischer Karte zahlen", "Оплата иностранной картой"],
    ko: "해외 카드로 결제할 수 있나요?\n안 되면 현금으로 낼게요.",
    tr: ["Can I pay with a foreign card? If not, I'll pay in cash.", "海外のカードで払えますか？だめなら現金で払います。", "可以用境外卡付款吗？不行的话我付现金。", "可以用海外卡付款嗎？不行的話我付現金。", "Puis-je payer avec une carte étrangère ? Sinon, je paierai en espèces.", "¿Puedo pagar con tarjeta extranjera? Si no, pago en efectivo.", "Posso pagar com cartão estrangeiro? Se não, pago em dinheiro.", "Kann ich mit einer ausländischen Karte zahlen? Sonst zahle ich bar.", "Можно оплатить иностранной картой? Если нет, заплачу наличными."],
  },
  {
    // 12/22 교통카드(관광공사 불편 신고 1/4이 결제, 해외 카드는 교통 결제가 안 됨). 2026.3.17부터 서울 지하철 1~8호선 발매기에서 해외 Visa·Master로 기후동행카드·1회권 구매 가능(수수료 약 3.7%, 아시아경제 2026.3.16 https://view.asiae.co.kr/en/article/2026031609113223115). 역마다 다를 수 있다는 문장은 i18n tip_vary
    id: "transit", icon: "🚇",
    title: ["Buy or top up a transit card", "交通カードの購入・チャージ", "购买或充值交通卡", "購買或儲值交通卡", "Acheter ou recharger une carte de transport", "Comprar o recargar una tarjeta de transporte", "Comprar ou recarregar um cartão de transporte", "Fahrkarte kaufen oder aufladen", "Купить или пополнить проездную карту"],
    ko: "교통카드를 사고 싶어요.\n현금으로 충전해 주세요.",
    tr: ["I'd like to buy a transit card. Please top it up with cash.", "交通カードを買いたいです。現金でチャージしてください。", "我想买一张交通卡。请帮我用现金充值。", "我想買一張交通卡。請幫我用現金儲值。", "Je voudrais acheter une carte de transport. Pouvez-vous la recharger en espèces ?", "Quisiera comprar una tarjeta de transporte. Recárguela en efectivo, por favor.", "Gostaria de comprar um cartão de transporte. Por favor, recarregue com dinheiro.", "Ich möchte eine Fahrkarte kaufen. Bitte laden Sie sie mit Bargeld auf.", "Я хочу купить проездную карту. Пополните её, пожалуйста, наличными."],
    tip: ["Seoul subway ticket machines (Lines 1–8) accept foreign Visa and Mastercard cards for the Climate Card and single tickets (about 3.7% fee). Top-ups at convenience stores are usually cash only.", "ソウル地下鉄（1～8号線）の券売機では、海外のVisa・Mastercardで「気候同行カード」や1回用乗車券を購入できます（手数料約3.7％）。コンビニでのチャージは通常、現金のみです。", "首尔地铁（1至8号线）售票机可用境外Visa和万事达卡购买“气候同行卡”和单程票（手续费约3.7%）。便利店充值通常只收现金。", "首爾地鐵（1至8號線）售票機可用海外 Visa 及 Mastercard 購買「氣候同行卡」及單程票（手續費約 3.7%）。便利商店儲值通常只收現金。", "Les distributeurs du métro de Séoul (lignes 1 à 8) acceptent les cartes Visa et Mastercard étrangères pour la Climate Card et les tickets à l'unité (frais d'environ 3,7 %). Les recharges en supérette se font généralement en espèces uniquement.", "Las máquinas del metro de Seúl (líneas 1 a 8) aceptan tarjetas Visa y Mastercard extranjeras para la Climate Card y los billetes sencillos (comisión de aprox. 3,7 %). Las recargas en tiendas de conveniencia suelen ser solo en efectivo.", "As máquinas do metrô de Seul (linhas 1 a 8) aceitam cartões Visa e Mastercard estrangeiros para o Climate Card e bilhetes avulsos (taxa de cerca de 3,7%). Recargas em lojas de conveniência geralmente são só em dinheiro.", "Die Fahrkartenautomaten der U-Bahn Seoul (Linien 1–8) akzeptieren ausländische Visa- und Mastercard-Karten für die Climate Card und Einzelfahrkarten (ca. 3,7 % Gebühr). Aufladen im Convenience-Store ist meist nur bar möglich.", "Автоматы сеульского метро (линии 1–8) принимают иностранные карты Visa и Mastercard для покупки Climate Card и разовых билетов (комиссия около 3,7 %). Пополнение в магазинах у дома обычно только наличными."],
    tipKo: "서울 지하철 1~8호선 발매기에서는 해외 Visa·Mastercard로 기후동행카드와 1회권을 살 수 있습니다(수수료 약 3.7%). 편의점 충전은 보통 현금만 됩니다.",
  },
  {
    id: "kiosk", icon: "🖥️",
    title: ["Help with the order kiosk", "注文機（キオスク）を手伝って", "请帮我用点餐机", "請幫我用點餐機", "Aide pour la borne de commande", "Ayuda con el quiosco de pedidos", "Ajuda com o quiosque de pedidos", "Hilfe am Bestellautomaten", "Помогите с киоском заказа"],
    ko: "키오스크 주문을 도와주실 수 있나요?\n해외 카드가 안 돼요.",
    tr: ["Could you help me order at the kiosk? My foreign card doesn't work.", "キオスクでの注文を手伝っていただけますか？海外カードが使えません。", "可以帮我用点餐机点餐吗？我的境外卡用不了。", "可以幫我用點餐機點餐嗎？我的海外卡不能用。", "Pouvez-vous m'aider à commander à la borne ? Ma carte étrangère ne marche pas.", "¿Me ayuda a pedir en el quiosco? Mi tarjeta extranjera no funciona.", "Pode me ajudar a pedir no quiosque? Meu cartão estrangeiro não funciona.", "Können Sie mir am Bestellautomaten helfen? Meine ausländische Karte geht nicht.", "Помогите, пожалуйста, заказать в киоске. Моя иностранная карта не работает."],
  },
  {
    id: "taxi", icon: "🚕",
    title: ["Call a taxi for me", "タクシーを呼んでほしい", "请帮我叫出租车", "請幫我叫計程車", "Appeler un taxi pour moi", "Pedir un taxi por mí", "Chamar um táxi para mim", "Bitte ein Taxi rufen", "Вызовите мне такси"],
    ko: "택시 좀 불러 주실 수 있나요?\n요금은 제가 낼게요.",
    tr: ["Could you call a taxi for me? I'll pay the fare.", "タクシーを呼んでいただけますか？料金は私が払います。", "可以帮我叫一辆出租车吗？车费我自己付。", "可以幫我叫一台計程車嗎？車資我自己付。", "Pouvez-vous m'appeler un taxi ? Je paierai la course.", "¿Me puede pedir un taxi? Yo pago el viaje.", "Pode chamar um táxi para mim? Eu pago a corrida.", "Könnten Sie mir ein Taxi rufen? Ich bezahle die Fahrt.", "Не могли бы вы вызвать мне такси? Я сам оплачу поездку."],
  },
  {
    id: "toilet", icon: "🚻",
    title: ["Toilet door code", "トイレの暗証番号", "厕所密码", "廁所密碼", "Code des toilettes", "Código del baño", "Senha do banheiro", "Toilettencode", "Код от туалета"],
    ko: "화장실 비밀번호가 뭐예요?\n화장실이 어디 있나요?",
    tr: ["What's the code for the restroom? Where is the restroom?", "トイレの暗証番号は何ですか？トイレはどこですか？", "厕所密码是多少？厕所在哪里？", "廁所密碼是多少？廁所在哪裡？", "Quel est le code des toilettes ? Où sont les toilettes ?", "¿Cuál es el código del baño? ¿Dónde está el baño?", "Qual é a senha do banheiro? Onde fica o banheiro?", "Wie lautet der Code für die Toilette? Wo ist die Toilette?", "Какой код от туалета? Где туалет?"],
  },
  {
    id: "trash", icon: "🗑️",
    title: ["Where to throw trash", "ゴミの捨て場所", "垃圾扔哪里", "垃圾丟哪裡", "Où jeter mes déchets", "Dónde tirar la basura", "Onde jogar o lixo", "Wohin mit dem Müll", "Куда выбросить мусор"],
    ko: "이 쓰레기는 어디에 버리면 되나요?",
    tr: ["Where can I throw this trash away?", "このゴミはどこに捨てればいいですか？", "这个垃圾可以扔在哪里？", "這個垃圾可以丟在哪裡？", "Où puis-je jeter ces déchets ?", "¿Dónde puedo tirar esta basura?", "Onde posso jogar este lixo?", "Wo kann ich diesen Müll wegwerfen?", "Куда можно выбросить этот мусор?"],
  },
  {
    id: "menu", icon: "🍚",
    title: ["Restaurant rules", "食堂のルール", "餐厅规矩", "餐廳規矩", "Règles du restaurant", "Normas del restaurante", "Regras do restaurante", "Regeln im Restaurant", "Правила ресторана"],
    ko: "1인 1메뉴 주문해야 하나요?\n반찬이랑 물은 셀프인가요?",
    tr: ["Do I need to order one dish per person? Are side dishes and water self-service?", "1人1品の注文が必要ですか？おかずと水はセルフですか？", "必须每人点一份吗？小菜和水是自助的吗？", "必須每人點一份嗎？小菜和水是自助的嗎？", "Faut-il commander un plat par personne ? Les accompagnements et l'eau sont-ils en libre-service ?", "¿Hay que pedir un plato por persona? ¿Las guarniciones y el agua son de autoservicio?", "Preciso pedir um prato por pessoa? Os acompanhamentos e a água são self-service?", "Muss jede Person ein Gericht bestellen? Sind Beilagen und Wasser Selbstbedienung?", "Нужно заказывать по одному блюду на человека? Закуски и вода — самообслуживание?"],
  },
  {
    id: "delivery", icon: "🛵",
    title: ["Order food delivery for me", "出前を頼んでほしい", "请帮我点外卖", "請幫我叫外送", "Commander une livraison pour moi", "Pedir comida a domicilio por mí", "Pedir delivery para mim", "Essen für mich bestellen", "Закажите мне доставку еды"],
    ko: "배달 주문을 대신 해 주실 수 있나요?\n돈은 현금으로 드릴게요.",
    tr: ["Could you order food delivery for me? I'll give you the money in cash.", "出前の注文を代わりにしていただけますか？お金は現金で渡します。", "可以帮我点外卖吗？我给您现金。", "可以幫我叫外送嗎？我給您現金。", "Pouvez-vous commander une livraison pour moi ? Je vous donne l'argent en espèces.", "¿Podría pedirme comida a domicilio? Le doy el dinero en efectivo.", "Pode pedir delivery para mim? Eu te dou o dinheiro em espécie.", "Könnten Sie Essen für mich bestellen? Ich gebe Ihnen das Geld bar.", "Не могли бы вы заказать мне доставку еды? Я отдам деньги наличными."],
  },
  {
    id: "slow", icon: "🗣️",
    title: ["I don't speak Korean", "韓国語が話せません", "我不会说韩语", "我不會說韓語", "Je ne parle pas coréen", "No hablo coreano", "Não falo coreano", "Ich spreche kein Koreanisch", "Я не говорю по-корейски"],
    ko: "한국어를 잘 못해요.\n번역 앱으로 이야기해도 될까요?",
    tr: ["I don't speak Korean well. May we talk using a translation app?", "韓国語があまりできません。翻訳アプリで話してもいいですか？", "我韩语不好。可以用翻译软件交流吗？", "我韓語不好。可以用翻譯軟體溝通嗎？", "Je parle mal coréen. Pouvons-nous utiliser une appli de traduction ?", "No hablo bien coreano. ¿Podemos hablar con una app de traducción?", "Não falo bem coreano. Podemos conversar usando um app de tradução?", "Ich spreche kaum Koreanisch. Können wir eine Übersetzungs-App benutzen?", "Я плохо говорю по-корейски. Можно общаться через переводчик?"],
  },
];
