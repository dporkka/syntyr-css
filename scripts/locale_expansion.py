"""Authored locale packs; review against the English source before publishing."""
LOCALES = {
    "zh-CN": ("zh-cn/", "简体中文"),
    "ja": ("ja/", "日本語"),
    "de": ("de/", "Deutsch"),
    "fr": ("fr/", "Français"),
    "ar": ("ar/", "العربية"),
}
# Each tuple follows the explicit schema consumed by the two static renderers.
LANDING_FIELDS = ("title", "description", "heading", "intro", "features", "items", "resources", "note", "languages", "skip")
QUICK_FIELDS = ("start", "search", "description", "steps", "example", "more", "languages", "query", "empty", "count", "note", "english", "home")
LANDING = {
"zh-CN": (
    "Syntyr CSS | 轻量级语义 HTML CSS 框架",
    "使用开源 CSS 组件、主题和区块构建网站与 SaaS 仪表盘，无需 JavaScript 运行时。",
    "面向现代界面的 CSS 组件",
    "Syntyr 是面向网站、应用和管理后台的 CSS 优先设计系统。使用语义 HTML 和可复用样式，无需依赖 JavaScript 框架。",
    "可以构建什么",
    ("SaaS 仪表盘、表单、数据表格和响应式界面。", "通过主题和设计令牌调整颜色、排版及间距。", "MIT 许可的可复用组件和区块；复制示例前请检查版本兼容性。"),
    "浏览文档", "以下资源为英文。此页面已翻译，但并不表示全部文档和工具均已翻译。", "语言", "跳至内容"),
"ja": (
    "Syntyr CSS | セマンティック HTML 向け軽量 CSS フレームワーク",
    "オープンソースの CSS コンポーネント、テーマ、ブロックでサイトや SaaS ダッシュボードを構築。JavaScript ランタイムは不要です。",
    "モダンな UI のための CSS コンポーネント",
    "Syntyr はサイト、アプリ、管理画面向けの CSS ファーストなデザインシステムです。セマンティック HTML と再利用可能なスタイルを使い、JavaScript フレームワークに依存せず構築できます。",
    "構築できるもの",
    ("SaaS ダッシュボード、フォーム、データテーブル、レスポンシブ UI。", "テーマとデザイントークンで色、文字組み、余白を調整。", "MIT ライセンスの再利用可能なコンポーネントとブロック。例の利用前にバージョン互換性を確認してください。"),
    "ドキュメントを見る", "以下の資料は英語です。このページは翻訳されていますが、すべての文書やツールが翻訳済みという意味ではありません。", "言語", "本文へ移動"),
"de": (
    "Syntyr CSS | Leichtes CSS-Framework für semantisches HTML",
    "Erstellen Sie Websites und SaaS-Dashboards mit quelloffenen CSS-Komponenten, Themes und Blöcken ohne JavaScript-Laufzeit.",
    "CSS-Komponenten für moderne Oberflächen",
    "Syntyr ist ein CSS-orientiertes Designsystem für Websites, Anwendungen und Verwaltungsoberflächen. Nutzen Sie semantisches HTML und wiederverwendbare Stile ohne JavaScript-Framework.",
    "Was Sie erstellen können",
    ("SaaS-Dashboards, Formulare, Datentabellen und responsive Oberflächen.", "Themes und Design-Tokens für Farben, Typografie und Abstände.", "Wiederverwendbare Komponenten und Blöcke unter MIT-Lizenz; prüfen Sie vor dem Kopieren die Versionskompatibilität."),
    "Dokumentation entdecken", "Die folgenden Ressourcen sind auf Englisch. Nicht alle Dokumente und Werkzeuge sind bereits übersetzt.", "Sprachen", "Zum Inhalt springen"),
"fr": (
    "Syntyr CSS | Framework CSS léger pour HTML sémantique",
    "Créez des sites et tableaux de bord SaaS avec des composants CSS, thèmes et blocs libres, sans environnement JavaScript obligatoire.",
    "Des composants CSS pour des interfaces modernes",
    "Syntyr est un système de design centré sur CSS pour les sites, applications et interfaces d’administration. Utilisez du HTML sémantique et des styles réutilisables sans dépendre d’un framework JavaScript.",
    "Ce que vous pouvez créer",
    ("Tableaux de bord SaaS, formulaires, tableaux de données et interfaces adaptatives.", "Thèmes et jetons de design pour les couleurs, la typographie et les espacements.", "Composants et blocs réutilisables sous licence MIT ; vérifiez la compatibilité de version avant de copier les exemples."),
    "Explorer la documentation", "Les ressources ci-dessous sont en anglais. Tous les documents et outils ne sont pas encore traduits.", "Langues", "Aller au contenu"),
"ar": (
    "Syntyr CSS | إطار CSS خفيف للغة HTML الدلالية",
    "أنشئ مواقع ولوحات تحكم SaaS باستخدام مكونات CSS وقوالب وسمات مفتوحة المصدر دون اشتراط تشغيل JavaScript.",
    "مكونات CSS لواجهات حديثة",
    "Syntyr نظام تصميم يعتمد أولاً على CSS للمواقع والتطبيقات ولوحات الإدارة. استخدم HTML الدلالية وأنماطاً قابلة لإعادة الاستخدام دون الاعتماد على إطار JavaScript.",
    "ما يمكنك إنشاؤه",
    ("لوحات تحكم SaaS ونماذج وجداول بيانات وواجهات متجاوبة.", "سمات ورموز تصميم لضبط الألوان والخطوط والمسافات.", "مكونات وكتل قابلة لإعادة الاستخدام بترخيص MIT؛ تحقق من توافق الإصدار قبل نسخ الأمثلة."),
    "استكشف التوثيق", "الموارد التالية باللغة الإنجليزية. ترجمة هذه الصفحة لا تعني أن جميع الوثائق والأدوات مترجمة.", "اللغات", "انتقل إلى المحتوى"),
}
QUICK = {
"zh-CN": ("开始使用 Syntyr CSS", "搜索 Syntyr", "在本地安装 Syntyr CSS，使用语义 HTML 构建首个界面，无需 JavaScript 运行时。",
    ("从已发布的 GitHub 版本下载 syntyr.core.css。", "将文件保存至应用的静态 CSS 目录。", "加载样式表，并在 HTML 中使用 Syntyr 类。"),
    "第一个组件", "完整分发指南（英文）", "语言", "搜索文档、组件和工具", "未找到匹配项。", "匹配结果", "按标题、描述或关键词搜索公开资源。英文资源已标注。", "英文", "首页"),
"ja": ("Syntyr CSS を始める", "Syntyr を検索", "Syntyr CSS をローカルに導入し、JavaScript ランタイムなしでセマンティック HTML の UI を作ります。",
    ("公開済みの GitHub リリースから syntyr.core.css をダウンロードします。", "アプリの静的 CSS ディレクトリに保存します。", "スタイルシートを読み込み、HTML で Syntyr クラスを使用します。"),
    "最初のコンポーネント", "配布ガイド（英語）", "言語", "文書、コンポーネント、ツールを検索", "一致する項目はありません。", "検索結果", "公開リソースをタイトル、説明、キーワードで検索します。英語の資料は明示されています。", "英語", "ホーム"),
"de": ("Erste Schritte mit Syntyr CSS", "Syntyr durchsuchen", "Installieren Sie Syntyr CSS lokal und erstellen Sie Ihre erste semantische HTML-Oberfläche ohne JavaScript-Laufzeit.",
    ("Laden Sie syntyr.core.css aus einem veröffentlichten GitHub-Release herunter.", "Speichern Sie die Datei im statischen CSS-Verzeichnis Ihrer Anwendung.", "Binden Sie das Stylesheet ein und verwenden Sie Syntyr-Klassen im HTML."),
    "Ihre erste Komponente", "Vollständige Anleitung (Englisch)", "Sprachen", "Dokumentation, Komponenten und Werkzeuge suchen", "Keine passenden Ergebnisse.", "Treffer", "Durchsuchen Sie öffentliche Ressourcen nach Titel, Beschreibung oder Schlüsselwort. Englische Ressourcen sind gekennzeichnet.", "Englisch", "Startseite"),
"fr": ("Démarrer avec Syntyr CSS", "Rechercher dans Syntyr", "Installez Syntyr CSS localement et créez votre première interface en HTML sémantique sans environnement JavaScript obligatoire.",
    ("Téléchargez syntyr.core.css depuis une version publiée sur GitHub.", "Placez le fichier dans le répertoire CSS statique de votre application.", "Chargez la feuille de style et utilisez les classes Syntyr dans votre HTML."),
    "Votre premier composant", "Guide complet de distribution (anglais)", "Langues", "Rechercher documentation, composants et outils", "Aucun résultat correspondant.", "Résultats", "Recherchez les ressources publiques par titre, description ou mot-clé. Les ressources en anglais sont signalées.", "Anglais", "Accueil"),
"ar": ("ابدأ مع Syntyr CSS", "ابحث في Syntyr", "ثبّت Syntyr CSS محلياً وأنشئ واجهتك الأولى باستخدام HTML الدلالية دون اشتراط تشغيل JavaScript.",
    ("نزّل syntyr.core.css من إصدار منشور على GitHub.", "احفظ الملف في مجلد CSS الثابت الخاص بتطبيقك.", "حمّل ورقة الأنماط واستخدم فئات Syntyr في HTML."),
    "مكوّنك الأول", "دليل التوزيع الكامل (بالإنجليزية)", "اللغات", "ابحث في الوثائق والمكونات والأدوات", "لا توجد نتائج مطابقة.", "النتائج", "ابحث في الموارد العامة حسب العنوان أو الوصف أو الكلمات المفتاحية. الموارد الإنجليزية موضّحة.", "الإنجليزية", "الرئيسية"),
}
LABELS = {
    "zh-CN": ("组件与区块", "CSS 类", "设计令牌", "动画与 SVG", "搜索 Syntyr"),
    "ja": ("コンポーネントとブロック", "CSS クラス", "デザイントークン", "アニメーションと SVG", "Syntyr を検索"),
    "de": ("Komponenten und Blöcke", "CSS-Klassen", "Design-Tokens", "Animation und SVG", "Syntyr durchsuchen"),
    "fr": ("Composants et blocs", "Classes CSS", "Jetons de design", "Animations et SVG", "Rechercher dans Syntyr"),
    "ar": ("المكونات والكتل", "فئات CSS", "رموز التصميم", "الحركة وSVG", "ابحث في Syntyr"),
}
def pack(fields, values):
    return {code: dict(zip(fields, data, strict=True)) for code, data in values.items()}
