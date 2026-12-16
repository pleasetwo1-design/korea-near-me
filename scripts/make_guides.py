"""검색으로 들어오게 하는 언어별 소개 페이지(guide/<lang>.html)와 sitemap.xml, robots.txt를 만든다."""
import html
import os

BASE = "https://pleasetwo1-design.github.io/korea-near-me/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
P = {
 "en": ("Korea Near Me — Free Wi-Fi, toilets, clinics & SOS map for travelers in Korea",
        "Find free public Wi-Fi, public toilets, clinics, pharmacies, hotels and festivals near you in Seoul and all of Korea. Emergency numbers 112, 119 and 1330 in one tap. Free, no sign-up.",
        "Everything a traveler needs nearby in Korea — on one map",
        ["Free public Wi-Fi spots across Seoul and Korea", "Public toilets with opening hours, accessible toilets and baby changing", "Clinics and hospitals with their departments, plus pharmacies", "Hotels, hostels and traditional hanok stays", "Festivals and events happening now", "SOS: police 112, ambulance 119, 24h travel helpline 1330 with interpreters", "\"Show to a Korean\" cards and one-tap Papago / Google Translate conversation", "Open places in Naver Map or Kakao Map (Google Maps walking directions are limited in Korea)"],
        "Open the map", "Free · no sign-up · 10 languages · data from Korean public data and OpenStreetMap"),
 "ja": ("Korea Near Me — 韓国旅行の無料Wi-Fi・トイレ・病院・緊急連絡マップ",
        "ソウルや韓国全土で、近くの無料Wi-Fi、公衆トイレ、病院、薬局、ホテル、お祭りをすぐ探せます。緊急番号112・119・1330もワンタップ。無料・登録不要。",
        "韓国旅行で必要なものを、ひとつの地図で",
        ["ソウル・韓国全土の無料公共Wi-Fi", "公衆トイレ（営業時間・多目的トイレ・おむつ台）", "診療科目が分かる病院・医院と薬局", "ホテル・ホステル・韓屋ステイ", "開催中のお祭り・イベント", "SOS：警察112、救急119、24時間観光通訳1330", "韓国人に見せるお願いカードとPapago・Google翻訳の会話モード", "NAVER地図・カカオマップで開く（韓国ではGoogleマップの徒歩案内が制限されています）"],
        "地図を開く", "無料・登録不要・10言語対応・韓国の公共データとOpenStreetMap"),
 "zh-CN": ("Korea Near Me — 韩国旅行免费Wi-Fi、厕所、医院与紧急求助地图",
        "在首尔和韩国各地快速找到附近的免费Wi-Fi、公共厕所、医院、药店、酒店和节庆活动。一键拨打112、119、1330。免费，无需注册。",
        "韩国旅行需要的一切，都在一张地图上",
        ["首尔及韩国各地免费公共Wi-Fi", "公共厕所（开放时间、无障碍厕所、尿布台）", "显示科室的医院、诊所和药店", "酒店、青旅和韩屋住宿", "正在举办的节庆和活动", "SOS：警察112、急救119、24小时旅游翻译热线1330", "给韩国人看的求助卡，一键打开Papago/Google翻译对话", "用Naver地图或Kakao地图打开（在韩国Google地图步行导航受限）"],
        "打开地图", "免费 · 无需注册 · 10种语言 · 韩国公共数据与OpenStreetMap"),
 "zh-TW": ("Korea Near Me — 韓國旅遊免費Wi-Fi、廁所、醫院與緊急求助地圖",
        "在首爾和韓國各地快速找到附近的免費Wi-Fi、公共廁所、醫院、藥局、飯店和節慶活動。一鍵撥打112、119、1330。免費，不需註冊。",
        "韓國旅遊需要的一切，都在一張地圖上",
        ["首爾及韓國各地免費公共Wi-Fi", "公共廁所（開放時間、無障礙廁所、尿布台）", "顯示科別的醫院、診所和藥局", "飯店、青旅和韓屋住宿", "正在舉辦的節慶和活動", "SOS：警察112、救護119、24小時旅遊翻譯專線1330", "給韓國人看的求助卡，一鍵開啟Papago/Google翻譯對話", "用Naver地圖或Kakao地圖開啟（在韓國Google地圖步行導航受限）"],
        "開啟地圖", "免費 · 不需註冊 · 10種語言 · 韓國公共資料與OpenStreetMap"),
 "fr": ("Korea Near Me — Carte Wi-Fi gratuit, toilettes, cliniques et SOS en Corée",
        "Trouvez près de vous le Wi-Fi public gratuit, les toilettes, cliniques, pharmacies, hôtels et festivals à Séoul et partout en Corée. Numéros d'urgence 112, 119, 1330 en un geste. Gratuit, sans inscription.",
        "Tout ce dont un voyageur a besoin en Corée, sur une seule carte",
        ["Wi-Fi public gratuit à Séoul et en Corée", "Toilettes publiques (horaires, accessibles, table à langer)", "Cliniques et hôpitaux avec leurs spécialités, et pharmacies", "Hôtels, auberges et hanok", "Festivals et événements en cours", "SOS : police 112, ambulance 119, assistance touristique 1330 avec interprètes 24 h/24", "Cartes « à montrer » et conversation Papago / Google Traduction", "Ouvrir dans Naver Map ou Kakao Map (itinéraires à pied limités sur Google Maps en Corée)"],
        "Ouvrir la carte", "Gratuit · sans inscription · 10 langues · données publiques coréennes et OpenStreetMap"),
 "es": ("Korea Near Me — Mapa de Wi-Fi gratis, baños, clínicas y SOS en Corea",
        "Encuentra cerca Wi-Fi público gratis, baños, clínicas, farmacias, hoteles y festivales en Seúl y toda Corea. Emergencias 112, 119 y 1330 con un toque. Gratis, sin registro.",
        "Todo lo que un viajero necesita en Corea, en un solo mapa",
        ["Wi-Fi público gratis en Seúl y Corea", "Baños públicos (horario, accesibles, cambiador)", "Clínicas y hospitales con sus especialidades, y farmacias", "Hoteles, hostales y casas hanok", "Festivales y eventos en curso", "SOS: policía 112, ambulancia 119, línea turística 1330 con intérpretes 24 h", "Tarjetas para mostrar y conversación con Papago / Google Traductor", "Abrir en Naver Map o Kakao Map (Google Maps limita las rutas a pie en Corea)"],
        "Abrir el mapa", "Gratis · sin registro · 10 idiomas · datos públicos coreanos y OpenStreetMap"),
 "pt": ("Korea Near Me — Mapa de Wi-Fi grátis, banheiros, clínicas e SOS na Coreia",
        "Encontre perto de você Wi-Fi público grátis, banheiros, clínicas, farmácias, hotéis e festivais em Seul e em toda a Coreia. Emergência 112, 119 e 1330 com um toque. Grátis, sem cadastro.",
        "Tudo o que o viajante precisa na Coreia, em um só mapa",
        ["Wi-Fi público grátis em Seul e na Coreia", "Banheiros públicos (horário, acessíveis, trocador)", "Clínicas e hospitais com especialidades, e farmácias", "Hotéis, hostels e casas hanok", "Festivais e eventos acontecendo agora", "SOS: polícia 112, ambulância 119, linha turística 1330 com intérpretes 24 h", "Cartões para mostrar e conversa com Papago / Google Tradutor", "Abrir no Naver Map ou Kakao Map (o Google Maps limita rotas a pé na Coreia)"],
        "Abrir o mapa", "Grátis · sem cadastro · 10 idiomas · dados públicos coreanos e OpenStreetMap"),
 "de": ("Korea Near Me — Karte für Gratis-WLAN, Toiletten, Ärzte & Notfall in Korea",
        "Finde in Seoul und ganz Korea kostenloses WLAN, öffentliche Toiletten, Ärzte, Apotheken, Hotels und Festivals in der Nähe. Notrufe 112, 119 und 1330 mit einem Tipp. Kostenlos, ohne Anmeldung.",
        "Alles, was Reisende in Korea brauchen – auf einer Karte",
        ["Kostenloses öffentliches WLAN in Seoul und Korea", "Öffentliche Toiletten (Öffnungszeiten, barrierefrei, Wickeltisch)", "Praxen und Kliniken mit Fachrichtungen, Apotheken", "Hotels, Hostels und Hanok-Unterkünfte", "Aktuelle Festivals und Veranstaltungen", "SOS: Polizei 112, Rettung 119, Touristen-Hotline 1330 mit Dolmetschern (24 h)", "Zeigekarten und Gespräch mit Papago / Google Übersetzer", "In Naver Map oder Kakao Map öffnen (Google Maps bietet in Korea kaum Fußwege)"],
        "Karte öffnen", "Kostenlos · ohne Anmeldung · 10 Sprachen · koreanische Open Data und OpenStreetMap"),
 "ru": ("Korea Near Me — карта бесплатного Wi-Fi, туалетов, клиник и SOS в Корее",
        "Найдите рядом бесплатный Wi-Fi, общественные туалеты, клиники, аптеки, отели и фестивали в Сеуле и по всей Корее. Экстренные номера 112, 119 и 1330 в одно касание. Бесплатно, без регистрации.",
        "Всё, что нужно путешественнику в Корее, — на одной карте",
        ["Бесплатный общественный Wi-Fi в Сеуле и Корее", "Общественные туалеты (часы работы, для маломобильных, пеленальный столик)", "Клиники и больницы с отделениями, аптеки", "Отели, хостелы и ханоки", "Фестивали и события сейчас", "SOS: полиция 112, скорая 119, круглосуточная турлиния 1330 с переводчиками", "Карточки «показать корейцу» и разговор через Papago / Google Переводчик", "Открыть в Naver Map или Kakao Map (в Корее Google Maps почти не строит пешие маршруты)"],
        "Открыть карту", "Бесплатно · без регистрации · 10 языков · открытые данные Кореи и OpenStreetMap"),
}
HREF = {k: BASE + "guide/" + k + ".html" for k in P}


