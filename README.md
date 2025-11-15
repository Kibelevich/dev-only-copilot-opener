# Copilot Chat Dev-Only Opener

פותח את צ׳אט Copilot עם טקסט פתיחה קבוע (Guard Prompt) כדי למקד את השיחה לנושאי פיתוח. התוסף לא משנה את Copilot עצמו, רק מקדים טקסט לפתיחת השיחה. אם ממשק הפקודות לא מאפשר מילוי מראש, התוסף יפתח את הצ׳אט ויעתיק את הטקסט ללוח.

## דרישות
- VS Code 1.90+ מומלץ
- Node.js LTS
- תוסף GitHub Copilot Chat מותקן (כדי שתהיה תצוגת Chat פעילה)

## התקנה ופיתוח מקומי
1. התקן תלויות:
   npm install
2. הרץ מצב פיתוח (watch):
   npm run watch
3. פתח סביבת בדיקות Extension Development Host:
   הקש F5 ב‑VS Code.
4. בדיקה:
   - פתח קובץ קוד.
   - Ctrl+Shift+; (ב‑macOS: Cmd+Shift+;) או הפעל את הפקודה “Copilot Chat: Dev-Only Prefilled” דרך Command Palette.
   - תיפתח תצוגת ה‑Chat עם הטקסט. אם לא נתמך מילוי מראש, הטקסט יועתק אוטומטית ללוח.

## אריזה והתקנה כ‑VSIX
1. אריזה:
   npm run package
   יווצר קובץ ‎.vsix‎ בתיקייה.
2. התקנה:
   VS Code > Extensions > תפריט ⋯ > Install from VSIX… ובחרו את הקובץ.

## הגדרות תוסף
- devOnlyCopilot.preface (string)
  טקסט פתיחה שיודבק בתחילת כל שיחה.
- devOnlyCopilot.appendSelection (boolean, ברירת מחדל: true)
  אם יש טקסט מסומן בעורך – לצרף אותו לשאלה כהקשר.

ניתן לשנות ב:
File > Preferences > Settings > חפש “Dev-Only Copilot Opener”.

## קיצורי מקשים
ברירת מחדל: Ctrl+Shift+; (ב‑macOS: Cmd+Shift+;)
אפשר לשנות ב:
File > Preferences > Keyboard Shortcuts > חפש “Copilot Chat: Dev-Only Prefilled”.

## כיצד זה עובד
- ניסיון ראשי: workbench.action.chat.open עם פרמטר query (לא מובטח בכל גרסה).
- נפילה לאחור: פתיחת תצוגת ה‑Chat והעתקת השאילתה ללוח.

## מגבלות
- אי‑אפשר לשנות או “להזריק” הנחיות System ל‑Copilot Chat או לאכוף נושאים בצד השרת.
- הפתרון עוזר משמעתית על ידי טקסט פתיחה עקבי; לא אוכף ב‑100%.

## פתרון בעיות
- התצוגה לא מתמלאת אוטומטית:
  זה צפוי בגרסאות שבהן הפרמטרים לפקודה אינם נתמכים. השתמשו בהדבקה (הטקסט כבר בלוח).
- הפקודה לא קיימת:
  ודאו שאתם על VS Code עדכני וש‑Chat View זמינה. התקינו/אפעילו את GitHub Copilot Chat.
- קיצור מקשים לא עובד ב‑macOS:
  עדכנו את keybindings שלכם ל‑Cmd+Shift+;.

## אבטחה ופרטיות
התוסף לא שולח שום מידע לשרת חיצוני. כל הקלט נשאר מקומי ומועבר לצ׳אט של VS Code בלבד.
