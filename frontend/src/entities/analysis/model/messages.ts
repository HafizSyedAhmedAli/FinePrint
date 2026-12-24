import type { Category, Language, Severity } from './types';
import type { ScoreLabel } from './score-label';

type Messages = {
  riskScore: string;
  resultBadge: string;
  resultTitle: string;
  resultIntro: string;
  keyFindings: string;
  clausesHeading: string;
  clause: string;
  detailsHeading: string;
  fileName: string;
  pages: string;
  size: string;
  analyzedOn: string;
  pastedText: string;
  source: string;
  savedOn: string;
  checkedWith: string;
  guideHeading: string;
  guideNote: string;
  verdict: Record<ScoreLabel, string>;
  scale: string;
  scoreLabel: Record<ScoreLabel, string>;
  category: Record<Category, string>;
  severity: Record<Severity, string>;
  severityHeading: string;
  notFound: string;
  nothingFound: string;
  why: string;
  protections: string;
  repeat: string;
  documentText: string;
  standIn: string;
  unreviewed: string;
  disclaimer: string;
  checklistHeading: string;
  checklistEmpty: string;
  checklist: Record<Category, string>;
  /** Keyed by the reason and safeguard codes the severity rules return. */
  codes: Record<string, string>;
};

const en: Messages = {
  riskScore: 'Risk score',
  resultBadge: 'Analysis Result',
  resultTitle: 'Your Document Analysis',
  resultIntro: 'Here is what we found in your contract.',
  keyFindings: 'Key Findings',
  clausesHeading: 'Highlighted Clauses',
  clause: 'Clause',
  detailsHeading: 'Document Details',
  fileName: 'File name',
  pages: 'Pages',
  size: 'Size',
  analyzedOn: 'Analyzed on',
  pastedText: 'Pasted text',
  source: 'Source',
  savedOn: 'Saved on',
  checkedWith: 'Checked with',
  guideHeading: 'Risk Score Guide',
  guideNote: 'A higher score means more risk.',
  verdict: {
    'Low risk': 'These checks found little to worry about.',
    'Medium risk': 'Some clauses deserve a closer look.',
    'High risk': 'Some clauses could cost you. Read them carefully.',
  },
  scale: '1 = lowest risk, 10 = highest risk',
  scoreLabel: { 'Low risk': 'Low risk', 'Medium risk': 'Medium risk', 'High risk': 'High risk' },
  category: {
    AUTO_RENEWAL: 'Auto-renewal',
    CANCELLATION: 'Cancellation',
    PRICE_CHANGES: 'Price changes',
    DATA_SHARING: 'Data sharing',
    ARBITRATION: 'Arbitration',
    LIABILITY: 'Liability',
  },
  severity: { LOW: 'low', MEDIUM: 'medium', HIGH: 'high' },
  severityHeading: 'Severity',
  notFound: 'Not found by these checks.',
  nothingFound: 'No risky clauses were found by these checks.',
  why: 'Why',
  protections: 'Protections found',
  repeat: 'Repeat: not counted in the score.',
  documentText: 'Your document',
  standIn: 'Categories come from a keyword stand-in, not a trained model.',
  unreviewed: 'These explanations have not yet been reviewed by a person.',
  disclaimer: 'FinePrint is a consumer-awareness tool and does not give legal advice.',
  checklistHeading: 'Checklist',
  checklistEmpty: 'Nothing to check from these results.',
  checklist: {
    AUTO_RENEWAL: 'Put the renewal date in your calendar and decide before it.',
    CANCELLATION: 'Find out how and when you can cancel, and keep proof that you did.',
    PRICE_CHANGES: 'Check how you will be told about price changes and whether you can leave.',
    DATA_SHARING: 'Look for a privacy setting or opt-out for sharing your data.',
    ARBITRATION: 'Check whether you can opt out of arbitration, and by when.',
    LIABILITY: 'Keep your own copies of important data; the company may not cover your losses.',
  },
  codes: {
    NO_AUTO_RENEWAL: 'Says it does not renew automatically',
    AUTO_RENEWS: 'Renews automatically',
    NO_CANCELLATION_TERMS: 'No cancellation terms found',
    RENEWAL_REMINDER: 'Reminder before renewal',
    LONG_NOTICE_PERIOD: 'Notice period of 30 days or more',
    CANCELLATION_FEE: 'Fee or no refund',
    RESTRICTED_CANCELLATION_CHANNEL: 'Limited ways to cancel',
    FREE_CANCELLATION: 'Free cancellation',
    UNILATERAL_PRICE_CHANGE: 'Company can change the price on its own',
    PRICE_MAY_CHANGE: 'Price may change',
    ADVANCE_NOTICE: 'Advance notice',
    RIGHT_TO_CANCEL: 'You may cancel',
    SELLS_DATA: 'Sells or rents data',
    SHARES_WITH_THIRD_PARTIES: 'Shares with third parties',
    SHARES_WITH_AFFILIATES: 'Shares with partners or affiliates',
    NO_SHARING_STATED: 'Says data is not shared',
    DATA_MENTIONED: 'Data is mentioned',
    CONSENT_REQUIRED: 'Your consent is required',
    OPT_OUT_AVAILABLE: 'You can opt out',
    BINDING_ARBITRATION: 'Binding arbitration',
    WAIVES_CLASS_OR_JURY: 'Gives up class action or jury trial',
    ARBITRATION_MENTIONED: 'Arbitration is mentioned',
    OPT_OUT_OR_SMALL_CLAIMS: 'Opt-out or small claims court allowed',
    INDEMNITY: 'You cover the company’s costs',
    WAIVES_NEGLIGENCE: 'Covers the company’s negligence',
    EXCLUDES_LIABILITY: 'Excludes liability',
    LIABILITY_CAP: 'Liability is capped',
    AS_IS: 'Provided as is, without warranty',
    LIABILITY_MENTIONED: 'Liability is mentioned',
    CARVE_OUT: 'Some exceptions protect you',
    MUTUAL: 'Applies to both sides',
  },
};