def page(lang, d):
    title, desc, h1, items, cta, foot = d
    e = html.escape
    alts = "\n".join(f'<link rel="alternate" hreflang="{k}" href="{v}">' for k, v in HREF.items())
    return f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{HREF[lang]}">
{alts}
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}icons/icon-512.png">
<link rel="icon" href="../icons/icon-192.png">
<style>body{{font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:24px 18px;line-height:1.6;color:#111}}h1{{font-size:24px;line-height:1.3}}
.cta{{display:inline-block;background:#0f6fff;color:#fff;padding:14px 22px;border-radius:12px;font-weight:800;text-decoration:none;font-size:18px;margin:12px 0}}
li{{margin:6px 0}}.langs a{{margin-right:10px}}small{{color:#555}}</style></head>
<body><p><img src="../icons/icon-192.png" width="56" height="56" alt=""></p>
<h1>{e(h1)}</h1><p>{e(desc)}</p>
<a class="cta" href="../?lang={lang}&amp;src=guide">{e(cta)} →</a>
<ul>{"".join(f"<li>{e(i)}</li>" for i in items)}</ul>
<a class="cta" href="../?lang={lang}&amp;src=guide">{e(cta)} →</a>
<p><small>{e(foot)}</small></p>
<p class="langs"><small>{" ".join(f'<a href="{k}.html">{k}</a>' for k in P)}</small></p>
</body></html>
"""


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "guide"), exist_ok=True)
    for k, d in P.items():
        open(os.path.join(ROOT, "guide", k + ".html"), "w", encoding="utf-8").write(page(k, d))
    urls = [BASE] + list(HREF.values())
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {BASE}sitemap.xml\n")
    print("ok", len(P))
