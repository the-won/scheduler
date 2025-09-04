const cron = require("node-cron");
const nodemailer = require("nodemailer");
const { compareSites } = require("./compare-css-web");
const services = require("./config/services");

async function sendMail(subject, body) {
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
    subject,
    text: body,
  });

  console.log("📨 메일 전송 완료");
}

// 모든 서비스 비교 실행
async function runComparison() {
  console.log("🚀 CSS 비교 시작:", new Date());

  let fullReport = "";
  for (const svc of services) {
    try {
      const report = await compareSites(
        svc.name,
        svc.siteA,
        svc.siteB,
        svc.targetFiles,
        svc.login // 로그인 필요 여부 전달
      );
      fullReport += report + "\n\n";
    } catch (err) {
      fullReport += `❌ [${svc.name}] 오류 발생: ${err.message}\n\n`;
    }
  }

  console.log(fullReport);
  await sendMail("CSS 비교 결과", fullReport);
}

// 매일 새벽 3시에 실행
cron.schedule("*/2 * * * *", () => {
  runComparison();
});

// 지금 실행 테스트
runComparison();
