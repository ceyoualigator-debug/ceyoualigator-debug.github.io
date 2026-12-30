// The texts of business.html for each language that has a business book. Without an entry in COURSES (text.js, `section: 'work'`) the reader is asked to choose the book instead.
// A new book: its entry in COURSES, its cover in art/paint/CODE.webp and index.html, one line in each of these three, and the same `DOES` and `HOW` in seo/build.py. The page itself stays as it is.
// Who the book is for.
export const FOR = {
  zh: "第一本书是《抄送所有人》，共十章，写给有英语基础的中文读者。",
};
// What each chapter is for.
export const DOES = {
  zh: ["在电话会上开口，请人再说一遍，争取时间", "写报价邮件，讲清楚日子和条件", "自我介绍，闲聊，纠正别人叫错的名字", "确认订单、数字和日期", "接待客户，带人参观", "用数字说话，礼貌地指出错误", "不同意，但是不伤人", "处理投诉：道歉、换货、查原因", "谈价钱，各让一步", "写一封给所有人的信，当众讲话"],
};
// How the book works.
export const HOW = {
  zh: [["故事是中文，工作的话是英文", "不用查字典。你想知道后来怎么样，那些句子就跟着故事一起记住了。"], ["整句整句地听", "会议和邮件里，人物说的是真正的英文。先自己读，再按一下，听发音，看中文。"], ["三句话里选一句", "每一章都有一次小会议：三种回答，语法大多没有错，可是对方听到的感觉很不一样。每一句都告诉你为什么。"], ["大声说出来", "选对了就说出来，这一页会听你说得清不清楚。你的声音留在你的手机里，不会上传。"]],
};
// English is the language to learn here, so readers in English are asked for the language they know best.
export const PICK = "The story is told in the language you know best, and only the English you need at work is in English. Choose your language at the top of this page: then you can read its book, or ask for it if we have not made it yet.";
