module.exports = [
  {
    name: "SKMNS 메인",
    siteA: "https://www.skmnservice.com/pc_new/html/main.skmns",
    siteB: "http://localhost:5501",
    targetFiles: ["layout.css", "contents.css"],
  },
  {
    name: "베네피아 로그인 후 비교",
    siteA: "http://localhost:5501",
    siteB: "https://skmns.benepia.co.kr/main/main.do",
    targetFiles: ["btn_pack.css"],
    login: {
      loginUrl: "https://skmns.benepia.co.kr/login/login.do",
      usernameSelector: "#loginId",
      passwordSelector: ".execu_log_input_pw",
      submitSelector: ".login_btn_controls > a:first-child",
      username: "bonav00",     // 실제 계정
      password: "100djrqjfwk))"    // 실제 비밀번호
    }
  }
];
