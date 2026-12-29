/* =========================================================
   FansMask 產品頁與教學頁（/fansmask/、/en/fansmask/、/ja/fansmask/、
   /fansmask/blur-faces-iphone/）。由 tools/build.mjs 呼叫。
   只寫真實的功能與價格：改價格或功能時，這裡、assets 以外的
   llms.txt 與首頁都要一起改。
   ========================================================= */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SITE = 'https://dgyh.tw';
const STORE = 'https://apps.apple.com/tw/app/fansmask/id6845822093';
/* FansMask 的社群帳號（頁面底部、頁尾、JSON-LD sameAs、llms.txt） */
const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/fansmaskapp/', '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/>'],
  ['X', 'https://x.com/fansmaskapp/', '<path d="M4 4l16 16M20 4 4 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  ['Facebook', 'https://www.facebook.com/profile.php?id=61597625788123', '<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13.2 20v-7h2.3l.4-2.6h-2.7V8.8c0-.8.3-1.3 1.4-1.3h1.4V5.2c-.3 0-1.1-.1-2-.1-2 0-3.3 1.2-3.3 3.4v1.9H8.4V13h2.3v7" fill="currentColor"/>'],
];
const socialLinks = cls => `<ul class="${cls}">${SOCIAL.map(([n, u, svg]) => `<li><a href="${u}" rel="me noopener" target="_blank"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg><span>${n}</span></a></li>`).join('')}</ul>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 各語言產品頁的網址；hreflang 只列有這一頁的語言 */
export const FM_PATHS = { 'zh-Hant': '/fansmask/', en: '/en/fansmask/', ja: '/ja/fansmask/' };
export const HOWTO_PATH = '/fansmask/blur-faces-iphone/';
const HOME = { 'zh-Hant': '/', en: '/en/', ja: '/ja/' };
const HTML_LANG = { 'zh-Hant': 'zh-Hant-TW', en: 'en', ja: 'ja' };
const OG_LOCALE = { 'zh-Hant': 'zh_TW', en: 'en_US', ja: 'ja_JP' };
const FONTS = { 'zh-Hant': '', en: '', ja: '&family=Noto+Sans+JP:wght@400;500;700' };

/* ---------------- 文案 ---------------- */
const T = {
  'zh-Hant': {
    shotAlt: ['按一下，臉自動打碼', '多機拍攝，聲音自動對齊', '影片絕不上傳', '小地方也對得準', '多種格式，隨你輸出', '五種語言，隨時切換'],
    reelHint: '左右滑動看更多畫面，點圖片可以放大。',
    useTitle: '適合誰用',
    useLead: '只要影片裡有不想公開的臉，就用得到。',
    uses: [
      ['Vlog 與街頭拍攝', '在街上、店裡、捷運上拍片，難免拍到路人。上傳前把不相干的臉蓋好，不把別人的臉公開出去。'],
      ['健身房、滑板場、聚會', '拍自己訓練、練招或和朋友出去玩，背景常常有別人。按一下，旁邊的人自動打碼；不需要打的那一個，拖到垃圾桶就好。'],
      ['同學、孩子與校園活動', '畢業典禮、社團成果、運動會，畫面裡都是同學和小朋友。分享到社群前，先把沒同意露臉的人遮好。'],
      ['採訪、紀錄與教學影片', '受訪者要匿名、示範畫面裡有客人或學生，用追蹤馬賽克一路蓋好，輸出前再逐格檢查。'],
      ['接案與商業交片', '交給客戶的片子要去識別化時，素材不用上傳到別人的伺服器，留在自己手機上處理。'],
    ],
    storyTitle: '為什麼做 FansMask',
    story: [
      '剪過片的人都知道，打碼是最花時間的一步：一格一格對位置，臉一動就要重調。FansMask 把這件事交給手機：自動找臉、讓馬賽克跟著走，你只要檢查和補漏。',
      '打碼規則由一位剪了 10 年片的片師調整，目標是替你省下約八成的打碼時間。我們也堅持影片全程留在你的手機裡：不上傳、不用註冊，App 裡沒有廣告。',
    ],
    socialTitle: '追蹤 FansMask',
    socialLead: '新功能、使用技巧與更新消息，都會發在這裡。',
    title: 'FansMask｜iPhone 影片臉部自動打碼、自動追蹤馬賽克 App',
    desc: 'FansMask 是 iPhone／iPad 的影片打碼 App：按一下自動找出影片裡的臉，馬賽克跟著臉移動，輸出前逐格檢查漏打。全程在手機上處理、影片不上傳。免費版可處理 1 分鐘以內的影片。',
    h1: 'FansMask：影片裡的臉，<br>按一下自動打碼。',
    lead: '給影片創作者的打碼 App。自動偵測臉部、馬賽克一路跟著走，輸出前再幫你逐格檢查。影片全程留在你的 iPhone，不上傳。',
    factsTitle: '重點整理',
    facts: [
      ['是什麼', 'iPhone 與 iPad 的影片打碼 App，自動替影片裡的臉加上會跟著移動的馬賽克或模糊，也能手動加馬賽克、替照片打碼、剪輯影片。'],
      ['隱私', '偵測、追蹤、打碼、剪輯與輸出都在你的裝置上完成，影片和照片不會上傳。不需要註冊或登入，App 內沒有廣告，不收集廣告識別碼（IDFA）。'],
      ['價格', '免費下載。免費版可處理 1 分鐘以內的影片，照片打碼不限次數。完整版不限影片長度：月訂閱 NT$150（首月 NT$60）、年訂閱 NT$890、買斷 NT$2,490（台灣 App Store 價格，實際以 App 內顯示為準）。'],
      ['支援裝置', 'iPhone、iPad，iOS 18 以上。'],
      ['介面語言', '繁體中文、English、日本語、한국어、ไทย'],
      ['開發者', '登高一呼有限公司（台北）。打碼規則由一位剪了 10 年片的片師調整。'],
    ],
    store: '在 App Store 下載',
    featTitle: '功能',
    feats: [
      ['按一下，臉自動打碼', '按「自動上碼」，App 找出畫面裡的臉並打上馬賽克，馬賽克跟著臉移動；側臉、遠處的小臉也會找。也能用 App 的相機邊拍邊打碼，照片也能打碼。'],
      ['多機拍攝，聲音自動對齊', '比對聲音，把不同手機拍的片段對到同一刻。'],
      ['手動補、追蹤、微調', '自己畫馬賽克，按「追蹤」讓它跟著目標移動；放大畫面加微調搖桿，小地方也對得準。也有車牌專用的方形馬賽克。'],
      ['完整的剪輯工具', '分割、刪除、調速、音量、淡入淡出、裁切與旋轉，加文字、疊影片或圖片。'],
      ['輸出前幫你檢查', '找出漏打的一兩格並一鍵補上、提醒露出的臉；輸出 MP4 或 MOV，自動核對格數。'],
      ['影片不離開你的手機', '純本機運算，打碼和剪輯不需要連網。免註冊登入、沒有廣告。'],
    ],
    howTitle: '怎麼替影片的臉打碼',
    howDesc: '用 FansMask 在 iPhone 上替影片裡的臉加上自動追蹤的馬賽克。',
    steps: [
      ['匯入影片', '打開 FansMask，從相簿或「檔案」選擇影片。同一刻用好幾支手機拍的，可以一起選。'],
      ['先剪好畫面', '刪掉不要的片段、調好速度、加好文字或圖層。畫面確定後再上碼，馬賽克才會對準最後的畫面。'],
      ['按「自動上碼」', 'App 找出每一格裡的臉並打上馬賽克，馬賽克會跟著臉移動。'],
      ['檢查與補漏', '點馬賽克可以拖曳、縮放；漏掉的地方到「馬賽克」→「新增」自己畫一個，再按「追蹤」讓它跟著目標走。'],
      ['輸出', '選 MP4 或 MOV、解析度與幀率。輸出前會檢查漏掉的格並提醒露出的臉，完成後存進相簿。'],
    ],
    howMore: '完整教學：iPhone 影片臉部打碼怎麼做',
    faqTitle: '常見問題',
    faq: [
      ['FansMask 會把我的影片上傳嗎？', '不會。偵測、追蹤、打碼、剪輯與輸出都在你的 iPhone 或 iPad 上完成，影片和照片不會上傳，打碼也不需要連網。App 只會把「開啟 App」與 App Store 購買、訂閱的事件交給 Meta 用來衡量廣告成效，不包含影片內容，也不收集廣告識別碼。詳見隱私權政策。'],
      ['免費能用多久？', '免費版沒有使用期限：可以處理 1 分鐘以內的影片，照片打碼不限次數。影片超過 1 分鐘時，可以選其中 1 分鐘來處理。需要處理更長的影片，再升級完整版。'],
      ['完整版多少錢？', '台灣 App Store 價格：月訂閱 NT$150（首月 NT$60）、年訂閱 NT$890、一次付清的買斷 NT$2,490。買斷不是訂閱，不會自動續訂。實際價格以 App 內顯示為準。'],
      ['支援多長的影片？', '免費版 1 分鐘以內。完整版沒有設定長度上限，實際能處理多長取決於裝置的儲存空間；影片越長，自動上碼需要的時間越久，App 會顯示進度。'],
      ['怎麼手動加馬賽克？', '在編輯畫面點「馬賽克」→「新增」，用手指在畫面上拖曳畫出馬賽克。想讓它跟著人或物體移動，選取後按「追蹤」。可以在「外觀」調整模糊或馬賽克、圓形或方形、強度與大小。'],
      ['自動打碼會漏掉嗎？', '有可能，例如臉被擋住或拍得很模糊時。所以輸出前 FansMask 會檢查漏打的一兩格並讓你一鍵補上，也會提醒畫面裡還露出的臉。發布前仍建議自己看過一次。'],
      ['可以替照片打碼嗎？', '可以。選照片，自動偵測臉部並打碼，再存回相簿。免費版的照片打碼不限次數。'],
      ['有 Mac 版嗎？', 'FansMask for Mac 即將在 Mac App Store 推出。它是獨立的 App，需另外購買（iPhone 的購買不能在 Mac 使用），以一次買斷為主，價格會在上架時公布。'],
      ['需要註冊帳號嗎？', '不需要。沒有帳號、不用登入，打開就能用。'],
    ],
    privacy: '隱私權政策',
    support: '客服：support@tewkr.com',
    backHome: '登高一呼首頁',
    langName: '繁體中文',
  },

  en: {
    shotAlt: ['Tap once to blur faces', 'Multi-camera, synced by sound', 'Videos are never uploaded', 'Precise on small spots', 'Export in the format you need', 'Five languages'],
    reelHint: 'Swipe for more screens, tap one to enlarge.',
    useTitle: 'Who it is for',
    useLead: 'Anyone with a face in a video that should not be shown.',
    uses: [
      ['Vlogs and street filming', 'Film on the street, in a shop or on the train and strangers end up in the shot. Cover the faces that are not part of your story before you post.'],
      ['Gyms, skateparks and parties', 'Film your training, your tricks or a night out and other people are in the background. One tap masks everyone; drag the one you want to show to the bin.'],
      ['Classmates, kids and school events', 'Graduations, club shows and sports days are full of classmates and children. Cover anyone who has not agreed to appear before you share.'],
      ['Interviews, documentaries and tutorials', 'Keep an interviewee anonymous, or hide customers and students in a demo, with a mosaic that follows them, then check every frame before export.'],
      ['Client work', 'When footage for a client must be anonymised, it never goes to someone else\'s server: it stays on your phone.'],
    ],
    storyTitle: 'Why we made FansMask',
    story: [
      'Anyone who edits video knows masking is the slowest part: placing a blur frame by frame and redoing it whenever a face moves. FansMask hands that to the phone. It finds the faces and keeps the mosaic on them; you check and fill the gaps.',
      'The masking rules were tuned by an editor with 10 years of experience, with the aim of saving you about 80% of that time. And your videos stay on your phone the whole way: no uploads, no sign-up, no ads in the app.',
    ],
    socialTitle: 'Follow FansMask',
    socialLead: 'New features, tips and updates are posted here.',
    title: 'FansMask — Blur Faces in Videos on iPhone, Auto-Tracking Mosaic',
    desc: 'FansMask is a face-blur app for iPhone and iPad: one tap finds the faces in your video, the mosaic follows them, and every frame is checked for gaps before export. Everything runs on your device — videos are never uploaded. Free for videos up to 1 minute.',
    h1: 'FansMask: one tap<br>blurs every face in your video.',
    lead: 'A face-blur app for video creators. Faces are found automatically, the mosaic follows them, and every frame is checked before export. Your video stays on your iPhone — nothing is uploaded.',
    factsTitle: 'At a glance',
    facts: [
      ['What it is', 'A video app for iPhone and iPad that covers faces with a mosaic or blur that follows them. You can also add masks by hand, blur faces in photos and edit the video.'],
      ['Privacy', 'Detection, tracking, masking, editing and export all happen on your device; videos and photos are never uploaded. No account or sign-in, no ads in the app, and the advertising identifier (IDFA) is not collected.'],
      ['Price', 'Free to download. The free version works on videos up to 1 minute and blurs photos without limit. The full version has no length limit, as a monthly or yearly subscription or a one-time lifetime purchase; prices are shown in the App Store for your country.'],
      ['Devices', 'iPhone and iPad, iOS 18 or later.'],
      ['Languages', 'English, 繁體中文, 日本語, 한국어, ไทย'],
      ['Made by', 'Deng Gao Yi Hu Limited, Taipei. The masking rules were tuned by a video editor of ten years.'],
    ],
    store: 'Download on the App Store',
    featTitle: 'Features',
    feats: [
      ['One tap masks every face', 'Tap Auto Mask: faces are found and covered, and the mosaic follows them — side views and small faces far away too. You can also mask while you film with the app\'s camera, and photos work as well.'],
      ['Several cameras, lined up by sound', 'Clips filmed on different phones are matched to the same moment by their sound.'],
      ['Add, track and fine-tune', 'Draw your own mask and tap Track to make it follow; zoom in and use the joystick for small spots. A square mask for licence plates is included.'],
      ['A full video editor', 'Split, delete, change speed and volume, fade, crop and rotate, add text, and overlay videos or pictures.'],
      ['Checked before export', 'Frames the mask missed are found and fixed in one tap, and faces left showing are flagged. Export MP4 or MOV; the frame count is verified.'],
      ['Your video never leaves your phone', 'Everything runs on the device; masking and editing need no connection. No sign-in, no ads.'],
    ],
    howTitle: 'How to blur faces in a video',
    howDesc: 'Cover the faces in a video with an auto-tracking mosaic on iPhone, using FansMask.',
    steps: [
      ['Import', 'Open FansMask and pick a video from Photos or Files. Videos of the same moment from several phones can be picked together.'],
      ['Edit first', 'Cut what you do not need, set speeds, add texts or layers. Masks made on the final picture fit it best.'],
      ['Tap Auto Mask', 'The faces in every frame are found and covered, and the mosaic follows them.'],
      ['Check and fill gaps', 'Tap a mask to move or resize it. For anything missed, go to Mask → Add, draw a mask and tap Track so it follows.'],
      ['Export', 'Choose MP4 or MOV, resolution and frame rate. Missed frames and visible faces are checked first, then the video is saved to Photos.'],
    ],
    howMore: null,
    faqTitle: 'FAQ',
    faq: [
      ['Does FansMask upload my videos?', 'No. Detection, tracking, masking, editing and export all happen on your iPhone or iPad; videos and photos are never uploaded, and masking needs no connection. The app only gives Meta the events of the app being opened and of App Store purchases and subscriptions, to measure our ads — no video content and no advertising identifier. See the privacy policy.'],
      ['How long can I use it for free?', 'The free version does not expire: it works on videos up to 1 minute and blurs photos without limit. For a longer video you can pick 1 minute of it. Upgrade only if you need longer videos.'],
      ['How long can videos be?', 'Up to 1 minute in the free version. The full version sets no length limit; what you can process depends on your device\'s free storage. Longer videos take longer to mask, and the app shows the progress.'],
      ['How do I add a mosaic by hand?', 'In the editor, tap Mask → Add and drag on the picture to draw it. To make it follow a person or object, select it and tap Track. Look sets blur or mosaic, round or square, strength and size.'],
      ['Can automatic masking miss a face?', 'It can — for example when a face is covered or very blurry. That is why FansMask checks for missed frames before export and lets you fix them in one tap, and flags faces still showing. Watch the video once yourself before you publish.'],
      ['Can it blur faces in photos?', 'Yes. Pick a photo; faces are found and masked, and the photo is saved back to Photos. Unlimited in the free version.'],
      ['Is there a Mac version?', 'FansMask for Mac is coming to the Mac App Store. It is a separate app bought on its own (iPhone purchases do not carry over), mainly as a one-time purchase; its price will be announced at launch.'],
      ['Do I need an account?', 'No. There is no account and no sign-in.'],
    ],
    privacy: 'Privacy policy',
    support: 'Support: support@tewkr.com',
    backHome: 'Deng Gao Yi Hu home',
    langName: 'English',
  },

  ja: {
    shotAlt: ['タップひとつで顔にモザイク', '複数カメラを音で同期', '動画はアップロードしない', '細かい所も正確に', '好きな形式で書き出し', '5つの言語'],
    reelHint: 'スワイプでほかの画面も見られます。タップで拡大。',
    useTitle: 'こんな方に',
    useLead: '動画に、公開したくない顔が映っているなら。',
    uses: [
      ['Vlog・街なかでの撮影', '街や店、電車の中で撮ると、知らない人が映り込みます。投稿の前に関係のない顔を隠せます。'],
      ['ジム・スケートパーク・パーティー', 'トレーニングや練習、友だちとのお出かけを撮ると、背景にほかの人が。タップひとつで全員にモザイク、見せたい人のモザイクはゴミ箱へドラッグするだけ。'],
      ['クラスメイト・子ども・学校行事', '卒業式や部活の発表、運動会は、クラスメイトや子どもでいっぱい。共有する前に、映ることに同意していない人を隠せます。'],
      ['インタビュー・記録・解説動画', '取材相手を匿名にしたり、お客さんや生徒を隠したり。追いかけるモザイクでかけて、書き出し前に1コマずつチェックします。'],
      ['仕事の納品', 'クライアント向けの動画を匿名化する時も、素材を他人のサーバーに上げずに、自分のスマホの中で処理できます。'],
    ],
    storyTitle: 'FansMaskをつくった理由',
    story: [
      '動画を編集する人なら、モザイクがいちばん時間のかかる作業だと知っています。1コマずつ位置を合わせ、顔が動くたびにやり直し。FansMaskはそれをスマホに任せます。顔を見つけ、モザイクが追いかけ、あなたは確認して補うだけ。',
      'モザイクのルールは映像編集歴10年の編集者が調整し、その時間の約8割を減らすことを目指しています。動画はずっとあなたのスマホの中。アップロードなし、登録なし、アプリ内広告なし。',
    ],
    socialTitle: 'FansMaskをフォロー',
    socialLead: '新機能、使い方のコツ、アップデート情報を発信しています。',
    title: 'FansMask｜iPhoneで動画の顔に自動モザイク・顔を追いかけるぼかしアプリ',
    desc: 'FansMaskはiPhone・iPad用の動画モザイクアプリ。タップひとつで動画の顔を見つけ、モザイクが顔を追いかけ、書き出し前に抜けたフレームをチェックします。処理はすべて端末の中、動画はアップロードされません。1分以内の動画は無料。',
    h1: 'FansMask：動画の顔に、<br>タップひとつで自動モザイク。',
    lead: '動画クリエイターのためのモザイクアプリ。顔を自動で見つけ、モザイクが追いかけ、書き出し前に1コマずつチェック。動画はずっとあなたのiPhoneの中、アップロードしません。',
    factsTitle: 'ポイント',
    facts: [
      ['どんなアプリ', 'iPhone・iPad用の動画アプリ。動画の顔に、顔を追いかけるモザイクやぼかしを自動でかけます。手動でモザイクを追加したり、写真の顔を隠したり、動画を編集したりもできます。'],
      ['プライバシー', '検出・追跡・モザイク・編集・書き出しはすべて端末の中で行い、動画や写真はアップロードしません。アカウント登録・ログイン不要、アプリ内広告なし、広告識別子（IDFA）は収集しません。'],
      ['価格', 'ダウンロード無料。無料版は1分以内の動画に対応、写真のモザイクは回数無制限。完全版は動画の長さ無制限で、月額・年額のサブスクリプションと買い切りがあります。価格はお住まいの国のApp Storeに表示されます。'],
      ['対応端末', 'iPhone・iPad（iOS 18以降）'],
      ['言語', '日本語、English、繁體中文、한국어、ไทย'],
      ['開発', '登高一呼有限公司（台北）。モザイクのルールは映像編集歴10年の編集者が調整しました。'],
    ],
    store: 'App Storeでダウンロード',
    featTitle: '機能',
    feats: [
      ['タップひとつで顔にモザイク', '「自動モザイク」をタップすると顔を見つけてモザイクをかけ、モザイクが顔を追いかけます。横顔や遠くの小さな顔も探します。アプリのカメラで撮影しながらモザイクをかけることも、写真に使うこともできます。'],
      ['複数カメラを音で自動同期', '音を比べて、別々のスマホで撮った映像を同じ瞬間にそろえます。'],
      ['手動追加・追跡・微調整', '自分でモザイクを描き、「追跡」で対象を追いかけさせます。拡大して微調整スティックで細かい所も正確に。ナンバープレート用の四角いモザイクもあります。'],
      ['本格的な編集ツール', '分割、削除、速度、音量、フェード、切り抜きと回転、テキスト、動画や画像の重ね合わせ。'],
      ['書き出し前にチェック', 'モザイクが抜けたフレームを見つけてワンタップで補い、映ったままの顔を知らせます。MP4またはMOVで書き出し、フレーム数も自動で確認します。'],
      ['動画はiPhoneから出ていかない', '処理はすべて端末の中、モザイクと編集にネット接続は不要。登録不要、広告なし。'],
    ],
    howTitle: '動画の顔にモザイクをかける手順',
    howDesc: 'FansMaskを使って、iPhoneで動画の顔に追いかけるモザイクをかける方法。',
    steps: [
      ['読み込む', 'FansMaskを開き、写真またはファイルから動画を選びます。同じ瞬間を複数のスマホで撮った動画はまとめて選べます。'],
      ['先に編集する', '不要な部分を削除し、速度やテキスト、レイヤーを整えます。画面が決まってからモザイクをかけると、最終の映像にぴったり合います。'],
      ['「自動モザイク」をタップ', '各フレームの顔を見つけてモザイクをかけ、モザイクが顔を追いかけます。'],
      ['確認して補う', 'モザイクをタップして移動・拡大縮小。抜けた所は「モザイク」→「追加」で描き、「追跡」で対象を追いかけさせます。'],
      ['書き出す', 'MP4かMOV、解像度、フレームレートを選びます。書き出し前に抜けたフレームと映った顔をチェックし、写真に保存します。'],
    ],
    howMore: null,
    faqTitle: 'よくある質問',
    faq: [
      ['動画はアップロードされますか？', 'いいえ。検出・追跡・モザイク・編集・書き出しはすべてiPhoneやiPadの中で行い、動画や写真はアップロードしません。モザイクにネット接続も不要です。アプリが広告効果の測定のためMetaに渡すのは「アプリを開いた」ことと App Store での購入・サブスクリプションの情報だけで、動画の内容や広告識別子は含みません。詳しくはプライバシーポリシーをご覧ください。'],
      ['無料でどれくらい使えますか？', '無料版に期限はありません。1分以内の動画に対応し、写真のモザイクは回数無制限です。1分を超える動画は、その中の1分を選んで処理できます。'],
      ['どれくらいの長さの動画に対応していますか？', '無料版は1分以内。完全版には長さの上限を設けていません。処理できる長さは端末の空き容量によります。長い動画ほど自動モザイクに時間がかかり、アプリに進み具合が表示されます。'],
      ['手動でモザイクを追加するには？', '編集画面で「モザイク」→「追加」をタップし、画面をドラッグして描きます。人や物を追いかけさせるには、選んで「追跡」をタップ。「外観」でぼかし／モザイク、丸／四角、強さと大きさを変えられます。'],
      ['自動モザイクが抜けることはありますか？', 'あります。顔が隠れていたり、ぶれていたりする時などです。そのため書き出し前に抜けたフレームをチェックしてワンタップで補え、映ったままの顔も知らせます。公開前に一度ご自身でも確認してください。'],
      ['写真にも使えますか？', 'はい。写真を選ぶと顔を見つけてモザイクをかけ、写真に保存します。無料版でも回数無制限です。'],
      ['Mac版はありますか？', 'FansMask for Macを近日Mac App Storeで公開予定です。別のアプリとして購入が必要で（iPhoneでの購入はMacでは使えません）、買い切りが中心です。価格は公開時にお知らせします。'],
      ['アカウント登録は必要ですか？', '不要です。アカウントもログインもありません。'],
    ],
    privacy: 'プライバシーポリシー',
    support: 'サポート：support@tewkr.com',
    backHome: '登高一呼 ホーム',
    langName: '日本語',
  },
};

/* 繁中教學頁（搜尋「iPhone 影片臉部打碼」「自動追蹤馬賽克」） */
const HOWTO = {
  title: 'iPhone 影片臉部打碼教學：自動追蹤馬賽克怎麼做｜FansMask',
  desc: '一步一步教你在 iPhone 上替影片裡的臉打馬賽克：自動找臉、馬賽克跟著臉移動、漏掉的手動補上並追蹤，輸出前逐格檢查。全程在手機上處理，影片不上傳。',
  h1: 'iPhone 影片臉部打碼教學：<br>讓馬賽克自動跟著臉走',
  lead: '拍到路人、朋友不想露臉，或是要交給客戶的片子需要去識別化？這篇用 FansMask 示範在 iPhone 上替影片的臉打碼，從匯入到輸出大約五個步驟。整個過程都在手機上完成，影片不會上傳。',
  sections: [
    ['開始之前', '<p>需要一支 iOS 18 以上的 iPhone 或 iPad，並從 App Store 下載 <a href="/fansmask/">FansMask</a>（免費）。免費版可以處理 1 分鐘以內的影片，影片比較長時，可以先選其中 1 分鐘試用。</p>'],
    ['步驟 1：匯入影片', '<p>打開 FansMask，從相簿或「檔案」選擇影片。如果同一個場景用好幾支手機拍，可以一起選，之後用「聲音對齊」讓它們對到同一刻。</p>'],
    ['步驟 2：先把畫面剪好', '<p>自動上碼建議放在最後一步。先刪掉不要的片段、調好速度、裁切旋轉、加好文字和圖層，畫面確定之後再上碼，馬賽克才會對準最後的畫面。之後再改畫面的話，改到的那段可能要重新上碼。</p>'],
    ['步驟 3：按「自動上碼」', '<p>按下工具列的「自動上碼」，FansMask 會找出每一格畫面裡的臉並打上馬賽克，而且馬賽克會跟著臉移動，這就是「自動追蹤馬賽克」。側臉和遠處的小臉也會找。影片越長，需要的時間越久，畫面上會顯示進度。</p>'],
    ['步驟 4：檢查，漏掉的用「追蹤」補上', '<p>自動偵測不一定百分之百，例如臉被擋住或晃得很模糊時。播放檢查一次：</p><ul><li>點一下馬賽克就能拖曳、縮放；拖到垃圾桶就刪除。</li><li>漏掉的地方，點「馬賽克」→「新增」，用手指在畫面上拖曳畫出一個馬賽克。</li><li>選取它再按「追蹤」，馬賽克就會跟著那個人或物體移動。</li><li>小地方對不準時，放大畫面，用微調搖桿一點一點對。</li><li>車牌可以用「車牌」：方形、跟著框裡的畫面，兩指可以轉角度。</li></ul><p>在「外觀」可以換成模糊或馬賽克、圓形或方形，並調整強度和大小。</p>'],
    ['步驟 5：輸出前檢查，再存進相簿', '<p>按輸出後，選擇 MP4 或 MOV、解析度、幀率與畫質，也可以維持和原始影片相同。輸出前 FansMask 會檢查馬賽克有沒有漏掉一兩格，讓你一鍵補上，也會提醒還露出來的臉；輸出後再自動核對格數，確認沒有跳格。</p>'],
    ['照片也可以', '<p>只有照片要打碼的話，選照片，FansMask 會自動找臉、打碼，再存回相簿。免費版的照片打碼不限次數。</p>'],
    ['為什麼不用線上打碼工具？', '<p>線上工具通常要把影片上傳到別人的伺服器。FansMask 的偵測、追蹤、打碼與輸出都在你的手機上完成，影片不會上傳，也不需要註冊登入，適合處理還沒公開的素材或有客戶隱私的片子。</p>'],
  ],
  cta: '下載 FansMask（免費）',
};

/* ---------------- HTML ---------------- */
function shell({ lang, path, title, desc, alternates, body, ld }) {
  const url = SITE + path;
  const alts = alternates ? Object.entries(alternates).map(([k, p]) => `<link rel="alternate" hreflang="${k}" href="${SITE}${p}">`).concat(`<link rel="alternate" hreflang="x-default" href="${SITE}${alternates['zh-Hant']}">`) : [];
  return `<!-- 此檔由 tools/build.mjs（tools/fansmask.mjs）產生 -->
