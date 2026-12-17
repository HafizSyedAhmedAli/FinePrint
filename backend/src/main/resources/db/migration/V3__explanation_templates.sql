CREATE TABLE explanation_templates (
  id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category  VARCHAR(30) NOT NULL,
  severity  VARCHAR(10) NOT NULL,
  text_en   TEXT        NOT NULL,
  text_ur   TEXT        NOT NULL,
  reviewed  BOOLEAN     NOT NULL DEFAULT FALSE,
  UNIQUE (category, severity)
);

INSERT INTO explanation_templates (category, severity, text_en, text_ur) VALUES
  ('AUTO_RENEWAL', 'LOW', 'This clause is about renewal and shows little risk. Check whether and when the service renews.', 'یہ شق تجدید سے متعلق ہے اور اس میں خطرہ کم ہے۔ دیکھ لیں کہ سروس کی تجدید ہوتی ہے یا نہیں، اور کب۔'),
  ('AUTO_RENEWAL', 'MEDIUM', 'The service may renew and charge you again unless you cancel. Note the renewal date.', 'اگر آپ منسوخ نہ کریں تو سروس خود بخود دوبارہ جاری ہو کر آپ سے دوبارہ رقم لے سکتی ہے۔ تجدید کی تاریخ نوٹ کر لیں۔'),
  ('AUTO_RENEWAL', 'HIGH', 'The service renews automatically and we found no clear way to cancel. You could keep being charged.', 'سروس خود بخود تجدید ہوتی ہے اور منسوخی کا کوئی واضح طریقہ نہیں ملا۔ آپ سے مسلسل رقم لی جا سکتی ہے۔'),
  ('CANCELLATION', 'LOW', 'This clause is about cancelling and shows little risk. Read how cancellation works.', 'یہ شق منسوخی سے متعلق ہے اور اس میں خطرہ کم ہے۔ منسوخی کا طریقہ پڑھ لیں۔'),
  ('CANCELLATION', 'MEDIUM', 'Cancelling has a condition, such as a notice period, a fee or a required method.', 'منسوخی پر ایک شرط لاگو ہے، جیسے پیشگی اطلاع کی مدت، فیس یا کوئی مخصوص طریقہ۔'),
  ('CANCELLATION', 'HIGH', 'Cancelling may be hard or costly because several conditions apply together.', 'منسوخی مشکل یا مہنگی ہو سکتی ہے کیونکہ کئی شرائط ایک ساتھ لاگو ہیں۔'),
  ('PRICE_CHANGES', 'LOW', 'Prices may change, but the clause gives you protections such as notice or the right to cancel.', 'قیمت بدل سکتی ہے، لیکن اس شق میں آپ کو تحفظ دیا گیا ہے، جیسے پیشگی اطلاع یا منسوخی کا حق۔'),
  ('PRICE_CHANGES', 'MEDIUM', 'The price may change. Check how you will be told and whether you can leave.', 'قیمت تبدیل ہو سکتی ہے۔ دیکھیں کہ آپ کو کیسے بتایا جائے گا اور کیا آپ سروس چھوڑ سکتے ہیں۔'),
  ('PRICE_CHANGES', 'HIGH', 'The company may change the price on its own, with little protection for you.', 'کمپنی اپنی مرضی سے قیمت بدل سکتی ہے اور آپ کے لیے تحفظ بہت کم ہے۔'),
  ('DATA_SHARING', 'LOW', 'This clause is about your data and shows little sharing risk.', 'یہ شق آپ کے ڈیٹا سے متعلق ہے اور ڈیٹا شیئر ہونے کا خطرہ کم ہے۔'),
  ('DATA_SHARING', 'MEDIUM', 'Your data may be shared, for example with partners or related companies, or with some limits.', 'آپ کا ڈیٹا شیئر کیا جا سکتا ہے، مثلاً شراکت داروں یا متعلقہ کمپنیوں کے ساتھ، یا کچھ حدود کے ساتھ۔'),
  ('DATA_SHARING', 'HIGH', 'Your data may be sold or shared with outside companies, such as advertisers.', 'آپ کا ڈیٹا فروخت کیا جا سکتا ہے یا بیرونی کمپنیوں، مثلاً اشتہار دینے والوں، کو دیا جا سکتا ہے۔'),
  ('ARBITRATION', 'LOW', 'Arbitration (settling disputes outside court) is mentioned, with little risk found.', 'ثالثی (عدالت سے باہر تنازع طے کرنا) کا ذکر ہے، اور خطرہ کم ہے۔'),
  ('ARBITRATION', 'MEDIUM', 'Your options in a dispute are limited, for example to arbitration or to acting on your own.', 'تنازع کی صورت میں آپ کے راستے محدود ہیں، مثلاً صرف ثالثی یا صرف انفرادی کارروائی۔'),
  ('ARBITRATION', 'HIGH', 'You must use binding arbitration and give up going to court or joining a group case.', 'آپ کو لازمی ثالثی قبول کرنا ہوگی اور آپ عدالت جانے یا اجتماعی مقدمے میں شامل ہونے کا حق چھوڑ دیتے ہیں۔'),
  ('LIABILITY', 'LOW', 'This clause is about responsibility for harm and shows little risk.', 'یہ شق نقصان کی ذمہ داری سے متعلق ہے اور اس میں خطرہ کم ہے۔'),
  ('LIABILITY', 'MEDIUM', 'The company limits what it owes you if something goes wrong.', 'اگر کچھ غلط ہو جائے تو کمپنی نے اپنی ذمہ داری محدود کر رکھی ہے۔'),
  ('LIABILITY', 'HIGH', 'You may carry serious risk, such as paying the company''s costs or losing claims for its negligence.', 'آپ پر بڑا خطرہ آ سکتا ہے، جیسے کمپنی کے اخراجات ادا کرنا یا اس کی غفلت پر دعوے کا حق کھو دینا۔');
