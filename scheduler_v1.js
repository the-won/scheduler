// scheduler.js
const cron = require("node-cron");
const nodemailer = require("nodemailer");
const { compareCSS } = require("./compare-css"); // ✅ 추가

// 매일 새벽 3시에 실행 (cron 문법: "분 시 일 월 요일")
// cron.schedule("0 3 * * *", () => {
//   console.log("🎉 스케줄러 실행됨!", new Date());
// });

// cron.schedule("*/1 * * * *", () => {
//   console.log("✅ 1분마다 실행됨!", new Date());
// });

// // 지금 파일이 실행 중인지 확인용
// console.log("스케줄러 시작됨:", new Date());

async function sendMail(logMessage) {
  let transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "lannisterjoy@gmail.com",
      pass: "fpso eyfz plej hsrk",
    },
  });

  await transporter.sendMail({
    from: '"Playwright Logger" <lannisterjoy@gmail.com>',
    to: "lannisterjoy@gmail.com",
    subject: "스케줄러 실행 로그",
    text: logMessage,
  });

  console.log("📨 메일 전송 완료");
}

// 매분마다 실행 (테스트용)
cron.schedule("*/1 * * * *", async () => {
  const msg = "✅ 스케줄러 실행됨! " + new Date();
  console.log(msg);
  //sendMail(msg);
  // ✅ CSS 비교 실행
  const { changes, report } = compareCSS("before.css", "after.css");

  if (changes.length > 0) {
    console.log(report);
    await sendMail(report); // 차이가 있을 때만 메일 전송
  } else {
    console.log("변경 없음. 메일 전송 안 함.");
  }
});