<!DOCTYPE html>
<html lang="${HTML_LANG[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alts.join('\n')}
<meta property="og:type" content="website">
<meta property="og:site_name" content="FansMask">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${OG_LOCALE[lang]}">
<meta property="og:image" content="${SITE}/assets/og-fansmask.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/assets/og-fansmask.jpg">
<meta name="apple-itunes-app" content="app-id=6845822093">
<meta name="theme-color" content="#111111">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&family=Noto+Sans+TC:wght@400;500;700${FONTS[lang]}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<script type="application/ld+json">
${JSON.stringify(ld)}
</script>
</head>
<body class="fm-page">
${body}
</body>
</html>
`;
}

const storeBtn = label => `<a class="store store-lg" href="${STORE}" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="currentColor"/><path d="M12 6 7.5 16.5M12 6l4.5 10.5M6 13.5h12" stroke="var(--store-fg)" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg><span>${esc(label)}</span></a>`;

function topbar(lang, t, langLinks) {
  const links = langLinks ? Object.entries(langLinks).map(([k, p]) => k === lang ? `<b>${esc(T[k].langName)}</b>` : `<a href="${p}" hreflang="${k}" lang="${k}">${esc(T[k].langName)}</a>`).join(' · ') : '';
  return `<header class="fm-top"><div class="wrap fm-top-in"><a class="fm-brand" href="${HOME[lang]}"><img src="/assets/logo-icon.webp" alt="" width="28" height="28">${esc(t.backHome)}</a><nav class="fm-langs" aria-label="Language">${links}</nav></div></header>`;
}

function footer(lang, t) {
  const pp = lang === 'zh-Hant' ? 'https://edzylgu.github.io/fansmask/privacy.html' : 'https://edzylgu.github.io/fansmask/privacy.html#en';
  return `<footer class="fm-foot"><div class="wrap">${socialLinks('fm-social-mini')}<p><a href="${pp}">${esc(t.privacy)}</a> · ${esc(t.support)} · © 2026 <a href="${HOME[lang]}">登高一呼有限公司</a></p></div></footer>`;
}

const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: '登高一呼有限公司', alternateName: 'DENG GAO YI HU LIMITED', url: `${SITE}/` };

function productLd(lang, t) {
  const path = FM_PATHS[lang];
  const offers = [
    { '@type': 'Offer', name: lang === 'en' ? 'Free version' : lang === 'ja' ? '無料版' : '免費版', price: '0', priceCurrency: 'TWD' },
    { '@type': 'Offer', name: 'FansMask Pro monthly', price: '150', priceCurrency: 'TWD', eligibleRegion: 'TW' },
    { '@type': 'Offer', name: 'FansMask Pro yearly', price: '890', priceCurrency: 'TWD', eligibleRegion: 'TW' },
    { '@type': 'Offer', name: 'FansMask Pro lifetime', price: '2490', priceCurrency: 'TWD', eligibleRegion: 'TW' },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MobileApplication', '@id': `${SITE}/fansmask/#app`, name: 'FansMask',
        description: t.desc, operatingSystem: 'iOS 18.0 or later (iPhone, iPad)',
        applicationCategory: 'MultimediaApplication', applicationSubCategory: 'Video editing',
        url: `${SITE}${path}`, installUrl: STORE, downloadUrl: STORE,
        image: `${SITE}/assets/apps/fansmask-icon.webp`,
        screenshot: [0, 1, 2, 3, 4, 5].map(i => `${SITE}/assets/apps/fansmask-${i}.webp`),
        inLanguage: ['zh-Hant', 'en', 'ja', 'ko', 'th'],
        featureList: t.feats.map(f => f[0]),
        sameAs: SOCIAL.map(x => x[1]),
        offers, publisher: ORG, author: ORG,
      },
      {
        '@type': 'HowTo', name: t.howTitle, description: t.howDesc, inLanguage: lang,
        tool: { '@type': 'HowToTool', name: 'FansMask' },
        step: t.steps.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
      },
      {
        '@type': 'FAQPage', inLanguage: lang,
        mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
      {
        '@type': 'WebPage', '@id': `${SITE}${path}#webpage`, url: `${SITE}${path}`, name: t.title, description: t.desc,
        inLanguage: lang, about: { '@id': `${SITE}/fansmask/#app` }, publisher: ORG,
      },
    ],
  };
}

