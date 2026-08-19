// ==UserScript==
// @name            e_adblocker
// @name:ja         広告ブロッカー
// @author          ye
// @description     Block ads by site-specific rules.
// @description:ja  サイト毎のルールで広告をブロックします。
// @include         http://*/*
// @include         https://*/*
// @version         0.1.0
// ==/UserScript==

// ============================================================
// ルール定義
// ============================================================
var rules = [

    // --- Yahoo Japan ---
    {
        domain: 'yahoo.co.jp',
        selectors: [
            '.ads',
            '#ad-container',
            '.yjad_premium'
        ]
    },

    // --- itainews.com（痛いニュース。難読化されたclass/id名で広告を仕込むタイプ。
    //     プレフィックス一致で今後追加される広告枠にもある程度追従できるようにしている）
    //     広告SDKの「表示失敗」検知（サイズ0を検出して発火する）を避けるため、
    //     サイズは潰さず透明化のみ行うstealthモードを使う ---
    {
        domain: 'itainews.com',
        stealth: true,
        selectors: [
            '.fykffqwzlcfy9bzb9xlqm16',  // 記事内スライダー広告
            // '[class^="fykffqwzlc"]',     // 上記広告枠内で使われる難読化クラス全般
            // '[id^="fykffqwzlc"]',        // 同上（ID版）
            '[id^="img_dggn"]'           // 画面下部固定（スティッキー）バナー広告
        ]
    },
    {
        // 広告ブロック検出時に出る「広告表示を許可してください」ナグ本体。
        // これはSDKの計測対象ではないので通常どおり完全に潰してよい
        domain: 'itainews.com',
        selectors: [
            '.css-164v9iy'
        ]
    },

    // --- chaos2ch.com（DLsiteアフィリエイト広告） ---
    {
        domain: 'chaos2ch.com',
        selectors: [
            'a[href^="https://dlaf.jp/"]'
        ]
    },

    // --- 共通（全サイト） ---
    {
        domain: null,   // nullで全サイト対象
        selectors: [
            'ins.adsbygoogle',
            '[id*="google_ads"]',
            'iframe[src*="googlesyndication"]',
            'iframe[src*="doubleclick.net"]',
            '.gam-ad-inline',            // getallmedia系SSP広告枠（複数サイトで頻出のため全サイト共通に）
            '[id^="gam-ad-container-"]'
        ]
    }

];

// ============================================================
// 適用処理（ここより下は基本的に編集不要）
// ============================================================
var host = location.hostname;

// 通常モード：サイズごと潰して完全に消す（広告SDKの計測を気にしなくてよい要素向け）
var CSS_RULE =
    '{ ' +
    '  width: 1px !important; ' +
    '  height: 1px !important; ' +
    '  min-width: 0 !important; ' +
    '  min-height: 0 !important; ' +
    '  max-width: 1px !important; ' +
    '  max-height: 1px !important; ' +
    '  overflow: hidden !important; ' +
    '  opacity: 0 !important; ' +
    '  pointer-events: none !important; ' +
    '  position: absolute !important; ' +
    '  clip: rect(0, 0, 0, 0) !important; ' +
    '  margin: 0 !important; ' +
    '  padding: 0 !important; ' +
    '}';

// stealthモード：サイズ・配置はそのままに透明化のみ行う。
// 広告SDKがgetBoundingClientRect等でサイズ0を検知して「表示失敗」を
// カウントし、広告ブロック検出ナグを出してくるサイト向け。
// 見た目には広告は消えるが、広告があった分の空白は残る。
var CSS_RULE_STEALTH =
    '{ ' +
    '  opacity: 0 !important; ' +
    '  pointer-events: none !important; ' +
    '}';

// domain が null なら全サイト対象。文字列なら単一ドメイン、配列なら
// そのうちいずれかのドメインに一致すれば対象とする
function matchesDomain(domain, host) {
    if (domain === null) {
        return true;
    }
    if (Array.isArray(domain)) {
        for (var j = 0; j < domain.length; j++) {
            if (host.indexOf(domain[j]) !== -1) {
                return true;
            }
        }
        return false;
    }
    return host.indexOf(domain) !== -1;
}

for (var i = 0; i < rules.length; i++) {
    var rule = rules[i];

    if (matchesDomain(rule.domain, host)) {
        var cssRule = rule.stealth ? CSS_RULE_STEALTH : CSS_RULE;
        SLEX_addStyle(rule.selectors.join(',') + cssRule);
    }
}
