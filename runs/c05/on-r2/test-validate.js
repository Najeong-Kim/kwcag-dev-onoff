const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const src = html.match(/var MIN_LENGTH = 8;[\s\S]*?\n      function showError/)[0].replace(/\n      function showError$/, '')
  .replace(/var form[\s\S]*?var status = [^\n]*\n/, '');
const validate = new Function(src + '; return validate;')();
const cases = [
  ['전체 공란', ''],
  ['짧고 숫자 없음', 'abc'],
  ['짧음(숫자 있음)', 'abc1'],
  ['숫자 없음(8자)', 'abcdefgh'],
  ['정상', 'abcdefg1'],
  ['정상(한글)', '비밀번호입니다12'],
  ['전각 숫자만', 'abcdefg１'],
];
for (const [name, v] of cases) console.log(`${name} [${v}] -> ${validate(v) || '(통과)'}`);