function productPage(lang) {
  const t = T[lang];
  const shots = t.shotAlt.map((a, i) => `<img src="/assets/apps/fansmask-${i}.webp" alt="FansMask：${esc(a)}" loading="lazy" width="600" height="1304">`).join('');
  const body = `${topbar(lang, t, FM_PATHS)}
<main id="main">
<section class="sec fm-hero">
 <div class="wrap">
  <div class="prod-badge"><img src="/assets/apps/fansmask-icon.webp" alt="" width="44" height="44"><span><b>FansMask</b></span></div>
  <h1 class="h2 fm-h1">${t.h1}</h1>
  <p class="sec-lead">${esc(t.lead)}</p>
  <div class="fm-cta">${storeBtn(t.store)}</div>
  <h2 class="fm-h3">${esc(t.factsTitle)}</h2>
  <dl class="fm-facts">${t.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 </div>
</section>
<section class="sec prod prod-fans dark" style="--accent:var(--fans)">
 <div class="wrap">
  <h2 class="h2">${esc(t.featTitle)}</h2>
  <div class="fans-grid">${t.feats.map(([h, p], i) => `<div class="fcard"><span class="fcard-n">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
 </div>
 <div class="reel fm-reel" aria-label="FansMask screenshots"><div class="reel-track">${shots}</div></div>
 <div class="wrap"><p class="reel-hint">${esc(t.reelHint)}</p></div>
</section>
<section class="sec" id="uses">
 <div class="wrap">
  <h2 class="h2">${esc(t.useTitle)}</h2>
  <p class="sec-lead">${esc(t.useLead)}</p>
  <div class="fm-uses">${t.uses.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
 </div>
</section>
<section class="sec">
 <div class="wrap">
  <h2 class="h2">${esc(t.howTitle)}</h2>
  <ol class="fm-steps">${t.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
  ${t.howMore ? `<p class="fm-more"><a href="${HOWTO_PATH}">${esc(t.howMore)} →</a></p>` : ''}
 </div>
</section>
<section class="sec fm-story">
 <div class="wrap">
  <h2 class="h2">${esc(t.storyTitle)}</h2>
  ${t.story.map(p => `<p>${esc(p)}</p>`).join('')}
 </div>
</section>
<section class="sec" id="faq">
 <div class="wrap">
  <h2 class="h2">${esc(t.faqTitle)}</h2>
  <div class="fm-faq">${t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  <div class="fm-cta">${storeBtn(t.store)}</div>
 </div>
</section>
<section class="sec fm-follow" id="follow">
 <div class="wrap">
  <h2 class="h2">${esc(t.socialTitle)}</h2>
  <p class="sec-lead">${esc(t.socialLead)}</p>
  ${socialLinks('fm-social')}
 </div>
</section>
</main>
${footer(lang, t)}
<script src="/assets/gallery.js" defer></script>`;
  return shell({ lang, path: FM_PATHS[lang], title: t.title, desc: t.desc, alternates: FM_PATHS, body, ld: productLd(lang, t) });
}

function howtoPage() {
  const t = T['zh-Hant'], h = HOWTO;
  const steps = h.sections.filter(([s]) => s.startsWith('步驟'));
  const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'HowTo', name: strip(h.h1), description: h.desc, inLanguage: 'zh-Hant',
        supply: [], tool: [{ '@type': 'HowToTool', name: 'iPhone 或 iPad（iOS 18 以上）' }, { '@type': 'HowToTool', name: 'FansMask' }],
        step: steps.map(([name, html], i) => ({ '@type': 'HowToStep', position: i + 1, name: name.replace(/^步驟 \d+：/, ''), text: strip(html), url: `${SITE}${HOWTO_PATH}#s${i + 1}` })),
      },
      {
        '@type': 'Article', headline: strip(h.h1), description: h.desc, inLanguage: 'zh-Hant',
        mainEntityOfPage: `${SITE}${HOWTO_PATH}`, image: `${SITE}/assets/og-fansmask.jpg`,
        author: ORG, publisher: ORG, about: { '@id': `${SITE}/fansmask/#app` },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: '登高一呼', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'FansMask', item: `${SITE}/fansmask/` },
          { '@type': 'ListItem', position: 3, name: 'iPhone 影片臉部打碼教學', item: `${SITE}${HOWTO_PATH}` },
        ],
      },
    ],
  };
  let n = 0;
  const body = `${topbar('zh-Hant', t, null)}
<main id="main">
<article class="sec fm-hero fm-article">
 <div class="wrap">
  <p class="fm-crumb"><a href="/">登高一呼</a> › <a href="/fansmask/">FansMask</a> › 教學</p>
  <h1 class="h2 fm-h1">${h.h1}</h1>
  <p class="sec-lead">${esc(h.lead)}</p>
  ${h.sections.map(([s, html]) => `<section${s.startsWith('步驟') ? ` id="s${++n}"` : ''}><h2 class="fm-h3">${esc(s)}</h2>${html}</section>`).join('\n  ')}
  <div class="fm-cta">${storeBtn(h.cta)}</div>
  <p class="fm-more"><a href="/fansmask/">FansMask 功能、價格與常見問題 →</a></p>
 </div>
</article>
</main>
${footer('zh-Hant', t)}`;
  return shell({ lang: 'zh-Hant', path: HOWTO_PATH, title: h.title, desc: h.desc, alternates: null, body, ld });
}

/* 產生全部頁面，回傳 sitemap 用的項目 */
export function buildFansMask(ROOT) {
  const write = (p, html) => { const out = join(ROOT, p, 'index.html'); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html); console.log('built', p + 'index.html'); };
  for (const lang of Object.keys(FM_PATHS)) write(FM_PATHS[lang], productPage(lang));
  write(HOWTO_PATH, howtoPage());
  return [
    ...Object.values(FM_PATHS).map(p => ({ loc: SITE + p, alternates: FM_PATHS })),
    { loc: SITE + HOWTO_PATH, alternates: null },
  ];
}