const ur: Messages = {
  riskScore: 'خطرے کا اسکور',
  resultBadge: 'تجزیے کا نتیجہ',
  resultTitle: 'آپ کی دستاویز کا تجزیہ',
  resultIntro: 'آپ کے معاہدے میں ہمیں یہ ملا۔',
  keyFindings: 'اہم نکات',
  clausesHeading: 'نمایاں شقیں',
  clause: 'شق',
  detailsHeading: 'دستاویز کی تفصیل',
  fileName: 'فائل کا نام',
  pages: 'صفحات',
  size: 'سائز',
  analyzedOn: 'تجزیے کا وقت',
  pastedText: 'چسپاں کیا گیا متن',
  source: 'ماخذ',
  savedOn: 'محفوظ کیا گیا',
  checkedWith: 'جانچ کا طریقہ',
  guideHeading: 'اسکور گائیڈ',
  guideNote: 'زیادہ اسکور کا مطلب زیادہ خطرہ ہے۔',
  verdict: {
    'Low risk': 'ان جانچوں میں فکر کی بات کم ملی۔',
    'Medium risk': 'کچھ شقوں کو غور سے دیکھنا چاہیے۔',
    'High risk': 'کچھ شقیں آپ کو نقصان پہنچا سکتی ہیں۔ انہیں غور سے پڑھیں۔',
  },
  scale: '1 = سب سے کم خطرہ، 10 = سب سے زیادہ خطرہ',
  scoreLabel: { 'Low risk': 'کم خطرہ', 'Medium risk': 'درمیانہ خطرہ', 'High risk': 'زیادہ خطرہ' },
  category: {
    AUTO_RENEWAL: 'خودکار تجدید',
    CANCELLATION: 'منسوخی',
    PRICE_CHANGES: 'قیمت میں تبدیلی',
    DATA_SHARING: 'ڈیٹا شیئرنگ',
    ARBITRATION: 'ثالثی',
    LIABILITY: 'ذمہ داری',
  },
  severity: { LOW: 'کم', MEDIUM: 'درمیانی', HIGH: 'زیادہ' },
  severityHeading: 'شدت',
  notFound: 'ان جانچوں میں نہیں ملا۔',
  nothingFound: 'ان جانچوں میں کوئی خطرناک شق نہیں ملی۔',
  why: 'وجہ',
  protections: 'موجود تحفظات',
  repeat: 'دہرائی گئی: اسکور میں شامل نہیں۔',
  documentText: 'آپ کی دستاویز',
  standIn: 'اقسام مخصوص الفاظ تلاش کر کے طے کی گئی ہیں، کسی تربیت یافتہ ماڈل سے نہیں۔',
  unreviewed: 'ان وضاحتوں کی ابھی کسی انسان نے نظرِ ثانی نہیں کی۔',
  disclaimer: 'FinePrint صارفین کی آگاہی کا ایک ٹول ہے اور قانونی مشورہ نہیں دیتا۔',
  checklistHeading: 'چیک لسٹ',
  checklistEmpty: 'ان نتائج کی بنیاد پر کچھ جانچنے کی ضرورت نہیں۔',
  checklist: {
    AUTO_RENEWAL: 'تجدید کی تاریخ اپنے کیلنڈر میں لکھ لیں اور اس سے پہلے فیصلہ کر لیں۔',
    CANCELLATION: 'معلوم کریں کہ منسوخی کیسے اور کب ہو سکتی ہے، اور منسوخی کا ثبوت محفوظ رکھیں۔',
    PRICE_CHANGES: 'دیکھیں کہ قیمت بدلنے کی اطلاع آپ کو کیسے ملے گی اور کیا آپ سروس چھوڑ سکتے ہیں۔',
    DATA_SHARING:
      'اپنا ڈیٹا شیئر ہونے سے روکنے کی کوئی پرائیویسی سیٹنگ یا انکار کا طریقہ تلاش کریں۔',
    ARBITRATION: 'دیکھیں کہ کیا آپ ثالثی سے انکار کر سکتے ہیں، اور کس تاریخ تک۔',
    LIABILITY: 'اہم ڈیٹا کی اپنی نقل رکھیں؛ ہو سکتا ہے کمپنی آپ کے نقصان کی ذمہ داری نہ لے۔',
  },
  codes: {
    NO_AUTO_RENEWAL: 'لکھا ہے کہ خودکار تجدید نہیں ہوتی',
    AUTO_RENEWS: 'خودکار تجدید ہوتی ہے',
    NO_CANCELLATION_TERMS: 'منسوخی کی شرائط نہیں ملیں',
    RENEWAL_REMINDER: 'تجدید سے پہلے یاد دہانی',
    LONG_NOTICE_PERIOD: '30 دن یا زیادہ کی پیشگی اطلاع',
    CANCELLATION_FEE: 'فیس، یا رقم واپس نہیں ہوگی',
    RESTRICTED_CANCELLATION_CHANNEL: 'منسوخی کے محدود طریقے',
    FREE_CANCELLATION: 'مفت منسوخی',
    UNILATERAL_PRICE_CHANGE: 'کمپنی خود قیمت بدل سکتی ہے',
    PRICE_MAY_CHANGE: 'قیمت بدل سکتی ہے',
    ADVANCE_NOTICE: 'پیشگی اطلاع',
    RIGHT_TO_CANCEL: 'آپ منسوخ کر سکتے ہیں',
    SELLS_DATA: 'ڈیٹا فروخت یا کرائے پر دیا جاتا ہے',
    SHARES_WITH_THIRD_PARTIES: 'تیسرے فریق کے ساتھ شیئرنگ',
    SHARES_WITH_AFFILIATES: 'شراکت داروں کے ساتھ شیئرنگ',
    NO_SHARING_STATED: 'لکھا ہے کہ ڈیٹا شیئر نہیں ہوتا',
    DATA_MENTIONED: 'ڈیٹا کا ذکر ہے',
    CONSENT_REQUIRED: 'آپ کی اجازت ضروری ہے',
    OPT_OUT_AVAILABLE: 'آپ انکار کر سکتے ہیں',
    BINDING_ARBITRATION: 'لازمی ثالثی',
    WAIVES_CLASS_OR_JURY: 'اجتماعی مقدمے یا جیوری کے حق سے دستبرداری',
    ARBITRATION_MENTIONED: 'ثالثی کا ذکر ہے',
    OPT_OUT_OR_SMALL_CLAIMS: 'انکار یا چھوٹے دعووں کی عدالت کی اجازت',
    INDEMNITY: 'کمپنی کے اخراجات آپ کے ذمے',
    WAIVES_NEGLIGENCE: 'کمپنی کی غفلت بھی شامل ہے',
    EXCLUDES_LIABILITY: 'ذمہ داری سے انکار',
    LIABILITY_CAP: 'ذمہ داری کی حد مقرر ہے',
    AS_IS: 'کسی ضمانت کے بغیر فراہمی',
    LIABILITY_MENTIONED: 'ذمہ داری کا ذکر ہے',
    CARVE_OUT: 'کچھ استثنا آپ کو تحفظ دیتے ہیں',
    MUTUAL: 'دونوں فریقوں پر لاگو',
  },
};

export const messages: Record<Language, Messages> = { en, ur };
