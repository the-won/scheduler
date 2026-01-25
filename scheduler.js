



// scheduler.js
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
    }
  });

  await transporter.sendMail({
    from: '"CSS 비교 서비스 테스트 중..." <lannisterjoy@gmail.com>',
    to: "lannisterjoy@gmail.com",
    subject,
    text: body
  });

  console.log("📨 메일 전송 완료");
}

async function runComparison() {
  console.log("🚀 CSS 비교 시작:", new Date());

  let fullReport = "";
  for (const svc of services) {
    try {
      const report = await compareSites(svc);
      fullReport += report + "\n\n";
    } catch (err) {
      fullReport += `❌ [${svc.name}] 오류 발생: ${err.message}\n\n`;
    }
  }

  console.log(fullReport);
  await sendMail("CSS 비교 결과", fullReport);
}

// 매일 새벽 3시 실행
cron.schedule("*/2 * * * *", runComparison);

// 테스트 실행
runComparison();